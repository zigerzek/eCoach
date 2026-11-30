import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Crown } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { colors, radius, spacing } from '../theme/theme';

/** Заглушка рекламного банера для Free-версії (без сторонніх рекламних SDK і трекінгу). */
export function AdBanner({ onPress }: { onPress?: () => void }) {
  const { t } = useTranslation();
  const isPro = useSubscriptionStore((s) => s.isPro);
  if (isPro) return null;
  return (
    <Pressable style={styles.banner} onPress={onPress} accessibilityRole="button">
      <Text style={styles.label}>{t('ad.label')}</Text>
      <Crown size={18} color={colors.warning} />
      <Text style={styles.text} numberOfLines={2}>{t('ad.text')}</Text>
      <View style={styles.cta}><Text style={styles.ctaText}>{t('ad.cta')}</Text></View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: '#FFFBEB', borderColor: '#FDE68A', borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginVertical: spacing.sm },
  label: { fontSize: 10, fontWeight: '800', color: '#92400E', borderWidth: 1, borderColor: '#92400E', borderRadius: 4, paddingHorizontal: 4 },
  text: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '600' },
  cta: { backgroundColor: colors.hero, borderRadius: radius.sm, paddingHorizontal: 10, paddingVertical: 6 },
  ctaText: { color: colors.white, fontSize: 12, fontWeight: '700' },
});
