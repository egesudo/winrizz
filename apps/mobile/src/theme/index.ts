// Design tokens for direction A "Canlı & Cesur" (approved by the user), dark "Siyah & Bordo" palette (P3-16).
// Source: design-system/winrizz/MASTER.md and design/directions.html. Use tokens, never raw hex in screens.
// Heading font: Baloo 2 replaces Fredoka, whose ş/Ş glyphs render broken (Turkish market).
export const colors = {
  primary: "#9F1239",
  onPrimary: "#FFFFFF",
  primaryText: "#F0567A", // rose for text on dark surfaces; bordo fills stay `primary`
  primaryPressed: "#881337",
  secondary: "#6D28D9",
  onSecondary: "#FFFFFF",
  accent: "#A78BFA",
  onAccent: "#0A0A0C",
  background: "#0A0A0C",
  foreground: "#F5F0F2",
  card: "#16131A",
  muted: "#221C24",
  mutedForeground: "#B8ADB4",
  border: "#2E2530",
  destructive: "#F43F5E",
  positive: "#22C55E",
  ambiguous: "#F59E0B",
  negative: "#F43F5E",
  disabled: "#4A1D2A",
  placeholder: "#8A7F86", // 4.8:1 on dark inputs
  halo: "#FBE4EA", // light disc behind the characters so their dark outlines stay visible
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
