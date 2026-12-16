// Shared UI building blocks for direction A. All colours and sizes come from theme tokens.
import Feather from "@expo/vector-icons/Feather";
import { useState, type ComponentProps, type ReactNode } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { uiLanguage } from "@/i18n";
import { colors, fonts, iconSize, radius, space, touch, type } from "@/theme";

export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      {/* Keeps inputs and the footer button above the keyboard (Android is edge-to-edge, so it needs padding too). */}
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "web" ? undefined : "padding"}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
          {children}
        </ScrollView>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Title({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={styles.titleWrap}>
      <View style={styles.titleRow}>
        <Text style={type.title} accessibilityRole="header">{title}</Text>
        {right}
      </View>
      {subtitle ? <Text style={type.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return (
    <Text style={[type.section, styles.section]} accessibilityRole="header">
      {(uiLanguage === "tr" ? children.replace(/i/g, "İ") : children).toUpperCase()}
    </Text>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  icon?: ComponentProps<typeof Feather>["name"];
  disabled?: boolean;
  loading?: boolean;
};

export function Button({ label, onPress, variant = "primary", icon, disabled, loading }: ButtonProps) {
  const primary = variant === "primary";
  const fg = primary ? colors.onPrimary : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.buttonPrimary : styles.buttonSecondary,
        pressed && (primary ? { backgroundColor: colors.primaryPressed } : { opacity: 0.7 }),
        (disabled || loading) && primary && { backgroundColor: colors.disabled },
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Feather name={icon} size={iconSize.md} color={fg} /> : null}
      <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, active }: { icon: ComponentProps<typeof Feather>["name"]; label: string; onPress: () => void; active?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => [styles.iconButton, active && { backgroundColor: colors.primary }, pressed && { opacity: 0.7 }]}
    >
      <Feather name={icon} size={iconSize.sm} color={active ? colors.onPrimary : colors.foreground} />
    </Pressable>
  );
}

export function TextArea({ label, style, onFocus, onBlur, ...props }: TextInputProps & { label: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.fieldWrap}>
      <Text style={type.label}>{label}</Text>
      <TextInput
        multiline
        textAlignVertical="top"
        placeholderTextColor={colors.placeholder}
        accessibilityLabel={label}
        {...props}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        style={[styles.input, focused && styles.inputFocused, style]}
      />
    </View>
  );
}

export function Chip({ label, tone = "primary" }: { label: string; tone?: "primary" | "secondary" }) {
  const primary = tone === "primary";
  return (
    <View style={[styles.chip, { backgroundColor: primary ? colors.primary : colors.secondary }]}>
      <Text style={[styles.chipText, { color: primary ? colors.onPrimary : colors.onSecondary }]}>{label}</Text>
    </View>
  );
}

export function Card({ children, highlighted }: { children: ReactNode; highlighted?: boolean }) {
  return <View style={[styles.card, highlighted && styles.cardHighlighted]}>{children}</View>;
}

/** Segmented single-choice row. `null` value means "no preference". */
export function Segmented<T extends string>({ options, value, onChange, label }: {
  options: Array<{ value: T | null; label: string }>;
  value: T | null;
  onChange: (value: T | null) => void;
  label: string;
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={type.label}>{label}</Text>
      <View style={styles.segmented} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((o) => {
          const selected = o.value === value;
          return (
            <Pressable
              key={o.value ?? "none"}
              onPress={() => onChange(o.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={({ pressed }) => [styles.segment, selected && styles.segmentSelected, pressed && !selected && { opacity: 0.7 }]}
            >
              <Text style={[styles.segmentText, selected && { color: colors.onPrimary }]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Notice({ icon, text, tone = "info" }: { icon: ComponentProps<typeof Feather>["name"]; text: string; tone?: "info" | "warning" }) {
  const color = tone === "warning" ? colors.accent : colors.mutedForeground;
  return (
    <View style={[styles.notice, tone === "warning" && { borderColor: colors.accent }]}>
      <Feather name={icon} size={iconSize.sm} color={color} accessibilityElementsHidden importantForAccessibility="no" />
      <Text style={[type.small, { flex: 1, color: tone === "warning" ? colors.foreground : colors.mutedForeground }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: space.lg, paddingBottom: space.xxl, gap: space.md },
  footer: { paddingHorizontal: space.lg, paddingTop: space.sm, paddingBottom: space.md, backgroundColor: colors.background },
  titleWrap: { gap: space.xs, marginBottom: space.sm },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.sm },
  section: { marginTop: space.sm },
  button: { minHeight: 52, borderRadius: radius.md, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.sm, paddingHorizontal: space.lg },
  buttonPrimary: { backgroundColor: colors.primary },
  buttonSecondary: { backgroundColor: colors.muted },
  buttonText: { fontFamily: fonts.headingBold, fontSize: 17 },
  iconButton: { width: touch - 4, height: touch - 4, borderRadius: radius.sm, backgroundColor: colors.muted, alignItems: "center", justifyContent: "center" },
  fieldWrap: { gap: space.sm },
  input: {
    minHeight: 150, backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md,
    padding: space.md, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.foreground,
    ...(Platform.OS === "web" ? ({ outlineStyle: "none", outlineWidth: 0 } as object) : null),
  },
  // Visible focus indicator replaces the browser outline.
  inputFocused: { borderColor: colors.primary, borderWidth: 2, padding: space.md - 1 },
  chip: { borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 5 },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: radius.md, padding: space.lg, gap: space.sm },
  cardHighlighted: {
    borderColor: colors.primary, borderWidth: 2,
    shadowColor: colors.primary, shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4,
  },
  segmented: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
  segment: { minHeight: 40, paddingHorizontal: space.md, borderRadius: radius.pill, backgroundColor: colors.muted, justifyContent: "center" },
  segmentSelected: { backgroundColor: colors.primary },
  segmentText: { fontFamily: fonts.bodySemibold, fontSize: 14, color: colors.foreground },
  notice: { flexDirection: "row", gap: space.sm, alignItems: "flex-start", borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, padding: space.md, backgroundColor: colors.card },
});
