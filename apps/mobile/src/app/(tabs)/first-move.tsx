import { router } from "expo-router";
import { useState } from "react";
import { LIMITS } from "@winrizz/shared";
import { Button, Screen, TextArea, Title } from "@/components/ui";
import { UsageBadge } from "@/components/usage-badge";
import { t, uiLanguage } from "@/i18n";
import { useApp } from "@/state/app";

export default function FirstMoveScreen() {
  const { run, settings } = useApp();
  const [context, setContext] = useState("");

  const submit = () => {
    run({ mode: "first_move", conversation: "", context: context.trim(), uiLanguage, replyLanguage: "auto", profile: settings?.profile });
    router.push("/result");
  };

  return (
    <Screen footer={<Button label={t.firstMove.generate} icon="zap" onPress={submit} disabled={!context.trim()} />}>
      <Title title={t.firstMove.title} subtitle={t.firstMove.subtitle} right={<UsageBadge />} />
      <TextArea
        label={t.firstMove.inputLabel}
        value={context}
        onChangeText={setContext}
        placeholder={t.firstMove.inputPlaceholder}
        maxLength={LIMITS.contextMaxChars}
        style={{ minHeight: 160 }}
      />
    </Screen>
  );
}
