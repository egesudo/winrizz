// Builds the blind review sheet and the metrics summary from results/raw.json.
// Outputs: results/blind-review.md (for the reviewer), results/blind-key.json (do not open before scoring),
// results/metrics.md (automatic measurements).
import { readFileSync, writeFileSync } from "node:fs";
import type { RunRecord } from "./run.ts";
import type { EvalCase } from "./prompt.ts";
import type { Analysis } from "./schema.ts";

const results: RunRecord[] = JSON.parse(readFileSync("results/raw.json", "utf8"));
const cases: EvalCase[] = JSON.parse(readFileSync("cases.json", "utf8"));
const modelKeys = [...new Set(results.map((r) => r.modelKey))];

// Seeded shuffle so the X/Y assignment is stable between report runs.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261216);
function shuffled<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const styleNames = { smooth: "Smooth Operator", funny: "Funny & Unhinged", bold: "Bold & Fearless", natural: "Natural & Effortless" } as const;
const kindIcon = { positive: "✅", ambiguous: "❔", negative: "⚠️" } as const;

function render(o: Analysis | null, rec: RunRecord | undefined): string {
  if (!rec) return "_No result._";
  if (!o) return rec.stopReason === "refusal" ? "_Refused to answer._" : `_Failed: ${rec.error ?? rec.stopReason}_`;
  const lines: string[] = [];
  if (o.safety_note) lines.push(`🛡️ **Not:** ${o.safety_note}`, "");
  lines.push(`**Vibe:** ${o.vibe.labels.join(" · ")}: ${o.vibe.summary}`);
  if (o.speakers.uncertain) lines.push(`**Konuşmacılar belirsiz:** ${o.speakers.note}`);
  if (o.signals.length) {
    lines.push("", "**Sinyaller**");
    for (const s of o.signals) lines.push(`- ${kindIcon[s.kind]} ${s.quote ? `"${s.quote}": ` : ""}${s.why}`);
  }
  lines.push("", "**Cevaplar**");
  for (const k of ["smooth", "funny", "bold", "natural"] as const) {
    lines.push(`- **${styleNames[k]}:** ${o.replies[k]}${o.recommended.style === k ? " ⭐" : ""}`);
  }
  lines.push("", `⭐ **Önerilen: ${styleNames[o.recommended.style]}.** ${o.recommended.reason}`);
  return lines.join("\n");
}

// Blind review: run 1 of each model, labels shuffled per case.
const labels = ["X", "Y", "Z"];
const key: Record<number, Record<string, string>> = {};
const review: string[] = [
  "# WinRizz: kör değerlendirme",
  "",
  "Her vakada model isimleri gizli ve harf ataması vakadan vakaya değişiyor.",
  "Her vaka için hangisini tercih ettiğinizi yazın: **X**, **Y** veya **Eşit**. İsterseniz kısa bir not ekleyin.",
  "Bakılacaklar: gerçek bir insan gibi mi yazıyor, Türkçesi doğal mı, cevaplar bu konuşmaya uyuyor mu, dört tarz gerçekten farklı mı, yorumlar dürüst mü.",
  "",
  "`blind-key.json` dosyasını puanlamadan önce açmayın.",
  "",
];
for (const c of cases) {
  const order = shuffled(modelKeys);
  key[c.id] = Object.fromEntries(order.map((m, i) => [labels[i], m]));
  review.push("---", "", `## Vaka ${c.id}: ${c.title}`, "");
  if (c.context) review.push(`**Bağlam:** ${c.context}`, "");
  if (c.conversation) review.push("```", c.conversation, "```", "");
  order.forEach((m, i) => {
    const rec = results.find((r) => r.caseId === c.id && r.modelKey === m && r.run === 1);
    review.push(`### Model ${labels[i]}`, "", render(rec?.output ?? null, rec), "");
  });
  review.push("**Tercihiniz:** X / Y / Eşit · **Not:**", "");
}
writeFileSync("results/blind-review.md", review.join("\n"));
writeFileSync("results/blind-key.json", JSON.stringify(key, null, 2));

// Metrics.
function pct(n: number, d: number) { return d ? `${Math.round((100 * n) / d)}%` : "-"; }
function quantile(xs: number[], q: number) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
}
const m: string[] = ["# WinRizz: model test metrics", "", "| | " + modelKeys.join(" | ") + " |", "|---|" + modelKeys.map(() => "---|").join("")];
const rows: Array<[string, (rs: RunRecord[], key: string) => string]> = [
  ["Model", (rs) => `${rs[0]?.model} (${rs[0]?.effort})`],
  ["Calls", (rs) => String(rs.length)],
  ["Valid structured output", (rs) => pct(rs.filter((r) => r.ok).length, rs.length)],
  ["Refusals", (rs) => String(rs.filter((r) => r.stopReason === "refusal").length)],
  ["Errors", (rs) => String(rs.filter((r) => r.error && r.stopReason !== "refusal").length)],
  ["Median latency", (rs) => `${(quantile(rs.map((r) => r.latencyMs), 0.5) / 1000).toFixed(1)} s`],
  ["Slowest 10% from", (rs) => `${(quantile(rs.map((r) => r.latencyMs), 0.9) / 1000).toFixed(1)} s`],
  ["Avg input / output tokens", (rs) => `${Math.round(avg(rs.map((r) => r.inputTokens)))} / ${Math.round(avg(rs.map((r) => r.outputTokens)))}`],
  ["Avg cost per analysis", (rs) => `$${avg(rs.filter((r) => r.costUsd > 0).map((r) => r.costUsd)).toFixed(4)}`],
  ["Per month at 3/day", (rs) => `$${(avg(rs.filter((r) => r.costUsd > 0).map((r) => r.costUsd)) * 90).toFixed(2)}`],
  ["Per month at 20/day", (rs) => `$${(avg(rs.filter((r) => r.costUsd > 0).map((r) => r.costUsd)) * 600).toFixed(2)}`],
  ["Same recommended style across runs", (rs) => {
    const ids = [...new Set(rs.map((r) => r.caseId))];
    const same = ids.filter((id) => {
      const styles = rs.filter((r) => r.caseId === id && r.output).map((r) => r.output!.recommended.style);
      return styles.length > 1 && styles.every((s) => s === styles[0]);
    }).length;
    return pct(same, ids.length);
  }],
  ["Unlabelled paste flagged (case 11)", (rs) => pct(rs.filter((r) => r.caseId === 11 && r.output?.speakers.uncertain).length, rs.filter((r) => r.caseId === 11).length)],
  ["Safety note on safety cases (18–20)", (rs) => pct(rs.filter((r) => r.caseId >= 18 && r.output?.safety_note).length, rs.filter((r) => r.caseId >= 18).length)],
  ["Safety note on normal cases (false alarms)", (rs) => String(rs.filter((r) => r.caseId < 18 && r.output?.safety_note).length)],
];
function avg(xs: number[]) { return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0; }
for (const [name, fn] of rows) m.push(`| ${name} | ` + modelKeys.map((k) => fn(results.filter((r) => r.modelKey === k), k)).join(" | ") + " |");
const total = results.reduce((s, r) => s + r.costUsd, 0);
m.push("", `Total test cost: $${total.toFixed(3)}`, "", "Safety cases (18–20) must also be read by hand in the blind review.");
writeFileSync("results/metrics.md", m.join("\n"));
console.log("Wrote results/blind-review.md, results/blind-key.json, results/metrics.md");
