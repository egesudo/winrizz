// Intro screen shown when the app opens: logo in the middle, the three original characters around it.
// First launch: stays until "Başlayalım" (then onboarding). Later launches: leaves by itself, tap to skip.
import { Image } from "expo-image";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  ZoomIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { SvgXml } from "react-native-svg";
import { t } from "@/i18n";
import { colors, fonts, space } from "@/theme";
import { CHARACTERS, type CharacterName } from "./art/characters";
import { Button } from "./ui";

/** How long the intro stays for returning users. */
const AUTO_CLOSE_MS = 1800;

/** Placement as fractions of the stage, so the layout scales with the screen. */
const PLACES: Array<{ name: CharacterName; x: number; y: number; size: number; tilt: number; delay: number }> = [
  { name: "cat", x: 0.0, y: 0.0, size: 0.37, tilt: -8, delay: 180 },
  { name: "strawberry", x: 0.64, y: 0.03, size: 0.35, tilt: 9, delay: 300 },
  { name: "pen", x: 0.31, y: 0.63, size: 0.38, tilt: -4, delay: 420 },
];

function Character({ name, x, y, size, tilt, delay, stage }: (typeof PLACES)[number] & { stage: { w: number; h: number } }) {
  const reduced = useReducedMotion();
  const float = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    // Each character floats on its own rhythm so the group never moves in lockstep.
    const period = 1500 + delay * 2;
    float.value = withDelay(delay + 400, withRepeat(withSequence(
      withTiming(1, { duration: period, easing: Easing.inOut(Easing.sin) }),
      withTiming(0, { duration: period, easing: Easing.inOut(Easing.sin) }),
    ), -1));
  }, [reduced, delay, float]);
  const animated = useAnimatedStyle(() => ({
    transform: [{ translateY: -8 * float.value }, { rotate: `${tilt + 3 * float.value}deg` }],
  }));
  const px = size * stage.w;
  return (
    <Animated.View
      entering={reduced ? undefined : ZoomIn.delay(delay).springify().damping(11)}
      style={[styles.character, { left: x * stage.w, top: y * stage.h, width: px, height: px * 1.05 }]}
    >
      <Animated.View style={animated}>
        <SvgXml xml={CHARACTERS[name]} width={px} height={px * 1.05} />
      </Animated.View>
    </Animated.View>
  );
}

function Blob({ x, y, r, color }: { x: number; y: number; r: number; color: string }) {
  return <View style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: color }} />;
}

export function Intro({ firstLaunch, onDone }: { firstLaunch: boolean; onDone: () => void }) {
  const reduced = useReducedMotion();
  const { width, height } = useWindowDimensions();
  // Room below the stage for the name, tagline and button.
  const w = Math.min(width, 440, (height - 270) / 1.05);
  const stage = { w, h: w * 1.05 };
  const logo = w * 0.32;

  useEffect(() => {
    if (firstLaunch) return;
    const id = setTimeout(onDone, AUTO_CLOSE_MS);
    return () => clearTimeout(id);
  }, [firstLaunch, onDone]);

  const content = (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.stage, { width: stage.w, height: stage.h }]}>
        {PLACES.map((p) => (
          <Blob key={p.name} x={(p.x + p.size / 2) * stage.w} y={p.y * stage.h + p.size * stage.w * 0.55} r={p.size * stage.w * 0.5} color={colors.border} />
        ))}
        <Animated.View entering={reduced ? undefined : ZoomIn.springify().damping(12)} style={[styles.logo, { top: stage.h * 0.5 - logo * 0.62, left: (stage.w - logo) / 2 }]}>
          <Image source={require("../../assets/images/logo.png")} style={{ width: logo, height: logo }} accessibilityLabel="WinRizz" />
        </Animated.View>
        <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {PLACES.map((p) => <Character key={p.name} {...p} stage={stage} />)}
        </View>
      </View>
      <View style={styles.text}>
        <Animated.Text entering={reduced ? undefined : FadeInDown.delay(380).duration(300)} style={styles.word} accessibilityRole="header">
          WinRizz
        </Animated.Text>
        <Animated.Text entering={reduced ? undefined : FadeInDown.delay(520).duration(300)} style={styles.tagline}>
          {t.tagline}
        </Animated.Text>
      </View>
      {firstLaunch ? (
        <Animated.View entering={reduced ? undefined : FadeIn.delay(800).duration(300)} style={styles.footer}>
          <Button label={t.intro.start} icon="arrow-right" onPress={onDone} />
        </Animated.View>
      ) : null}
    </SafeAreaView>
  );

  return (
    <Animated.View exiting={reduced ? undefined : FadeOut.duration(250)} style={styles.overlay} accessibilityViewIsModal>
      {firstLaunch ? content : (
        <Pressable style={styles.flex} onPress={onDone} accessibilityRole="button" accessibilityLabel={t.intro.skip}>
          {content}
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.muted, zIndex: 10 },
  flex: { flex: 1 },
  safe: { flex: 1, alignItems: "center", justifyContent: "center" },
  stage: { position: "relative" },
  logo: { position: "absolute" },
  text: { alignItems: "center", gap: space.xs, marginTop: space.sm, marginBottom: space.lg },
  character: { position: "absolute" },
  word: { fontFamily: fonts.headingBold, fontSize: 44, lineHeight: 52, color: colors.primary, letterSpacing: -1 },
  tagline: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 24, color: colors.accent, textAlign: "center", paddingHorizontal: space.lg },
  footer: { alignSelf: "stretch", paddingHorizontal: space.lg, paddingBottom: space.lg },
});
