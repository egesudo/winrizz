// Intro screen shown when the app opens: logo in the middle, the three original characters around it.
// First launch: stays until "Başlayalım" (then onboarding). Later launches: leaves by itself, tap to skip.
import { Image } from "expo-image";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { FadeIn, FadeInDown, FadeOut, ZoomIn, useReducedMotion } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { t } from "@/i18n";
import { colors, fonts, space } from "@/theme";
import { AnimatedCharacter } from "./art/animated-character";
import type { CharacterName } from "./art/characters";
import { Button } from "./ui";

/** How long the intro stays for returning users. */
const AUTO_CLOSE_MS = 2400;

/** Placement as fractions of the stage, so the layout scales with the screen. The logo (center) stays the
 * biggest thing on screen; the characters are a bit smaller and sit around it. */
const PLACES: Array<{ name: CharacterName; x: number; y: number; size: number; tilt: number; delay: number }> = [
  { name: "cat", x: 0.02, y: 0.02, size: 0.3, tilt: -6, delay: 260 },
  { name: "strawberry", x: 0.68, y: 0.04, size: 0.29, tilt: 6, delay: 380 },
  { name: "pen", x: 0.35, y: 0.71, size: 0.3, tilt: 0, delay: 500 },
];
const LOGO = 0.42;

function Character({ name, x, y, size, tilt, delay, stage }: (typeof PLACES)[number] & { stage: { w: number; h: number } }) {
  const reduced = useReducedMotion();
  const px = size * stage.w;
  return (
    <Animated.View
      entering={reduced ? undefined : ZoomIn.delay(delay).springify().damping(11)}
      style={[styles.character, { left: x * stage.w, top: y * stage.h, transform: [{ rotate: `${tilt}deg` }] }]}
    >
      <AnimatedCharacter name={name} size={px} />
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
  const logo = w * LOGO;

  useEffect(() => {
    if (firstLaunch) return;
    const id = setTimeout(onDone, AUTO_CLOSE_MS);
    return () => clearTimeout(id);
  }, [firstLaunch, onDone]);

  const content = (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.stage, { width: stage.w, height: stage.h }]}>
        {PLACES.map((p) => (
          <Blob key={p.name} x={(p.x + p.size / 2) * stage.w} y={p.y * stage.h + p.size * stage.w * 0.55} r={p.size * stage.w * 0.5} color={colors.halo} />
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
  word: { fontFamily: fonts.headingBold, fontSize: 44, lineHeight: 52, color: colors.primaryText, letterSpacing: -1 },
  tagline: { fontFamily: fonts.heading, fontSize: 18, lineHeight: 24, color: colors.accent, textAlign: "center", paddingHorizontal: space.lg },
  footer: { alignSelf: "stretch", paddingHorizontal: space.lg, paddingBottom: space.lg },
});
