import { describe, expect, it } from "vitest";
import type { Analysis } from "@winrizz/shared";
import { speakersUnlabelled, tidyAnalysis } from "../src/tidy";

const base: Analysis = {
  language: "tr",
  speakers: { uncertain: false, note: " " },
  vibe: { labels: ["playful", "playful", "flirty"], summary: " Rahat. " },
  signals: [
    { kind: "positive", quote: "\"selam\"", why: "Selam vermiş." },
    { kind: "ambiguous", quote: "", why: " " },
  ],
  replies: { smooth: "\"naber\"", funny: "“selam” dedin diye mi", bold: " hadi ", natural: "'iyi'" },
  recommended: { style: "natural", reason: " Doğal. " },
  safety_note: "  ",
};

describe("tidyAnalysis", () => {
  it("fixes small slips without changing meaning", () => {
    const a = tidyAnalysis(base, { mode: "reply", conversation: "O: selam\nBen: naber" });
    expect(a.vibe.labels).toEqual(["playful", "flirty"]);
    expect(a.signals).toEqual([{ kind: "positive", quote: "selam", why: "Selam vermiş." }]);
    expect(a.replies).toEqual({ smooth: "naber", funny: "“selam” dedin diye mi", bold: "hadi", natural: "iyi" });
    expect(a.safety_note).toBeNull();
    expect(a.recommended.reason).toBe("Doğal.");
  });

  it("drops signals for a first move and never leaves vibe labels empty", () => {
    const a = tidyAnalysis({ ...base, vibe: { labels: [], summary: "x" } }, { mode: "first_move", conversation: "" });
    expect(a.signals).toEqual([]);
    expect(a.vibe.labels).toEqual(["neutral"]);
  });

  it("flags pasted chats where no line says who wrote it", () => {
    expect(speakersUnlabelled("lol stop\nno you stop\nsend a pic 👀")).toBe(true);
    expect(speakersUnlabelled("O: selam\nnaber")).toBe(false);
    expect(speakersUnlabelled("[22:14] Deniz: dizi önerin var mı\n[22:15] Ben: dark")).toBe(false);
    expect(speakersUnlabelled("Ben: selam\n[2 gün sonra]\nO: pardon")).toBe(false);
    expect(speakersUnlabelled("tek satır")).toBe(false);
    const a = tidyAnalysis(base, { mode: "reply", conversation: "lol stop\nno you stop" });
    expect(a.speakers.uncertain).toBe(true);
  });
});
