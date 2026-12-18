// Icons that move once when something happens (a tap, a state change, appearing on screen), never in a
// loop: the always-moving layer is the characters. Each move is short (≤ 0.55 s) and means something.
// Reduced motion: icons stay still.
import { useEffect, useRef, type ComponentProps } from "react";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { Icon, type IconName } from "./icon";

export type IconMotion =
  | "pop" // grows and settles (state change)
  | "popIn" // appears from nothing (a new check mark, a signal)
  | "bounce" // hops up (paste)
  | "spin" // one full turn (refresh, retry, clear)
  | "nudge" // pushed forward (go / next)
  | "nudgeBack" // pulled back (back)
  | "zap" // flashes like lightning (analyze)
  | "shake" // short no-no (error) or a laugh
  | "slideDown" // glasses slide down the nose (smooth)
  | "sway" // leaf in a breeze (natural)
  | "flicker" // flame flares up (bold)
  | "shine"; // crown tilts and glints (recommended)

/** The move each icon makes by default when its button is pressed. */
export const PRESS_MOTION: Partial<Record<IconName, IconMotion>> = {
  zap: "zap",
  clipboard: "bounce",
  x: "spin",
  refresh: "spin",
  retry: "spin",
  "arrow-right": "nudge",
  "arrow-left": "nudgeBack",
  copy: "pop",
};

const DURATION: Record<IconMotion, number> = {
  pop: 320, popIn: 360, bounce: 420, spin: 520, nudge: 320, nudgeBack: 320, zap: 480,
  shake: 480, slideDown: 550, sway: 550, flicker: 520, shine: 520,
};

/** Bottom-anchored moves pivot at the icon's base, the rest at its center. */
const BOTTOM: IconMotion[] = ["sway", "flicker"];

type Props = ComponentProps<typeof Icon> & {
  motion: IconMotion;
  /** Plays every time this value changes (e.g. a press counter). */
  trigger?: unknown;
  /** Plays once when the icon first appears, after `delay` ms. */
  playOnMount?: boolean;
  delay?: number;
};

export function AnimatedIcon({ motion, trigger, playOnMount, delay = 0, ...icon }: Props) {
  const reduced = useReducedMotion();
  const p = useSharedValue(motion === "popIn" && playOnMount && !reduced ? 0 : 1);
  const first = useRef(true);

  useEffect(() => {
    const isFirst = first.current;
    first.current = false;
    if (reduced || (isFirst && !playOnMount)) return;
    p.value = 0;
    p.value = withDelay(isFirst ? delay : 0, withTiming(1, { duration: DURATION[motion], easing: Easing.out(Easing.quad) }));
  }, [trigger, playOnMount, delay, motion, reduced, p]);

  const style = useAnimatedStyle(() => {
    const v = p.value;
    const at = (input: number[], output: number[]) => interpolate(v, input, output, Extrapolation.CLAMP);
    switch (motion) {
      case "pop":
        return { transform: [{ scale: at([0, 0.4, 1], [1, 1.3, 1]) }] };
      case "popIn":
        return { transform: [{ scale: at([0, 0.6, 1], [0, 1.25, 1]) }] };
      case "bounce":
        return { transform: [{ translateY: at([0, 0.35, 0.7, 1], [0, -6, 1, 0]) }] };
      case "spin":
        return { transform: [{ rotate: `${at([0, 1], [0, 360])}deg` }] };
      case "nudge":
        return { transform: [{ translateX: at([0, 0.4, 1], [0, 6, 0]) }] };
      case "nudgeBack":
        return { transform: [{ translateX: at([0, 0.4, 1], [0, -6, 0]) }] };
      case "zap":
        return {
          opacity: at([0, 0.15, 0.3, 0.45, 0.6, 1], [1, 0.25, 1, 0.4, 1, 1]),
          transform: [{ scale: at([0, 0.3, 1], [1, 1.25, 1]) }],
        };
      case "shake":
        return { transform: [{ rotate: `${at([0, 0.2, 0.4, 0.6, 0.8, 1], [0, -16, 13, -8, 4, 0])}deg` }] };
      case "slideDown":
        return { transform: [{ translateY: at([0, 0.3, 0.75, 1], [0, 4, 4, 0]) }] };
      case "sway":
        return { transform: [{ rotate: `${at([0, 0.33, 0.66, 1], [0, 14, -9, 0])}deg` }] };
      case "flicker":
        return {
          transform: [
            { scaleY: at([0, 0.25, 0.5, 0.75, 1], [1, 1.3, 0.9, 1.15, 1]) },
            { scaleX: at([0, 0.25, 0.5, 0.75, 1], [1, 0.9, 1.05, 0.95, 1]) },
          ],
        };
      case "shine":
        return {
          transform: [
            { scale: at([0, 0.4, 1], [1, 1.35, 1]) },
            { rotate: `${at([0, 0.4, 0.7, 1], [0, -14, 6, 0])}deg` },
          ],
        };
    }
  });

  return (
    <Animated.View style={[BOTTOM.includes(motion) && { transformOrigin: "50% 100%" }, style]}>
      <Icon {...icon} />
    </Animated.View>
  );
}
