import { Baloo2_700Bold, Baloo2_800ExtraBold } from "@expo-google-fonts/baloo-2";
import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, useFonts } from "@expo-google-fonts/nunito";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import { Intro } from "@/components/intro";
import { uiLanguage } from "@/i18n";
import { AppProvider, useApp } from "@/state/app";
import { colors } from "@/theme";

// Web: tell browsers and screen readers which language the page is in.
if (Platform.OS === "web" && typeof document !== "undefined") document.documentElement.lang = uiLanguage;

SplashScreen.preventAutoHideAsync();

function RootStack() {
  const { settings } = useApp();
  const [fontsLoaded] = useFonts({ Baloo2_700Bold, Baloo2_800ExtraBold, Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold });
  const ready = fontsLoaded && settings !== null;
  const [introOpen, setIntroOpen] = useState(true);
  const closeIntro = useCallback(() => setIntroOpen(false), []);
  // Decided once per app start: first-time users see the full intro before onboarding.
  const firstLaunch = useRef<boolean | null>(null);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;
  const onboarded = settings.ageConfirmed && settings.consentAccepted;
  if (firstLaunch.current === null) firstLaunch.current = !onboarded;

  return (
    <>
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="result" />
      </Stack.Protected>
      <Stack.Protected guard={!onboarded}>
        <Stack.Screen name="onboarding" />
      </Stack.Protected>
    </Stack>
    {introOpen ? <Intro firstLaunch={firstLaunch.current} onDone={closeIntro} /> : null}
    </>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="light" />
      <RootStack />
    </AppProvider>
  );
}
