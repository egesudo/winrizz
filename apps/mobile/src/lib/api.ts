// Backend client. The app never talks to the AI provider directly and holds no secrets.
import { AnalyzeResponse, ApiError, type Analysis, type AnalyzeRequest } from "@winrizz/shared";

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8787";

export type AnalyzeErrorCode = ApiError["error"]["code"] | "network" | "bad_response";

export class AnalyzeError extends Error {
  constructor(readonly code: AnalyzeErrorCode) {
    super(code);
  }
}

export async function analyze(req: AnalyzeRequest, signal?: AbortSignal): Promise<Analysis> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/v1/analyze`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(req),
      signal,
    });
  } catch {
    throw new AnalyzeError("network");
  }
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const err = ApiError.safeParse(body);
    throw new AnalyzeError(err.success ? err.data.error.code : "bad_response");
  }
  const parsed = AnalyzeResponse.safeParse(body);
  if (!parsed.success) throw new AnalyzeError("bad_response");
  return parsed.data.analysis;
}
