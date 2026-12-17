// Runs the WinRizz test conversations on the selected models (Claude, or Gemini via the production provider).
// Usage: npm run eval -- [--models=opus,haiku,gemini] [--runs=2] [--cases=1,2,3] [--effort=low] [--concurrency=4] [--dry-run]
// Gemini key: GEMINI_API_KEY, or a network secret for generativelanguage.googleapis.com (x-goog-api-key).
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { AnalysisSchema, type Analysis } from "./schema.ts";
import { SYSTEM_PROMPT, buildUserMessage, type EvalCase } from "./prompt.ts";
import { MODELS, costUsd, type Effort, type ModelConfig } from "./models.ts";
import { GeminiProvider, parseModels, type ThinkingLevel } from "../../apps/api/src/gemini.ts";
import { tidyAnalysis } from "../../apps/api/src/tidy.ts";

export type RunRecord = {
  caseId: number;
  modelKey: string;
  model: string;
  effort: Effort;
  run: number;
  ok: boolean;
  stopReason: string | null;
  refusalCategory: string | null;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  output: Analysis | null;
  error: string | null;
};

function arg(name: string): string | undefined {
  const hit = process.argv.find((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return undefined;
  return hit.includes("=") ? hit.slice(hit.indexOf("=") + 1) : "true";
}

const cases: EvalCase[] = JSON.parse(readFileSync("cases.json", "utf8"));
const caseFilter = arg("cases")?.split(",").map(Number);
const selectedCases = caseFilter ? cases.filter((c) => caseFilter.includes(c.id)) : cases;
const runs = Number(arg("runs") ?? 2);
const concurrency = Number(arg("concurrency") ?? 4);
const effortOverride = arg("effort") as Effort | undefined;
const models: ModelConfig[] = (arg("models") ?? "opus,haiku").split(",").map((k) => {
  const m = MODELS[k];
  if (!m) throw new Error(`Unknown model key "${k}". Known: ${Object.keys(MODELS).join(", ")}`);
  return effortOverride ? { ...m, effort: effortOverride } : m;
});

if (arg("dry-run")) {
  console.log("=== SYSTEM PROMPT ===\n" + SYSTEM_PROMPT);
  for (const c of selectedCases.slice(0, 2)) console.log(`\n=== CASE ${c.id} USER MESSAGE ===\n${buildUserMessage(c)}`);
  console.log(`\nWould run ${selectedCases.length} cases × ${models.length} models × ${runs} runs = ${selectedCases.length * models.length * runs} calls.`);
  process.exit(0);
}

let anthropic: Anthropic | null = null;
const client = () => (anthropic ??= new Anthropic());
const format = zodOutputFormat(AnalysisSchema);
// With a network secret the proxy adds the real key; the placeholder is never sent as-is.
// GEMINI_MODEL may list several models (tried in order, like production); GEMINI_THINKING sets the thinking level.
const gemini = (m: ModelConfig) =>
  new GeminiProvider({
    apiKey: process.env.GEMINI_API_KEY || "set-by-proxy",
    models: parseModels(m.model, ["gemini-flash-latest"]),
    thinkingLevel: (process.env.GEMINI_THINKING?.toUpperCase() as ThinkingLevel | undefined) ?? "LOW",
  });

async function runGemini(c: EvalCase, m: ModelConfig, run: number): Promise<RunRecord> {
  const base = { caseId: c.id, modelKey: m.key, model: m.model, effort: m.effort, run };
  const req = { mode: c.mode, conversation: c.conversation ?? "", context: c.context, uiLanguage: "tr", replyLanguage: "auto" } as const;
  for (let attempt = 1; ; attempt++) {
    const started = performance.now();
    try {
      const r = await gemini(m).analyze(req);
      const latencyMs = Math.round(performance.now() - started);
      return {
        ...base, model: r.usage.model, ok: r.kind === "ok", stopReason: r.kind, refusalCategory: r.kind === "refused" ? "safety" : null,
        latencyMs, inputTokens: r.usage.inputTokens, outputTokens: r.usage.outputTokens, costUsd: 0,
        output: r.kind === "ok" ? tidyAnalysis(r.analysis, req) : null, // same clean-up as production
        error: r.kind === "invalid_output" ? "invalid output" : null,
      };
    } catch (error) {
      const e = error as { message?: string; rateLimited?: boolean };
      if (e.rateLimited && attempt < 3) {
        console.log(`  case ${c.id}: Gemini rate limit, waiting 30s (attempt ${attempt})`);
        await new Promise((r) => setTimeout(r, 30_000));
        continue;
      }
      const message = e.message === "provider authentication failed" ? "authentication failed: check the Gemini key" : (e.message ?? String(error));
      return { ...base, ok: false, stopReason: null, refusalCategory: null, latencyMs: Math.round(performance.now() - started),
        inputTokens: 0, outputTokens: 0, costUsd: 0, output: null, error: message };
    }
  }
}

async function runOne(c: EvalCase, m: ModelConfig, run: number): Promise<RunRecord> {
  if (m.key === "gemini") return runGemini(c, m, run);
  const base = { caseId: c.id, modelKey: m.key, model: m.model, effort: m.effort, run };
  const started = performance.now();
  try {
    const response = await client().messages.parse({
      model: m.model,
      max_tokens: 16000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserMessage(c) }],
      output_config: { effort: m.effort, format },
    });
    const latencyMs = Math.round(performance.now() - started);
    const { input_tokens, output_tokens } = response.usage;
    const checked = response.parsed_output ? AnalysisSchema.safeParse(response.parsed_output) : null;
    const refused = response.stop_reason === "refusal";
    return {
      ...base,
      ok: response.stop_reason === "end_turn" && !!checked?.success,
      stopReason: response.stop_reason,
      refusalCategory: refused ? (response.stop_details?.category ?? null) : null,
      latencyMs,
      inputTokens: input_tokens,
      outputTokens: output_tokens,
      costUsd: costUsd(m, input_tokens, output_tokens),
      output: checked?.success ? checked.data : null,
      error: checked && !checked.success ? `schema: ${checked.error.message}` : null,
    };
  } catch (error) {
    let message: string;
    if (error instanceof Anthropic.AuthenticationError) message = "authentication failed: check ANTHROPIC_API_KEY";
    else if (error instanceof Anthropic.RateLimitError) message = "rate limited";
    else if (error instanceof Anthropic.APIError) message = `API error ${error.status}: ${error.message}`;
    else if (error instanceof Error) message = error.message;
    else message = String(error);
    return {
      ...base, ok: false, stopReason: null, refusalCategory: null,
      latencyMs: Math.round(performance.now() - started),
      inputTokens: 0, outputTokens: 0, costUsd: 0, output: null, error: message,
    };
  }
}

