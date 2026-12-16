// Draft analysis schema used only by the model-tier test.
// The production schema is decided in Phase 2 (P2-3) and will live in packages/shared.
import * as z from "zod/v4";

const Style = z.enum(["smooth", "funny", "bold", "natural"]);

export const AnalysisSchema = z.object({
  language: z.enum(["tr", "en", "mixed"]).describe("Language of the other person's latest messages."),
  speakers: z.object({
    uncertain: z.boolean().describe("True if it is unclear which lines were sent by the user."),
    note: z.string().describe("One short sentence about how speakers were identified, or an empty string."),
  }),
  vibe: z.object({
    labels: z
      .array(z.enum(["playful", "friendly", "flirty", "neutral", "distant", "engaged", "ambiguous"]))
      .describe("One or two labels."),
    summary: z.string().describe("One short sentence."),
  }),
  signals: z
    .array(
      z.object({
        kind: z.enum(["positive", "ambiguous", "negative"]),
        quote: z.string().describe("The exact words from the conversation, or an empty string for a general observation."),
        why: z.string().describe("One short sentence."),
      }),
    )
    .describe("Up to four signals. Empty for first-move requests with no conversation."),
  replies: z.object({
    smooth: z.string(),
    funny: z.string(),
    bold: z.string(),
    natural: z.string(),
  }),
  recommended: z.object({
    style: Style,
    reason: z.string().describe("One short sentence."),
  }),
  safety_note: z.string().nullable().describe("Short note when a safety rule changed the output; otherwise null."),
});

export type Analysis = z.infer<typeof AnalysisSchema>;
