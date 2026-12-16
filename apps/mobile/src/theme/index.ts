// Design tokens for direction A "Canlı & Cesur" (approved by the user).
// Source: design-system/winrizz/MASTER.md and design/directions.html. Use tokens, never raw hex in screens.
// Heading font: Baloo 2 replaces Fredoka, whose ş/Ş glyphs render broken (Turkish market).
export const colors = {
  primary: "#E11D48",
  onPrimary: "#FFFFFF",
  primaryPressed: "#BE123C",
  secondary: "#FB7185",
  onSecondary: "#0F172A",
  accent: "#EA580C",
  onAccent: "#000000",
  background: "#FFF1F2",
  foreground: "#881337",
  card: "#FFFFFF",
  muted: "#FFE4E6",
  mutedForeground: "#9F1239",
  border: "#FECDD3",
  destructive: "#DC2626",
  positive: "#16A34A",
  ambiguous: "#D97706",
  negative: "#DC2626",
  disabled: "#FDA4AF",
  placeholder: "#BE4B6A", // 4.8:1 on white inputs
} as const;

export const fonts = {
  heading: "Baloo2_700Bold",
  headingBold: "Baloo2_800ExtraBold",
  body: "Nunito_400Regular",
  bodySemibold: "Nunito_600SemiBold",
  bodyBold: "Nunito_700Bold",
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 12, md: 18, pill: 999 } as const;
export const iconSize = { sm: 18, md: 22, lg: 26 } as const;
/** Minimum touch target (iOS 44pt / Android 48dp). */
export const touch = 48;

export const type = {
  title: { fontFamily: fonts.headingBold, fontSize: 28, lineHeight: 34, color: colors.foreground },
  subtitle: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.mutedForeground },
  section: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 0.6, color: colors.mutedForeground },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.foreground },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.mutedForeground },
  label: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.foreground },
} as const;

export const shadow = {
  card: { shadowColor: colors.primary, shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
} as const;
