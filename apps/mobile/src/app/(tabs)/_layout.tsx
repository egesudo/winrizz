import Feather from "@expo/vector-icons/Feather";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { t } from "@/i18n";
import { colors, fonts } from "@/theme";

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, height: 68 + insets.bottom, paddingTop: 4, paddingBottom: insets.bottom + 4 },
        tabBarItemStyle: { paddingVertical: 0 },
        tabBarLabelStyle: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t.tabs.reply, tabBarIcon: ({ color }) => <Feather name="message-circle" color={color as string} size={22} /> }} />
      <Tabs.Screen name="first-move" options={{ title: t.tabs.firstMove, tabBarIcon: ({ color }) => <Feather name="zap" color={color as string} size={22} /> }} />
      <Tabs.Screen name="profile" options={{ title: t.tabs.profile, tabBarIcon: ({ color }) => <Feather name="user" color={color as string} size={22} /> }} />
    </Tabs>
  );
}
