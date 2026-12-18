// Animated WinRizz characters. Each one keeps doing its own "rizz" move in a loop:
// strawberry rubs its hands (with sparkles), cat wags its tail and twitches an ear, pen writes a line
// and signs it with a heart. All three blink now and then. Reduced motion shows them still.
import { useEffect, type ComponentProps, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { SvgXml } from "react-native-svg";
import { CHARACTERS, RIGS, VIEWBOX, type CharacterName } from "./characters";

const SPARKLES = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 210">
  <path d="M52 132 L55 141 L64 144 L55 147 L52 156 L49 147 L40 144 L49 141 Z" fill="#F59E0B" stroke="#881337" stroke-width="2" stroke-linejoin="round"/>
  <path d="M150 128 L152 134 L158 136 L152 138 L150 144 L148 138 L142 136 L148 134 Z" fill="#FDE68A" stroke="#881337" stroke-width="2" stroke-linejoin="round"/>
  <path d="M100 186 L102 192 L108 194 L102 196 L100 202 L98 196 L92 194 L98 192 Z" fill="#F59E0B" stroke="#881337" stroke-width="2" stroke-linejoin="round"/>
</svg>`;

/** CSS-style transform origin for a pivot given in canvas units. */
const origin = (x: number, y: number) => `${(x / VIEWBOX.w) * 100}% ${(y / VIEWBOX.h) * 100}%`;

function Layer({ xml, size, style, children }: { xml: string; size: number; style?: ComponentProps<typeof Animated.View>["style"]; children?: ReactNode }) {
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <SvgXml xml={xml} width={size} height={size * (VIEWBOX.h / VIEWBOX.w)} />
      {children}
    </Animated.View>
  );
}

/** Eyes close for ~0.2 s every few seconds; `offset` keeps characters from blinking together. */
function useBlink(offset: number) {
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withDelay(offset, withRepeat(withSequence(
      withTiming(0, { duration: 2800 }),
      withTiming(1, { duration: 60 }),
      withTiming(1, { duration: 90 }),
      withTiming(0, { duration: 60 }),
    ), -1));
  }, [offset, v]);
  return useAnimatedStyle(() => ({ opacity: v.value }));
}

function Strawberry({ size }: { size: number }) {
  const rub = useSharedValue(0);
  useEffect(() => {
    const stroke = (to: number) => withTiming(to, { duration: 130, easing: Easing.inOut(Easing.quad) });
    rub.value = withRepeat(withSequence(
      ...Array.from({ length: 5 }, () => [stroke(1), stroke(-1)]).flat(),
      stroke(0),
      withTiming(0, { duration: 1100 }),
    ), -1);
  }, [rub]);
  // Same-direction turns around each shoulder slide one glove up while the other goes down.
  const left = useAnimatedStyle(() => ({ transform: [{ rotate: `${rub.value * 8}deg` }] }));
  const right = useAnimatedStyle(() => ({ transform: [{ rotate: `${rub.value * 8}deg` }] }));
  const sparkle = useAnimatedStyle(() => ({ opacity: Math.abs(rub.value), transform: [{ scale: 0.7 + 0.3 * Math.abs(rub.value) }] }));
  const blink = useBlink(400);
  const r = RIGS.strawberry;
  return (
    <>
      <Layer xml={r.body} size={size} />
      <Layer xml={r.blink} size={size} style={blink} />
      <Layer xml={r.armL} size={size} style={[{ transformOrigin: origin(36, 112) }, left]} />
      <Layer xml={r.armR} size={size} style={[{ transformOrigin: origin(164, 112) }, right]} />
      <Layer xml={SPARKLES} size={size} style={[{ transformOrigin: origin(100, 150) }, sparkle]} />
    </>
  );
}

function Cat({ size }: { size: number }) {
  const wag = useSharedValue(-1);
  const ear = useSharedValue(0);
  useEffect(() => {
    wag.value = withRepeat(withTiming(1, { duration: 520, easing: Easing.inOut(Easing.sin) }), -1, true);
    ear.value = withRepeat(withSequence(
      withTiming(0, { duration: 2300 }),
      withTiming(1, { duration: 70 }),
      withTiming(0, { duration: 110 }),
      withTiming(1, { duration: 70 }),
      withTiming(0, { duration: 110 }),
    ), -1);
  }, [wag, ear]);
  const tail = useAnimatedStyle(() => ({ transform: [{ rotate: `${wag.value * 14}deg` }] }));
  const earStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${ear.value * 10}deg` }] }));
  const blink = useBlink(1500);
  const r = RIGS.cat;
  return (
    <>
      <Layer xml={r.tail} size={size} style={[{ transformOrigin: origin(138, 204) }, tail]} />
      <Layer xml={r.earR} size={size} style={[{ transformOrigin: origin(132, 76) }, earStyle]} />
      <Layer xml={r.body} size={size} />
      <Layer xml={r.blink} size={size} style={blink} />
    </>
  );
}

