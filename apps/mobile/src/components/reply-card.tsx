import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import type { ReplyStyle } from "@winrizz/shared";
import { STYLE_NAMES, t } from "@/i18n";
import { colors, fonts, radius, space } from "@/theme";
import { AnimatedIcon, type IconMotion } from "./animated-icon";
import { type IconName } from "./icon";
import { Card, IconButton } from "./ui";

export const STYLE_ICONS: Record<ReplyStyle, IconName> = { smooth: "glasses", funny: "laugh", bold: "flame", natural: "leaf" };
/** Each style's icon acts out its style once when the card appears. */
const STYLE_MOTIONS: Record<ReplyStyle, IconMotion> = { smooth: "slideDown", funny: "shake", bold: "flicker", natural: "sway" };

/** Shows [placeholders] the user should fill in, in a highlighted colour. */
function withPlaceholders(text: string) {
  return text.split(/(\[[^\]]+\])/).map((part, i) =>
    /^\[[^\]]+\]$/.test(part) ? <Text key={i} style={styles.placeholder}>{part}</Text> : part,
  );
}

export function ReplyCard({ style, text, recommended, delay = 0 }: { style: ReplyStyle; text: string; recommended: boolean; delay?: number }) {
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
            <AnimatedIcon name={STYLE_ICONS[style]} motion={STYLE_MOTIONS[style]} playOnMount delay={delay + 200} size={16} color={colors.primaryText} />
            <Text style={styles.name}>{STYLE_NAMES[style]}</Text>
            {recommended ? (
              <View style={styles.badge}>
                <AnimatedIcon name="crown" motion="shine" playOnMount delay={delay + 650} size={13} color={colors.onAccent} strokeWidth={2.4} />
                <Text style={styles.badgeText}>{t.result.recommended}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.text} selectable>{withPlaceholders(text)}</Text>
        </View>
        {/* Re-keyed on change so the new icon pops in. */}
        <Animated.View key={copied ? "done" : "copy"} entering={copied ? ZoomIn.springify().damping(12) : undefined}>
          <IconButton
            icon={copied ? "check" : "copy"}
            label={copied ? t.result.copied : `${t.result.copy}: ${STYLE_NAMES[style]}`}
            onPress={copy}
            active={copied}
          />
        </Animated.View>
      </View>
      <Text style={styles.live} accessibilityLiveRegion="polite">{copied ? t.result.copied : ""}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space.md, alignItems: "flex-start" },
  body: { flex: 1, gap: space.xs },
  header: { flexDirection: "row", alignItems: "center", gap: space.xs + 2, flexWrap: "wrap" },
  name: { fontFamily: fonts.heading, fontSize: 14, color: colors.primaryText },
  badge: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: colors.accent, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 2, marginLeft: space.xs },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 12, color: colors.onAccent },
  text: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.foreground },
  placeholder: { fontFamily: fonts.bodyBold, color: colors.primaryText },
  live: { position: "absolute", width: 1, height: 1, opacity: 0 },
});
