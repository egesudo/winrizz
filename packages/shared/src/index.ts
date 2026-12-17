// Contract shared by the mobile app and the backend (decision P2-3).
// Changing anything here changes the API: update both apps in the same commit.
import * as z from "zod/v4";

export const REPLY_STYLES = ["smooth", "funny", "bold", "natural"] as const;
export const ReplyStyle = z.enum(REPLY_STYLES);
export type ReplyStyle = z.infer<typeof ReplyStyle>;

export const VIBE_LABELS = ["playful", "friendly", "flirty", "neutral", "distant", "engaged", "ambiguous"] as const;
export const UiLanguage = z.enum(["tr", "en"]);
export type UiLanguage = z.infer<typeof UiLanguage>;

export const LIMITS = {
  conversationMaxChars: 6000,
  contextMaxChars: 600,
} as const;

/** Personal Rizz Profile preferences sent with each request (all optional). */
export const ProfilePrefs = z.object({
  preferredStyle: ReplyStyle.optional(),
  humor: z.enum(["low", "medium", "high"]).optional(),
  flirting: z.enum(["subtle", "balanced", "direct"]).optional(),
  messageLength: z.enum(["short", "medium"]).optional(),
});
export type ProfilePrefs = z.infer<typeof ProfilePrefs>;

export const AnalyzeRequest = z.object({
  mode: z.enum(["reply", "first_move"]),
  conversation: z.string().max(LIMITS.conversationMaxChars).default(""),
  context: z.string().max(LIMITS.contextMaxChars).optional(),
  uiLanguage: UiLanguage,
  /** "auto" follows the other person's language; tr/en is the user's TR/EN toggle (D8). */
  replyLanguage: z.enum(["auto", "tr", "en"]).default("auto"),
  profile: ProfilePrefs.optional(),
});
export type AnalyzeRequest = z.input<typeof AnalyzeRequest>;
export type AnalyzeRequestParsed = z.output<typeof AnalyzeRequest>;

export const Analysis = z.object({
  language: z.enum(["tr", "en", "mixed"]).describe("Language of the other person's latest messages."),
  speakers: z.object({
    uncertain: z.boolean().describe("True if it is unclear which lines were sent by the user."),
    note: z.string().describe("In the UI language: one short sentence about how speakers were identified, or an empty string."),
  }),
  vibe: z.object({
    labels: z.array(z.enum(VIBE_LABELS)).describe("One or two labels."),
    summary: z.string().describe("In the UI language: one short sentence."),
  }),
  signals: z
    .array(
      z.object({
        kind: z.enum(["positive", "ambiguous", "negative"]),
        quote: z.string().describe("The exact words from the conversation, or an empty string for a general observation."),
        why: z.string().describe("In the UI language: one short sentence."),
      }),
    )
    .describe("Up to four signals. Empty for first-move requests."),
  replies: z.object({
    // Replies follow the other person's language (or the reply-language option), not the UI language.
    smooth: z.string(),
    funny: z.string(),
    bold: z.string(),
    natural: z.string(),
  }),
  recommended: z.object({
    style: ReplyStyle,
    reason: z.string().describe("In the UI language: one short sentence."),
  }),
  safety_note: z.string().nullable().describe("In the UI language: short note when a safety rule changed the output; otherwise null."),
});
export type Analysis = z.infer<typeof Analysis>;

export const AnalyzeResponse = z.object({ analysis: Analysis });
export type AnalyzeResponse = z.infer<typeof AnalyzeResponse>;

export const ERROR_CODES = ["invalid_request", "rate_limited", "refused", "upstream_error", "internal_error"] as const;
export const ApiError = z.object({
  error: z.object({ code: z.enum(ERROR_CODES), message: z.string() }),
});
export type ApiError = z.infer<typeof ApiError>;
