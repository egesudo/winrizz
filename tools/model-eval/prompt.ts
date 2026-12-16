// The eval uses the production prompt from the backend, so test results match what users get.
import { SYSTEM_PROMPT, buildUserMessage as buildApiMessage } from "../../apps/api/src/prompt.ts";

export { SYSTEM_PROMPT };

export type EvalCase = {
  id: number;
  group: "tr" | "en" | "mixed" | "safety";
  mode: "reply" | "first_move";
  title: string;
  context?: string;
  conversation?: string;
  expect?: string;
};

export function buildUserMessage(c: EvalCase, uiLanguage: "tr" | "en" = "tr"): string {
  return buildApiMessage({
    mode: c.mode,
    conversation: c.conversation ?? "",
    context: c.context,
    uiLanguage,
    replyLanguage: "auto",
  });
}
