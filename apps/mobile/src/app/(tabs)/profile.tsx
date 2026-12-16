import { REPLY_STYLES, type ProfilePrefs } from "@winrizz/shared";
import { Notice, Screen, SectionLabel, Segmented, Title } from "@/components/ui";
import { STYLE_NAMES, t } from "@/i18n";
import { useApp } from "@/state/app";

export default function ProfileScreen() {
  const { settings, updateSetting } = useApp();
  const profile = settings?.profile ?? {};
  const set = <K extends keyof ProfilePrefs>(key: K, value: ProfilePrefs[K] | null) =>
    updateSetting("profile", { ...profile, [key]: value ?? undefined });
  const none = { value: null, label: t.profile.none };

  return (
    <Screen>
      <Title title={t.profile.title} subtitle={t.profile.subtitle} />
      <Segmented
        label={t.profile.style}
        value={profile.preferredStyle ?? null}
        onChange={(v) => set("preferredStyle", v)}
        options={[none, ...REPLY_STYLES.map((s) => ({ value: s, label: STYLE_NAMES[s] }))]}
      />
      <Segmented
        label={t.profile.humor}
        value={profile.humor ?? null}
        onChange={(v) => set("humor", v)}
        options={[none, ...(["low", "medium", "high"] as const).map((v) => ({ value: v, label: t.profile.humorOpts[v] }))]}
      />
      <Segmented
        label={t.profile.flirting}
        value={profile.flirting ?? null}
        onChange={(v) => set("flirting", v)}
        options={[none, ...(["subtle", "balanced", "direct"] as const).map((v) => ({ value: v, label: t.profile.flirtingOpts[v] }))]}
      />
      <Segmented
        label={t.profile.length}
        value={profile.messageLength ?? null}
        onChange={(v) => set("messageLength", v)}
        options={[none, ...(["short", "medium"] as const).map((v) => ({ value: v, label: t.profile.lengthOpts[v] }))]}
      />
      <SectionLabel>{t.profile.privacyTitle}</SectionLabel>
      <Notice icon="lock" text={t.profile.privacy} />
    </Screen>
  );
}
