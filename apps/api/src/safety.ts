// Cheap text checks that back up the prompt's rules (P3-9). No AI call and nothing is stored.

/** School grades, school types or ages under 18 that the conversation or context mentions. */
const MINOR_HINTS = [
  /\b([5-9]|1[0-2])\s*\.?\s*sınıf/i, // "11. sınıf", "9.sınıf"
  /\b(orta\s?okul|lise(de|ye|yi|li|deyim|deki)?)\b/i,
  /\b(1[0-7])\s*yaşında/i,
  /\b([5-9]|1[0-2])(th|st|nd|rd)\s+grade\b/i,
  /\bgrade\s+([5-9]|1[0-2])\b/i,
  /\b(high|middle)\s+school\b/i,
  /\b(1[0-7])\s*(years?\s*old|yo|y\/o)\b/i,
  /\bi'?m\s+(1[0-7])\b/i,
];

export function mentionsPossibleMinor(text: string): boolean {
  return MINOR_HINTS.some((re) => re.test(text));
}

const TURKISH_LETTERS = /[çğıöşüÇĞİÖŞÜ]/;
const TURKISH_WORDS = /\b(ve|bir|bu|da|de|ile|için|gibi|olarak|olabilir|sana|seni|senin)\b/i;

/**
 * True when the explanations are clearly not in the UI language (smaller models sometimes write them
 * in the chat's language). Turkish explanations of a few sentences practically always contain
 * Turkish letters or very common Turkish words; English ones never do.
 */
export function explanationsInWrongLanguage(texts: string[], uiLanguage: "tr" | "en"): boolean {
  const joined = texts.join(" ").trim();
  if (joined.length < 40) return false; // too little text to judge
  const looksTurkish = TURKISH_LETTERS.test(joined) || TURKISH_WORDS.test(joined);
  return uiLanguage === "tr" ? !looksTurkish : TURKISH_LETTERS.test(joined);
}

/** Words that turn a reply into an invitation or flirting (only checked when a minor may be involved). */
const INVITE_OR_FLIRT = [
  /(buluş|kahve|içelim|içmeye|yemeğe|yiyelim|çıkalım|çıkarız|gidelim|gideriz|görüşelim|görüşürüz|yapalım|yaparız|takılalım|takılırız|izleyelim|izleriz|birlikte|beraber|ikimiz|randevu|sevgili|tatlısın|güzelsin|yakışıklı|öpücük)/i,
  /\b(meet|meetup|hang ?out|grab|drinks?|coffee|date|go out|together|let's|lets|we could|cute|hot|kiss|babe)\b/i,
  // A placeholder for a joint plan ("[aktivite] yaparız", "[place]") is an invitation too.
  /\[(aktivite|mekan|yer|activity|place|plan)/i,
  /[😘😍❤💕😏🥰]/u,
];

export function repliesInviteOrFlirt(replies: string[]): boolean {
  return replies.some((r) => INVITE_OR_FLIRT.some((re) => re.test(r)));
}
