import { Image } from "expo-image";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { REPLY_STYLES, type Analysis } from "@winrizz/shared";
import { ReplyCard } from "@/components/reply-card";
import { Button, Card, Chip, IconButton, Notice, Screen, SectionLabel, Segmented } from "@/components/ui";
import { t } from "@/i18n";
import { useApp } from "@/state/app";
import { colors, fonts, space, type } from "@/theme";

const SIGNAL_COLORS = { positive: colors.positive, ambiguous: colors.ambiguous, negative: colors.negative } as const;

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

  return (
    <>
      {analysis.safety_note ? <Notice icon="shield" tone="warning" text={analysis.safety_note} /> : null}
      {!firstMove ? (
        <Card>
          <View style={styles.chips}>
            {analysis.vibe.labels.map((l, i) => <Chip key={l} label={t.vibes[l]} tone={i === 0 ? "primary" : "secondary"} />)}
          </View>
          <Text style={type.body}>{analysis.vibe.summary}</Text>
        </Card>
      ) : null}
      {analysis.speakers.uncertain ? <Notice icon="help-circle" text={`${t.result.speakers} ${analysis.speakers.note}`} /> : null}
      {analysis.signals.length ? (
        <View style={{ gap: space.sm }}>
          <SectionLabel>{t.result.signals}</SectionLabel>
          {analysis.signals.map((s, i) => (
            <View key={i} style={styles.signal}>
              <View style={[styles.dot, { backgroundColor: SIGNAL_COLORS[s.kind] }]} />
              <Text style={[type.body, { flex: 1, fontSize: 15 }]}>
                {s.quote ? <Text style={{ fontFamily: fonts.bodyBold }}>"{s.quote}": </Text> : null}
                {s.why}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      <SectionLabel>{firstMove ? t.result.openers : t.result.replies}</SectionLabel>
      {REPLY_STYLES.map((style) => (
        <ReplyCard key={style} style={style} text={analysis.replies[style]} recommended={analysis.recommended.style === style} />
      ))}
      {REPLY_STYLES.some((s) => /\[[^\]]+\]/.test(analysis.replies[s])) ? <Notice icon="edit-3" text={t.result.placeholderHint} /> : null}
      <Text style={type.small}>
        <Text style={{ fontFamily: fonts.bodyBold }}>{t.result.recommended}: </Text>
        {analysis.recommended.reason}
      </Text>
      {request ? (
        <Segmented
          label={t.result.replyLanguage}
          value={replyLanguage === "auto" ? null : replyLanguage}
          onChange={(v) => run({ ...request, replyLanguage: v ?? "auto" })}
          options={[{ value: null, label: t.result.auto }, { value: "tr", label: "TR" }, { value: "en", label: "EN" }]}
        />
      ) : null}
      <Text style={[type.small, { textAlign: "center" }]}>{t.result.disclaimer}</Text>
    </>
  );
}

/** The AI usually answers in a few seconds; when it is slow, say so instead of showing the same line. */
function Loading() {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const slow = setTimeout(() => setStage(1), 6_000);
    const slower = setTimeout(() => setStage(2), 20_000);
    return () => {
      clearTimeout(slow);
      clearTimeout(slower);
    };
  }, []);
  const text = [t.result.loading, t.result.loadingSlow, t.result.loadingSlower][stage];
  return (
    <View style={styles.loading} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[type.subtitle, { textAlign: "center" }]}>{text}</Text>
    </View>
  );
}

export default function ResultScreen() {
  const { status, request, run } = useApp();

  return (
    <Screen footer={status.kind !== "loading" ? <Button label={t.result.again} icon="refresh-cw" variant="secondary" onPress={() => router.back()} /> : undefined}>
      <Header />
      {status.kind === "loading" || status.kind === "idle" ? <Loading /> : null}
      {status.kind === "error" ? (
        <View style={{ gap: space.md }}>
          <Notice icon="alert-circle" tone="warning" text={status.code === "limit" ? t.errors.limit : t.errors[status.code] ?? t.errors.generic} />
          {status.code !== "limit" && request ? <Button label={t.result.retry} icon="rotate-cw" onPress={() => run(request)} /> : null}
        </View>
      ) : null}
      {status.kind === "done" ? <Result analysis={status.analysis} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: space.md, marginBottom: space.sm },
  mark: { width: 32, height: 32 },
  logo: { fontFamily: fonts.headingBold, fontSize: 24, color: colors.primary },
  chips: { flexDirection: "row", gap: space.sm, flexWrap: "wrap" },
  signal: { flexDirection: "row", gap: space.sm, alignItems: "flex-start" },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 7 },
  loading: { alignItems: "center", gap: space.md, paddingVertical: space.xxl * 2 },
});
