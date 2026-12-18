import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { REPLY_STYLES, type Analysis } from "@winrizz/shared";
import { AnimatedIcon } from "@/components/animated-icon";
import { Icon, type IconName } from "@/components/icon";
import { FadeUp } from "@/components/motion";
import { ReplyCard } from "@/components/reply-card";
import { RizzProgress } from "@/components/rizz-progress";
import { Button, Card, Chip, IconButton, Notice, Screen, SectionLabel, Segmented } from "@/components/ui";
import { t } from "@/i18n";
import { useApp } from "@/state/app";
import { colors, fonts, space, type } from "@/theme";

const SIGNAL_COLORS = { positive: colors.positive, ambiguous: colors.ambiguous, negative: colors.negative } as const;
/** Shape as well as colour, so signals still read for colour-blind users. */
const SIGNAL_ICONS: Record<keyof typeof SIGNAL_COLORS, IconName> = { positive: "plus", ambiguous: "help", negative: "minus" };

function Header() {
  return (
    <View style={styles.header}>
      <IconButton icon="arrow-left" label={t.result.again} onPress={() => router.back()} />
      <Image source={require("../../assets/images/logo.png")} style={styles.mark} accessibilityIgnoresInvertColors />
      <Text style={styles.logo}>WinRizz</Text>
    </View>
  );
}

function Result({ analysis }: { analysis: Analysis }) {
  const { request, run } = useApp();
  const firstMove = request?.mode === "first_move";
  const replyLanguage = request?.replyLanguage ?? "auto";

  let n = 0; // stagger order, top to bottom
  return (
    <>
      {!firstMove ? (
        <FadeUp index={n++}>
          <Card>
            <View style={styles.chips}>
              {analysis.vibe.labels.map((l, i) => <Chip key={l} label={t.vibes[l]} tone={i === 0 ? "primary" : "secondary"} />)}
            </View>
            <Text style={type.body}>{analysis.vibe.summary}</Text>
          </Card>
        </FadeUp>
      ) : null}
      {analysis.speakers.uncertain ? <FadeUp index={n++}><Notice icon="help" text={`${t.result.speakers} ${analysis.speakers.note}`} /></FadeUp> : null}
      {analysis.signals.length ? (
        <FadeUp index={n++} style={{ gap: space.sm }}>
          <SectionLabel>{t.result.signals}</SectionLabel>
          {analysis.signals.map((s, i) => (
            <View key={i} style={styles.signal}>
              <View style={[styles.dot, { backgroundColor: SIGNAL_COLORS[s.kind] }]}>
                <AnimatedIcon name={SIGNAL_ICONS[s.kind]} motion="popIn" playOnMount delay={350 + i * 120} size={12} strokeWidth={3} color={colors.onPrimary} />
              </View>
              <Text style={[type.body, { flex: 1, fontSize: 15 }]}>
                {s.quote ? <Text style={{ fontFamily: fonts.bodyBold }}>"{s.quote}": </Text> : null}
                {s.why}
              </Text>
            </View>
          ))}
        </FadeUp>
      ) : null}
      <FadeUp index={n++}><SectionLabel>{firstMove ? t.result.openers : t.result.replies}</SectionLabel></FadeUp>
      {REPLY_STYLES.map((style) => (
        <FadeUp key={style} index={n++}>
          <ReplyCard style={style} text={analysis.replies[style]} recommended={analysis.recommended.style === style} delay={n * 70 + 250} />
        </FadeUp>
      ))}
      {REPLY_STYLES.some((s) => /\[[^\]]+\]/.test(analysis.replies[s])) ? <Notice icon="pen" text={t.result.placeholderHint} /> : null}
      <Text style={type.small}>
        <Text style={{ fontFamily: fonts.bodyBold }}>{t.result.recommended}: </Text>
        {analysis.recommended.reason}
      </Text>
      {request ? (
        <Segmented
          label={t.result.replyLanguage}
          value={replyLanguage === "auto" ? null : replyLanguage}
          onChange={(v) => run({ ...request, replyLanguage: v ?? "auto" }, { languageSwitch: true })}
          options={[{ value: null, label: t.result.auto }, { value: "tr", label: "TR" }, { value: "en", label: "EN" }]}
        />
      ) : null}
      {/* Safety note: only when a rule changed the replies; a quiet line, not a warning box (P3-15). */}
      {analysis.safety_note ? (
        <View style={styles.safety}>
          <Icon name="shield" size={14} color={colors.mutedForeground} />
          <Text style={[type.small, styles.safetyText]}>{analysis.safety_note}</Text>
        </View>
      ) : null}
      <Text style={[type.small, { textAlign: "center" }]}>{t.result.disclaimer}</Text>
    </>
  );
}

/**
 * Keeps the progress card on screen for a beat after the answer arrives, so the bar can fill and say
 * "ready" before the results slide in. Skipped with reduced motion.
 */
function useFinishBeat(loading: boolean, done: boolean) {
  const reduced = useReducedMotion();
  const [holding, setHolding] = useState(false);
  const wasLoading = useRef(false);
  // Layout effect: decide before paint, so the results never flash for one frame.
  useLayoutEffect(() => {
    if (loading) wasLoading.current = true;
    else if (wasLoading.current) {
      wasLoading.current = false;
      if (done && !reduced) setHolding(true);
    }
  }, [loading, done, reduced]);
  useEffect(() => {
    if (!holding) return;
    const id = setTimeout(() => setHolding(false), 650);
    return () => clearTimeout(id);
  }, [holding]);
  return holding;
}

export default function ResultScreen() {
  const { status, request, run } = useApp();
  const loading = status.kind === "loading" || status.kind === "idle";
  const holding = useFinishBeat(loading, status.kind === "done");

  return (
    <Screen footer={!loading && !holding ? <Button label={t.result.again} icon="refresh" variant="secondary" onPress={() => router.back()} /> : undefined}>
      <Header />
      {loading || holding ? <RizzProgress firstMove={request?.mode === "first_move"} done={holding} /> : null}
      {status.kind === "error" ? (
        <View style={{ gap: space.md }}>
          <Notice icon="alert" tone="warning" motion="shake" text={status.code === "limit" ? t.errors.limit : t.errors[status.code] ?? t.errors.generic} />
          {status.code !== "limit" && request ? <Button label={t.result.retry} icon="retry" onPress={() => run(request, { languageSwitch: true })} /> : null}
        </View>
      ) : null}
      {status.kind === "done" && !holding ? <Result analysis={status.analysis} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  safety: { flexDirection: "row", gap: space.xs + 2, alignItems: "flex-start" },
  safetyText: { flex: 1, fontSize: 13, lineHeight: 18 },
  header: { flexDirection: "row", alignItems: "center", gap: space.md, marginBottom: space.sm },
  mark: { width: 32, height: 32 },
  logo: { fontFamily: fonts.headingBold, fontSize: 24, color: colors.primaryText },
  chips: { flexDirection: "row", gap: space.sm, flexWrap: "wrap" },
  signal: { flexDirection: "row", gap: space.sm, alignItems: "flex-start" },
  dot: { width: 18, height: 18, borderRadius: 9, marginTop: 2, alignItems: "center", justifyContent: "center" },
});
