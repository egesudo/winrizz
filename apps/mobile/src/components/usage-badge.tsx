import { StyleSheet, Text, View } from "react-native";
import { t } from "@/i18n";
import { useApp } from "@/state/app";
import { colors, fonts, radius, space } from "@/theme";

export function UsageBadge() {
  const { usage } = useApp();
  if (!usage || usage.limit === null) return null;
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>{t.usage(usage.used, usage.limit)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { backgroundColor: colors.muted, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6 },
  text: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.mutedForeground },
});
