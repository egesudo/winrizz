import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { LIMITS } from "@winrizz/shared";
import { Button, Notice, Screen, TextArea, Title } from "@/components/ui";
import { UsageBadge } from "@/components/usage-badge";
import { t, uiLanguage } from "@/i18n";
import { useApp } from "@/state/app";
import { space } from "@/theme";

export default function ReplyScreen() {
  const { run, settings } = useApp();
  const [conversation, setConversation] = useState("");
  const [context, setContext] = useState("");
  const ready = conversation.trim().length > 0;

  const paste = async () => {
    const text = await Clipboard.getStringAsync();
    if (text) setConversation(text.slice(0, LIMITS.conversationMaxChars));
  };

  const submit = () => {
    run({ mode: "reply", conversation, context: context.trim() || undefined, uiLanguage, replyLanguage: "auto", profile: settings?.profile });
    router.push("/result");
  };

  return (
    <Screen footer={<Button label={t.home.analyze} icon="zap" onPress={submit} disabled={!ready} />}>
      <Title title={t.home.title} subtitle={t.home.subtitle} right={<UsageBadge />} />
      <TextArea
        label={t.home.inputLabel}
        value={conversation}
        onChangeText={setConversation}
        placeholder={t.home.inputPlaceholder}
        maxLength={LIMITS.conversationMaxChars}
        style={{ minHeight: 200 }}
      />
      <View style={{ flexDirection: "row", gap: space.sm }}>
        <View style={{ flex: 1 }}><Button variant="secondary" label={t.home.paste} icon="clipboard" onPress={paste} /></View>
        {conversation ? <View style={{ flex: 1 }}><Button variant="secondary" label={t.home.clear} icon="x" onPress={() => setConversation("")} /></View> : null}
      </View>
      <Notice icon="info" text={t.home.hint} />
      <TextArea
        label={t.home.contextLabel}
        value={context}
        onChangeText={setContext}
        placeholder={t.home.contextPlaceholder}
        maxLength={LIMITS.contextMaxChars}
        style={{ minHeight: 80 }}
      />
    </Screen>
  );
}
