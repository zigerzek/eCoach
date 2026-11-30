import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Check, Crown } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { colors, radius, spacing } from '../theme/theme';
import { Button } from './ui';

export function ProPaywallModal({ visible, onClose, subtitle }: { visible: boolean; onClose: () => void; subtitle?: string }) {
  const { t } = useTranslation();
  const setPro = useSubscriptionStore((s) => s.setPro);
  const features = [t('paywall.f6'), t('paywall.f5'), t('paywall.f1'), t('paywall.f2'), t('paywall.f3'), t('paywall.f4')];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.iconWrap}><Crown size={32} color={colors.warning} /></View>
          <Text style={styles.title}>{t('paywall.title')}</Text>
          <Text style={styles.subtitle}>{subtitle ?? t('paywall.subtitle')}</Text>
          {features.map((f) => (
            <View key={f} style={styles.row}>
              <Check size={18} color={colors.success} />
              <Text style={styles.feature}>{f}</Text>
            </View>
          ))}
          <Button
            title={t('paywall.activate')}
            onPress={async () => {
              await setPro(true);
              onClose();
            }}
            style={{ marginTop: spacing.lg }}
          />
          <Button title={t('paywall.later')} variant="ghost" onPress={onClose} style={{ marginTop: spacing.xs }} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.hero, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, paddingBottom: spacing.xxl },
  iconWrap: { alignSelf: 'center', backgroundColor: 'rgba(245,158,11,0.15)', borderRadius: 40, padding: spacing.md, marginBottom: spacing.md },
  title: { color: colors.white, fontSize: 24, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: colors.heroMuted, fontSize: 15, textAlign: 'center', marginTop: spacing.xs, marginBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  feature: { color: colors.white, fontSize: 15 },
});
