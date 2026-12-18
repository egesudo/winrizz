import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AnimatedIcon } from "@/components/animated-icon";
import { Button, Notice, Screen } from "@/components/ui";
import { t } from "@/i18n";
import { useApp } from "@/state/app";
import { colors, fonts, radius, space, type } from "@/theme";

function Check({ checked, label, onToggle }: { checked: boolean; label: string; onToggle: () => void }) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={({ pressed }) => [styles.check, pressed && { opacity: 0.8 }]}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? <AnimatedIcon name="check" motion="popIn" playOnMount size={16} strokeWidth={3} color={colors.onPrimary} /> : null}
      </View>
      <Text style={[type.body, { flex: 1 }]}>{label}</Text>
    </Pressable>
  );
}

export default function Onboarding() {
  const { updateSetting } = useApp();
  const [age, setAge] = useState(false);
  const [consent, setConsent] = useState(false);

  const start = async () => {
    await updateSetting("ageConfirmed", true);
    await updateSetting("consentAccepted", true);
  };

  return (
    <Screen footer={<Button label={t.onboarding.start} onPress={start} disabled={!age || !consent} icon="arrow-right" />}>
      <View style={styles.hero}>
        <View style={styles.brand}>
          <Image source={require("../../assets/images/logo.png")} style={styles.mark} accessibilityIgnoresInvertColors />
          <Text style={styles.logo} accessibilityRole="header">WinRizz</Text>
        </View>
        <Text style={styles.tagline}>{t.tagline}</Text>
      </View>
      <Text style={type.title}>{t.onboarding.title}</Text>
      <Check checked={age} onToggle={() => setAge(!age)} label={t.onboarding.age} />
      <Check checked={consent} onToggle={() => setConsent(!consent)} label={t.onboarding.consent} />
      <Notice icon="info" text={t.onboarding.note} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { paddingVertical: space.xxl, gap: space.sm, alignItems: "flex-start" },
  brand: { flexDirection: "row", alignItems: "center", gap: space.md },
  mark: { width: 64, height: 64 },
  logo: { fontFamily: fonts.headingBold, fontSize: 48, color: colors.primaryText, letterSpacing: -1 },
  tagline: { fontFamily: fonts.heading, fontSize: 20, color: colors.accent },
  check: { flexDirection: "row", gap: space.md, alignItems: "flex-start", backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: space.lg, minHeight: 56 },
  box: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: colors.primaryText, alignItems: "center", justifyContent: "center", marginTop: 1 },
  boxChecked: { backgroundColor: colors.primary },
});
