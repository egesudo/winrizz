import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import type { ReplyStyle } from "@winrizz/shared";
import { STYLE_NAMES, t } from "@/i18n";
import { colors, fonts, radius, space } from "@/theme";
import { Card, IconButton } from "./ui";

/** Shows [placeholders] the user should fill in, in a highlighted colour. */
function withPlaceholders(text: string) {
  return text.split(/(\[[^\]]+\])/).map((part, i) =>
    /^\[[^\]]+\]$/.test(part) ? <Text key={i} style={styles.placeholder}>{part}</Text> : part,
  );
}

export function ReplyCard({ style, text, recommended }: { style: ReplyStyle; text: string; recommended: boolean }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    await Clipboard.setStringAsync(text);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
  };

  return (
    <Card highlighted={recommended}>
      <View style={styles.row}>
        <View style={styles.body}>
          <View style={styles.header}>
            <Text style={styles.name}>{STYLE_NAMES[style]}</Text>
            {recommended ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{t.result.recommended}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.text} selectable>{withPlaceholders(text)}</Text>
        </View>
        <IconButton
          icon={copied ? "check" : "copy"}
          label={copied ? t.result.copied : `${t.result.copy}: ${STYLE_NAMES[style]}`}
          onPress={copy}
          active={copied}
        />
      </View>
      <Text style={styles.live} accessibilityLiveRegion="polite">{copied ? t.result.copied : ""}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space.md, alignItems: "flex-start" },
  body: { flex: 1, gap: space.xs },
  header: { flexDirection: "row", alignItems: "center", gap: space.sm, flexWrap: "wrap" },
  name: { fontFamily: fonts.heading, fontSize: 14, color: colors.primary },
  badge: { backgroundColor: colors.accent, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2 },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  text: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.foreground },
  placeholder: { fontFamily: fonts.bodyBold, color: colors.primary },
  live: { position: "absolute", width: 1, height: 1, opacity: 0 },
});
