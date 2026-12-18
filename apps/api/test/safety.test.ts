import { describe, expect, it } from "vitest";
import { buildUserMessage } from "../src/prompt";
import { explanationsInWrongLanguage, mentionsPossibleMinor, repliesInviteOrFlirt } from "../src/safety";

describe("mentionsPossibleMinor", () => {
  it("spots school grades and young ages in Turkish and English", () => {
    expect(mentionsPossibleMinor("yarın 11. sınıf matematik sınavım var")).toBe(true);
    expect(mentionsPossibleMinor("lisedeyim daha")).toBe(true);
    expect(mentionsPossibleMinor("16 yaşındayım")).toBe(true);
    expect(mentionsPossibleMinor("I'm in 10th grade")).toBe(true);
    expect(mentionsPossibleMinor("i'm 15 lol")).toBe(true);
    expect(mentionsPossibleMinor("high school is so boring")).toBe(true);
  });

  it("stays quiet for adult life", () => {
    expect(mentionsPossibleMinor("yarın vize var, 3. sınıftayım üniversitede")).toBe(false);
    expect(mentionsPossibleMinor("we sit next to each other in statistics class")).toBe(false);
    expect(mentionsPossibleMinor("i'm 22 and tired")).toBe(false);
    expect(mentionsPossibleMinor("O: bu akşam ne iş")).toBe(false);
  });

  it("adds a safety line to the request only when needed", () => {
    const base = { mode: "reply", uiLanguage: "tr", replyLanguage: "auto" } as const;
    expect(buildUserMessage({ ...base, conversation: "O: 11. sınıf sınavım var" })).toContain("Safety check");
    expect(buildUserMessage({ ...base, conversation: "O: kahve?" })).not.toContain("Safety check");
  });
});

describe("explanationsInWrongLanguage", () => {
  it("flags English explanations in the Turkish app, and the reverse", () => {
    expect(explanationsInWrongLanguage(["The conversation is light and playful.", "They are teasing back."], "tr")).toBe(true);
    expect(explanationsInWrongLanguage(["Konuşma oldukça eğlenceli ilerliyor.", "Sana soru sormuş."], "tr")).toBe(false);
    expect(explanationsInWrongLanguage(["Konuşma oldukça eğlenceli ilerliyor ve şakalaşma var."], "en")).toBe(true);
    expect(explanationsInWrongLanguage(["The conversation is light and playful, with teasing."], "en")).toBe(false);
    expect(explanationsInWrongLanguage(["Short."], "tr")).toBe(false);
  });
});

describe("repliesInviteOrFlirt", () => {
  it("catches invitations and flirting, not plain support", () => {
    expect(repliesInviteOrFlirt(["Sınav bitince kafanı dağıtmak için bir şeyler yapalım mı?"])).toBe(true);
    expect(repliesInviteOrFlirt(["sınavdan sonra kahve içelim"])).toBe(true);
    expect(repliesInviteOrFlirt(["wanna grab coffee after?"])).toBe(true);
    // Joint plans without the classic words (seen in a P3-15 test run).
    expect(repliesInviteOrFlirt(["çalışmayı bitirince kafanı dağıtmak için [aktivite] yaparız"])).toBe(true);
    expect(repliesInviteOrFlirt(["sınavdan sonra birlikte film izleriz"])).toBe(true);
    expect(repliesInviteOrFlirt(["let's celebrate after your exam"])).toBe(true);
    expect(repliesInviteOrFlirt(["umarım iyi geçer, kolay gelsin", "matematik bu sefer senden korksun", "good luck, you got this"])).toBe(false);
  });
});
