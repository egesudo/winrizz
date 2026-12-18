// Small motion helpers (Reanimated). Short, springy and skipped when the system asks for reduced motion.
import { useEffect, type ReactNode } from "react";
import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { space } from "@/theme";

export const SPRING = { damping: 15, stiffness: 320, mass: 0.6 } as const;

/** Pressable that shrinks a little while pressed, so a tap feels physical. */
export function PressableScale({ onPressIn, onPressOut, scaleTo = 0.97, wrapStyle, ...props }: PressableProps & {
  scaleTo?: number;
  /** Layout style for the animated wrapper (e.g. flex: 1). */
  wrapStyle?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[wrapStyle, animated]}>
      <Pressable
        {...props}
        onPressIn={(e) => {
          if (!reduced) scale.value = withSpring(scaleTo, SPRING);
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          scale.value = withSpring(1, SPRING);
          onPressOut?.(e);
        }}
      />
    </Animated.View>
  );
}

/** Three dots that hop in turn: a friendlier "working" sign than a spinner. */
export function LoadingDots({ color, size = 7 }: { color: string; size?: number }) {
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Dot key={i} index={i} color={color} size={size} />)}
    </View>
  );
}

function Dot({ index, color, size }: { index: number; color: string; size: number }) {
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    y.value = withDelay(
      index * 120,
      withRepeat(withSequence(withTiming(-size * 0.8, { duration: 260 }), withTiming(0, { duration: 260 })), -1),
    );
  }, [reduced, index, size, y]);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }, animated]} />;
}

/** Fades a block up into place; `index` staggers a list so it reads top to bottom. */
export function FadeUp({ index = 0, children, style }: { index?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 70).duration(280)} style={style}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: "row", alignItems: "center", gap: space.xs + 2, height: 22 },
});