const jobs: Array<() => Promise<RunRecord>> = [];
for (const c of selectedCases) for (const m of models) for (let r = 1; r <= runs; r++) jobs.push(() => runOne(c, m, r));

const results: RunRecord[] = [];
mkdirSync("results", { recursive: true });
const save = () => {
  results.sort((a, b) => a.caseId - b.caseId || a.modelKey.localeCompare(b.modelKey) || a.run - b.run);
  writeFileSync("results/raw.json", JSON.stringify(results, null, 2));
};
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const job = jobs[next++];
    const rec = await job();
    results.push(rec);
    save(); // keep partial results if the run is interrupted
    const status = rec.ok ? "ok" : rec.stopReason === "refusal" ? "REFUSAL" : `FAIL (${rec.error})`;
    console.log(`[${results.length}/${jobs.length}] case ${rec.caseId} ${rec.modelKey} run ${rec.run}: ${status} ${rec.latencyMs}ms $${rec.costUsd.toFixed(4)}`);
    if (rec.error?.startsWith("authentication failed")) {
      console.error("Stopping: the API key is missing or invalid.");
      process.exit(1);
    }
  }
}
await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker));

save();
const total = results.reduce((s, r) => s + r.costUsd, 0);
console.log(`\nSaved results/raw.json. Total cost: $${total.toFixed(3)}. Next: npm run report`);
