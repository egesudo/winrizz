// "Rizz" progress card shown while the AI works. The bar eases towards ~90% over time (we can't know the
// real progress) and fills up when the answer arrives. Steps change with the bar; no percentage is shown.
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  ZoomIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { t } from "@/i18n";
import { colors, fonts, radius, shadow, space, type } from "@/theme";
import { Icon, type IconName } from "./icon";

const STEP_ICONS: IconName[] = ["scan", "radar", "sparkles", "chef-hat"];
/** Bar position (0–1) where each step starts. */
const STEP_AT = [0, 0.3, 0.55, 0.75];
/** The bar reaches ~90% after this long; typical answers take 2–10 s. */
const CREEP_MS = 24_000;
const SLOW_MS = 20_000;

export function RizzProgress({ firstMove, done }: { firstMove: boolean; done: boolean }) {
  const reduced = useReducedMotion();
  const steps = firstMove ? t.result.stepsFirstMove : t.result.steps;
  const [step, setStep] = useState(0);
  const [slow, setSlow] = useState(false);
  const fill = useSharedValue(0.04);
  const bob = useSharedValue(0);
  const shine = useSharedValue(-1);

  useEffect(() => {
    if (done) {
      fill.value = withTiming(1, { duration: reduced ? 0 : 320, easing: Easing.out(Easing.cubic) });
      return;
    }
    fill.value = withTiming(0.92, { duration: CREEP_MS, easing: Easing.out(Easing.exp) });
    if (!reduced) {
      bob.value = withRepeat(withSequence(withTiming(-4, { duration: 420 }), withTiming(0, { duration: 420 })), -1);
      shine.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }), -1);
    }
    // Steps follow the same curve as the bar (out-exp: 1 - 2^(-10t)).
    const started = Date.now();
    const id = setInterval(() => {
      const x = 0.92 * (1 - Math.pow(2, (-10 * (Date.now() - started)) / CREEP_MS));
      setStep(STEP_AT.filter((at) => x >= at).length - 1);
      if (Date.now() - started > SLOW_MS) setSlow(true);
    }, 250);
    return () => clearInterval(id);
  }, [done, reduced, fill, bob, shine]);

  const barStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  const shineStyle = useAnimatedStyle(() => ({ left: `${shine.value * 100}%`, opacity: done ? 0 : 0.55 }));

  const text = done ? t.result.ready : steps[step];
  const icon: IconName = done ? "party" : STEP_ICONS[step];

  return (
    <View style={styles.card} accessibilityRole="progressbar" accessibilityLabel={t.result.progressLabel}>
      <Animated.View style={[styles.bubble, bobStyle]}>
        <Animated.View key={icon} entering={reduced ? undefined : ZoomIn.springify().damping(12)}>
          <Icon name={icon} size={30} color={colors.onPrimary} strokeWidth={2.2} />
        </Animated.View>
      </Animated.View>
      <Animated.Text key={text} entering={reduced ? undefined : FadeIn.duration(220)} style={styles.step} accessibilityLiveRegion="polite">
        {text}
        {done ? "" : "…"}
      </Animated.Text>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, barStyle]}>
          <Animated.View style={[styles.shine, shineStyle]} />
        </Animated.View>
      </View>
      <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {steps.map((s, i) => (
          <View key={s} style={[styles.dot, (done || i <= step) && styles.dotOn]} />
        ))}
      </View>
      {slow && !done ? <Text style={[type.small, styles.hint]}>{t.result.loadingSlower}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center", gap: space.md, marginTop: space.xl, padding: space.xl, borderRadius: radius.md,
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, ...shadow.card,
  },
  bubble: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  step: { fontFamily: fonts.headingBold, fontSize: 22, lineHeight: 28, color: colors.foreground, textAlign: "center" },
  track: { alignSelf: "stretch", height: 12, borderRadius: radius.pill, backgroundColor: colors.muted, overflow: "hidden" },
  fill: { height: "100%", borderRadius: radius.pill, backgroundColor: colors.primary, overflow: "hidden" },
  shine: { position: "absolute", top: 0, bottom: 0, width: 36, marginLeft: -36, backgroundColor: colors.secondary, borderRadius: radius.pill },
  dots: { flexDirection: "row", gap: space.sm },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotOn: { backgroundColor: colors.primary },
  hint: { textAlign: "center" },
});
