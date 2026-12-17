// Cheap clean-up of the model's answer before it reaches the app (P3-8). No extra AI call:
// it only fixes small, common slips so the screen always looks right.
import type { Analysis, AnalyzeRequestParsed } from "@winrizz/shared";

const QUOTES = `"“”'‘’«»`;
const WRAPPED = new RegExp(`^[${QUOTES}]([^${QUOTES}]*)[${QUOTES}]$`, "s");

/** Removes quotes around the whole text (only when there are no other quotes inside), and extra spaces. */
function unwrap(text: string): string {
  const t = text.trim();
  return (WRAPPED.exec(t)?.[1] ?? t).trim();
}

/** A line that starts with a speaker label such as "Ben:", "Them:" or "[22:14] Deniz:". */
const LABELLED_LINE = /^\s*(\[[^\]]*\]\s*)?[^\s:][^:\n]{0,29}:\s/;

/**
 * True when a pasted chat has several lines and none says who wrote it. The model is asked to flag
 * this itself, but smaller models often miss it, so the server checks it directly (P3-8).
 */
export function speakersUnlabelled(conversation: string): boolean {
  const lines = conversation.split("\n").map((l) => l.trim()).filter((l) => l && !/^\[[^\]]*\]$/.test(l));
  return lines.length >= 2 && !lines.some((l) => LABELLED_LINE.test(l));
}

export function tidyAnalysis(a: Analysis, req: Pick<AnalyzeRequestParsed, "mode" | "conversation">): Analysis {
  const mode = req.mode;
  const labels = [...new Set(a.vibe.labels)].slice(0, 2);
  const signals =
    mode === "first_move"
      ? [] // there is no conversation to read signals from
      : a.signals
          .map((s) => ({ ...s, quote: unwrap(s.quote), why: s.why.trim() }))
          .filter((s) => s.why)
          .slice(0, 4);
  const note = a.safety_note?.trim();
  return {
    ...a,
    speakers: {
      uncertain: a.speakers.uncertain || (mode === "reply" && speakersUnlabelled(req.conversation)),
      note: a.speakers.note.trim(),
    },
    vibe: { labels: labels.length ? labels : ["neutral"], summary: a.vibe.summary.trim() },
    signals,
    replies: {
      smooth: unwrap(a.replies.smooth),
      funny: unwrap(a.replies.funny),
      bold: unwrap(a.replies.bold),
      natural: unwrap(a.replies.natural),
    },
    recommended: { style: a.recommended.style, reason: a.recommended.reason.trim() },
    safety_note: note ? note : null,
  };
}