/** One 3.6 s loop: write (0–36%), heart pops, hold, ink fades, pen lifts and goes back. */
const PEN_LOOP_MS = 3600;
const TRAIL = { from: 52, to: 118 }; // canvas x where the ink line starts and where the nib is

function Pen({ size }: { size: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withRepeat(withTiming(1, { duration: PEN_LOOP_MS, easing: Easing.linear }), -1, false);
  }, [t]);
  const unit = size / VIEWBOX.w;
  const pen = useAnimatedStyle(() => {
    const w = writeProgress(t);
    const scribble = t.value < 0.36 ? Math.sin(w * Math.PI * 8) : 0;
    const lift = interpolate(t.value, [0.86, 0.9, 0.97, 1], [0, -8, -8, 0], Extrapolation.CLAMP);
    return {
      transform: [
        { translateX: (w - 1) * (TRAIL.to - TRAIL.from) * unit },
        { translateY: (scribble * 2.5 + lift) * unit },
        { rotate: `${scribble * 2}deg` },
      ],
    };
  });
  const ink = useAnimatedStyle(() => ({
    width: (TRAIL.from + (TRAIL.to - TRAIL.from) * writeProgress(t) + 4) * unit,
    opacity: interpolate(t.value, [0.78, 0.86], [1, 0], Extrapolation.CLAMP),
  }));
  const heart = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0.36, 0.38, 0.78, 0.86], [0, 1, 1, 0], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(t.value, [0.36, 0.41, 0.45], [0, 1.25, 1], Extrapolation.CLAMP) }],
  }));
  const blink = useBlink(2600);
  const r = RIGS.pen;
  return (
    <>
      <Animated.View style={[styles.clip, ink]} pointerEvents="none">
        <SvgXml xml={r.trail} width={size} height={size * (VIEWBOX.h / VIEWBOX.w)} />
      </Animated.View>
      <Layer xml={r.heart} size={size} style={[{ transformOrigin: origin(40, 194) }, heart]} />
      <Layer xml={r.pen} size={size} style={pen}>
        <Animated.View style={[StyleSheet.absoluteFill, blink]}>
          <SvgXml xml={r.blink} width={size} height={size * (VIEWBOX.h / VIEWBOX.w)} />
        </Animated.View>
      </Layer>
    </>
  );
}

/** 0 → 1 while writing, 1 while holding, back to 0 while the pen returns. */
function writeProgress(t: SharedValue<number>) {
  "worklet";
  return interpolate(t.value, [0, 0.36, 0.86, 1], [0, 1, 1, 0], Extrapolation.CLAMP);
}

const MOVES = { strawberry: Strawberry, cat: Cat, pen: Pen } as const;

/** `size` is the width in px; height follows the 200x210 canvas. */
export function AnimatedCharacter({ name, size }: { name: CharacterName; size: number }) {
  const reduced = useReducedMotion();
  const Move = MOVES[name];
  return (
    <View style={{ width: size, height: size * (VIEWBOX.h / VIEWBOX.w) }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {reduced ? <SvgXml xml={CHARACTERS[name]} width={size} height={size * (VIEWBOX.h / VIEWBOX.w)} /> : <Move size={size} />}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { position: "absolute", left: 0, top: 0, bottom: 0, overflow: "hidden" },
});
