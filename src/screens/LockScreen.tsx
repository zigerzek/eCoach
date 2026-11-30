import React, { useCallback, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Lock } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { BrandLogo } from '../components/BrandLogo';
import { Button } from '../components/ui';
import { authenticate } from '../security/biometric';
import { useSettingsStore } from '../store/settingsStore';
import { colors, spacing } from '../theme/theme';

/** Екран блокування: дані профілю не рендеряться, доки особу не підтверджено. */
export function LockScreen() {
  const { t } = useTranslation();
  const language = useSettingsStore((s) => s.language);
  const unlock = useSettingsStore((s) => s.unlock);

  const tryUnlock = useCallback(async () => {
    if (await authenticate(t('lock.prompt'), t('common.cancel'))) unlock();
  }, [t, unlock]);

  useEffect(() => {
    void tryUnlock();
  }, [tryUnlock]);

  return (
    <View style={styles.container}>
      <BrandLogo size={88} language={language} bordered={false} />
      <View style={styles.lock}><Lock size={22} color={colors.white} /></View>
      <Text style={styles.title}>{t('lock.title')}</Text>
      <Text style={styles.subtitle}>{t('lock.subtitle')}</Text>
      <Button title={t('lock.unlock')} onPress={tryUnlock} style={{ alignSelf: 'stretch', marginTop: spacing.xl }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.hero, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  lock: { marginTop: spacing.lg, backgroundColor: colors.accent, borderRadius: 24, padding: 12 },
  title: { color: colors.white, fontSize: 22, fontWeight: '900', marginTop: spacing.lg },
  subtitle: { color: colors.heroMuted, textAlign: 'center', marginTop: spacing.sm },
});
