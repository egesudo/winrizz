import { Tabs } from "expo-router";
import { useEffect } from "react";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon, type IconName } from "@/components/icon";
import { SPRING } from "@/components/motion";
import { t } from "@/i18n";
import { colors, fonts } from "@/theme";

/** Tab icon that gives a small hop when its tab becomes active. */
function TabIcon({ name, color, focused }: { name: IconName; color: string; focused: boolean }) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(1);
  useEffect(() => {
    if (focused && !reduced) scale.value = withSequence(withTiming(1.18, { duration: 120 }), withSpring(1, SPRING));
  }, [focused, reduced, scale]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Icon name={name} color={color} size={22} strokeWidth={focused ? 2.4 : 2} />
    </Animated.View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, height: 68 + insets.bottom, paddingTop: 4, paddingBottom: insets.bottom + 4 },
        tabBarItemStyle: { paddingVertical: 0 },
        tabBarLabelStyle: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.tabs.reply, tabBarIcon: ({ color, focused }) => <TabIcon name="message" color={color as string} focused={focused} /> }} />
      <Tabs.Screen name="first-move" options={{ title: t.tabs.firstMove, tabBarIcon: ({ color, focused }) => <TabIcon name="zap" color={color as string} focused={focused} /> }} />
      <Tabs.Screen name="profile" options={{ title: t.tabs.profile, tabBarIcon: ({ color, focused }) => <TabIcon name="user" color={color as string} focused={focused} /> }} />
    </Tabs>
  );
}
