// One small SVG icon set (Lucide, 2px stroke) for the whole app. Icons are imported one by one so the
// bundle only carries the ones listed here. Decorative by default: screen readers skip them.
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import ArrowRight from "lucide-react-native/icons/arrow-right";
import Check from "lucide-react-native/icons/check";
import ChefHat from "lucide-react-native/icons/chef-hat";
import CircleAlert from "lucide-react-native/icons/circle-alert";
import CircleQuestionMark from "lucide-react-native/icons/circle-question-mark";
import Clipboard from "lucide-react-native/icons/clipboard";
import Copy from "lucide-react-native/icons/copy";
import Crown from "lucide-react-native/icons/crown";
import Flame from "lucide-react-native/icons/flame";
import Glasses from "lucide-react-native/icons/glasses";
import Info from "lucide-react-native/icons/info";
import Laugh from "lucide-react-native/icons/laugh";
import Leaf from "lucide-react-native/icons/leaf";
import Lock from "lucide-react-native/icons/lock";
import MessageCircle from "lucide-react-native/icons/message-circle";
import Minus from "lucide-react-native/icons/minus";
import PartyPopper from "lucide-react-native/icons/party-popper";
import PenLine from "lucide-react-native/icons/pen-line";
import Plus from "lucide-react-native/icons/plus";
import Radar from "lucide-react-native/icons/radar";
import RefreshCw from "lucide-react-native/icons/refresh-cw";
import RotateCw from "lucide-react-native/icons/rotate-cw";
import ScanText from "lucide-react-native/icons/scan-text";
import ShieldAlert from "lucide-react-native/icons/shield-alert";
import Sparkles from "lucide-react-native/icons/sparkles";
import User from "lucide-react-native/icons/user";
import X from "lucide-react-native/icons/x";
import Zap from "lucide-react-native/icons/zap";
import { colors, iconSize } from "@/theme";

const ICONS = {
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  check: Check,
  "chef-hat": ChefHat,
  alert: CircleAlert,
  help: CircleQuestionMark,
  clipboard: Clipboard,
  copy: Copy,
  crown: Crown,
  flame: Flame,
  glasses: Glasses,
  info: Info,
  laugh: Laugh,
  leaf: Leaf,
  lock: Lock,
  message: MessageCircle,
  minus: Minus,
  party: PartyPopper,
  pen: PenLine,
  plus: Plus,
  radar: Radar,
  refresh: RefreshCw,
  retry: RotateCw,
  scan: ScanText,
  shield: ShieldAlert,
  sparkles: Sparkles,
  user: User,
  x: X,
  zap: Zap,
} as const;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = iconSize.md, color = colors.foreground, strokeWidth = 2 }: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const Component = ICONS[name];
  return (
    <Component
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
    />
  );
}
