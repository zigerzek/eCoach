import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, FlatList, Keyboard, KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bot, Crown, Send } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AdBanner } from '../components/AdBanner';
import { ProPaywallModal } from '../components/ProPaywallModal';
import { chatInputSchema, detectPromptInjection, firstErrorCode, MAX_CHAT_LENGTH } from '../security/validation';
import { askCoach } from '../services/aiCoachService';
import { useProfileStore } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { FREE_AI_REQUESTS, useSubscriptionStore } from '../store/subscriptionStore';
import { colors, radius, spacing } from '../theme/theme';
import type { ChatMessage } from '../types';
import { makeId } from '../utils/date';

export function CoachScreen() {
  const { t } = useTranslation();
  const profile = useProfileStore((s) => s.profile);
  const language = useSettingsStore((s) => s.language);
  const { isPro, aiRequestsUsed, canUseAi, registerAiRequest } = useSubscriptionStore();

  // Історія чату лише в пам'яті: медичні подробиці не зберігаються на диску.
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [paywall, setPaywall] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);

  const scrollToEnd = () => listRef.current?.scrollToEnd({ animated: true });

  useEffect(() => {
    // Коли клавіатура відкривається — ховаємо банер і прокручуємо до останнього повідомлення
    const show = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardOpen(true);
      setTimeout(scrollToEnd, 50);
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const left = Math.max(0, FREE_AI_REQUESTS - aiRequestsUsed);

  const send = async () => {
    if (!profile || loading) return;
    const parsed = chatInputSchema.safeParse(input);
    if (!parsed.success) {
      setError(t(`errors.${firstErrorCode(parsed.error)}`));
      return;
    }
    if (detectPromptInjection(parsed.data)) {
      setError(t('errors.chat_injection'));
      return;
    }
    if (!canUseAi()) {
      setPaywall(true);
      return;
    }
    setError(null);
    const userMsg: ChatMessage = { id: makeId('m'), role: 'user', text: parsed.data, createdAt: new Date().toISOString() };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput('');
    setLoading(true);
    try {
      const reply = await askCoach(parsed.data, messages, {
        level: profile.level, goal: profile.goal, healthIssues: profile.healthIssues, language,
      });
      await registerAiRequest();
      const text = reply.source === 'offline' ? `${reply.text}\n\n— ${t('coach.offline')}` : reply.text;
      setMessages([...history, { id: makeId('m'), role: 'assistant', text, createdAt: new Date().toISOString() }]);
    } catch {
      setError(t('coach.error'));
    } finally {
      setLoading(false);
      setTimeout(scrollToEnd, 50);
    }
  };

  const data: ChatMessage[] = [
    { id: 'intro', role: 'assistant', text: t('coach.intro'), createdAt: '' },
    ...messages,
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.avatar}><Bot size={22} color={colors.white} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{t('coach.title')}</Text>
          <Text style={styles.quota}>
            {isPro ? t('coach.pro') : t('coach.free', { left, total: FREE_AI_REQUESTS })}
          </Text>
        </View>
        {isPro ? <Crown size={20} color={colors.warning} /> : null}
      </View>
      {!keyboardOpen ? (
        <View style={{ paddingHorizontal: spacing.lg }}>
          <AdBanner onPress={() => setPaywall(true)} />
        </View>
      ) : null}

      {/* Android у SDK 58 працює edge-to-edge: вікно не стискається під клавіатуру,
          тому behavior="padding" потрібен на обох платформах */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <FlatList
          ref={listRef}
          data={data}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          onContentSizeChange={scrollToEnd}
          renderItem={({ item }) => (
            <View style={[styles.bubble, item.role === 'user' ? styles.user : styles.bot]}>
              {/* Текст рендериться як звичайний Text — жодного HTML/Markdown-інтерпретатора */}
              <Text style={[styles.msg, item.role === 'user' && styles.msgUser]}>{item.text}</Text>
            </View>
          )}
          ListFooterComponent={loading ? (
            <View style={[styles.bubble, styles.bot, styles.thinking]}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.msg}>{t('coach.thinking')}</Text>
            </View>
          ) : undefined}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <View style={styles.inputRow}>
          <View style={{ flex: 1 }}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={(v) => { setInput(v.slice(0, MAX_CHAT_LENGTH)); setError(null); }}
              placeholder={t('coach.placeholder')}
              placeholderTextColor={colors.textSecondary}
              multiline
              maxLength={MAX_CHAT_LENGTH}
              accessibilityLabel={t('coach.placeholder')}
            />
            <Text style={styles.counter}>{input.length}/{MAX_CHAT_LENGTH}</Text>
          </View>
          <Pressable
            style={[styles.send, (!input.trim() || loading) && { opacity: 0.5 }]}
            onPress={send}
            disabled={!input.trim() || loading}
            accessibilityRole="button"
            accessibilityLabel="Send"
          >
            <Send size={20} color={colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
      <ProPaywallModal visible={paywall} onClose={() => setPaywall(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '900', color: colors.text },
  quota: { color: colors.textSecondary, marginTop: 2 },
  list: { padding: spacing.lg, gap: spacing.sm },
  bubble: { maxWidth: '85%', borderRadius: radius.lg, padding: spacing.md },
  bot: { alignSelf: 'flex-start', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderTopLeftRadius: 4 },
  user: { alignSelf: 'flex-end', backgroundColor: colors.accent, borderTopRightRadius: 4 },
  thinking: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  msg: { color: colors.text, fontSize: 15, lineHeight: 21 },
  msgUser: { color: colors.white },
  error: { color: colors.danger, paddingHorizontal: spacing.lg, marginBottom: spacing.xs },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.card },
  input: { minHeight: 44, maxHeight: 120, backgroundColor: colors.background, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: 15, color: colors.text },
  counter: { fontSize: 11, color: colors.textSecondary, textAlign: 'right', marginTop: 2 },
  send: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
});
