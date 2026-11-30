import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight, Crown, Globe, RotateCcw, ShieldCheck, Trash } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { BrandLogo } from '../components/BrandLogo';
import { ProfileFieldModal, type ProfileField } from '../components/ProfileFieldModal';
import { Badge, Button, Card, Chip } from '../components/ui';
import type { RootStackParamList } from '../navigation/types';
import { authenticate, getBiometricAvailability } from '../security/biometric';
import { wipeCache } from '../security/safeAsyncStorage';
import { wipeSecureStorage } from '../security/secureStorage';
import { useProfileStore } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useWorkoutStore } from '../store/workoutStore';
import { colors, spacing } from '../theme/theme';
import type { Language } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function ProfileScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const profile = useProfileStore((s) => s.profile);
  const clearProfile = useProfileStore((s) => s.clear);
  const clearWorkouts = useWorkoutStore((s) => s.clear);
  const { language, setLanguage, biometricEnabled, setBiometric } = useSettingsStore();
  const { isPro, aiRequestsUsed, setPro, load: reloadSubscription } = useSubscriptionStore();
  const [bioError, setBioError] = useState<string | null>(null);
  const [editField, setEditField] = useState<ProfileField | null>(null);

  if (!profile) return null;

  const toggleBiometric = async (value: boolean) => {
    setBioError(null);
    const availability = await getBiometricAvailability();
    if (availability !== 'available') {
      setBioError(t('profile.biometricUnavailable'));
      return;
    }
    // І вмикання, і вимикання вимагають підтвердження особи
    const ok = await authenticate(t('lock.prompt'), t('common.cancel'));
    if (ok) await setBiometric(value);
  };

  const wipe = () => {
    const doWipe = async () => {
      await Promise.all([wipeSecureStorage(), wipeCache()]);
      clearWorkouts();
      await reloadSubscription();
      clearProfile();
    };
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(t('profile.wipeConfirm'))) void doWipe();
      return;
    }
    Alert.alert(t('profile.wipe'), t('profile.wipeConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => void doWipe() },
    ]);
  };

  const rows: [ProfileField, string, string][] = [
    ['name', t('profile.name'), profile.name],
    ['sex', t('profile.sex'), t(`enums.sex.${profile.sex}`)],
    ['age', t('profile.age'), `${profile.age} ${t('common.years')}`],
    ['heightCm', t('profile.height'), `${profile.heightCm} ${t('common.cm')}`],
    ['weightKg', t('profile.weight'), `${profile.weightKg} ${t('common.kg')}`],
    ['activity', t('profile.activity'), t(`enums.activity.${profile.activity}`)],
    ['level', t('profile.level'), t(`enums.level.${profile.level}`)],
    ['goal', t('profile.goal'), t(`enums.goal.${profile.goal}`)],
    ['healthIssues', t('profile.health'),
      profile.healthIssues.length ? profile.healthIssues.map((h) => t(`enums.health.${h}`)).join(', ') : t('onboarding.noIssues')],
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <BrandLogo size={56} language={language} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{profile.name}</Text>
            <Text style={styles.sub}>{t(`enums.sex.${profile.sex}`)}</Text>
          </View>
          <Badge label={isPro ? t('profile.pro') : t('profile.free')} tone={isPro ? 'warning' : 'accent'} />
        </View>

        <Text style={styles.section}>{t('profile.data')}</Text>
        <Text style={styles.tapHint}>{t('profile.tapToEdit')}</Text>
        <Card style={{ paddingVertical: spacing.xs }}>
          {rows.map(([field, k, v], i) => (
            <Pressable
              key={field}
              onPress={() => setEditField(field)}
              style={({ pressed }) => [styles.row, i === rows.length - 1 && { borderBottomWidth: 0 }, pressed && styles.rowPressed]}
              accessibilityRole="button"
              accessibilityLabel={`${k}: ${v}`}
            >
              <Text style={styles.rowKey}>{k}</Text>
              <Text style={styles.rowVal} numberOfLines={2}>{v}</Text>
              <ChevronRight size={18} color={colors.textSecondary} />
            </Pressable>
          ))}
        </Card>
        <Button title={t('profile.editAll')} variant="ghost" icon={<RotateCcw size={16} color={colors.accent} />} onPress={() => navigation.navigate('EditProfile')} style={{ marginTop: spacing.xs }} />

        <Text style={styles.section}>{t('profile.language')}</Text>
        <Card style={styles.langRow}>
          <Globe size={20} color={colors.accent} />
          {(['uk', 'en'] as Language[]).map((l) => (
            <Chip key={l} label={l === 'uk' ? 'UA' : 'EN'} selected={language === l} onPress={() => setLanguage(l)} />
          ))}
        </Card>

        <Text style={styles.section}>{t('profile.security')}</Text>
        <Card>
          <View style={styles.switchRow}>
            <ShieldCheck size={22} color={colors.success} />
            <View style={{ flex: 1 }}>
              <Text style={styles.switchTitle}>{t('profile.biometric')}</Text>
              <Text style={styles.switchHint}>{t('profile.biometricHint')}</Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={toggleBiometric}
              trackColor={{ true: colors.accent, false: colors.border }}
              accessibilityLabel={t('profile.biometric')}
            />
          </View>
          {bioError ? <Text style={styles.error}>{bioError}</Text> : null}
        </Card>

        <Text style={styles.section}>{t('profile.subscription')}</Text>
        <Card dark>
          <View style={styles.proRow}>
            <Crown size={22} color={colors.warning} />
            <Text style={styles.proTitle}>{t('brand.pro')}</Text>
            <Text style={styles.proStatus}>{isPro ? t('profile.pro') : t('profile.free')}</Text>
          </View>
          <Text style={styles.proHint}>{t('profile.aiUsed', { count: aiRequestsUsed })}</Text>
          <Button
            title={isPro ? t('profile.demoReset') : t('profile.demoActivate')}
            onPress={() => setPro(!isPro)}
            style={{ marginTop: spacing.md }}
          />
        </Card>

        <Button title={t('profile.wipe')} variant="danger" icon={<Trash size={16} color={colors.danger} />} onPress={wipe} style={{ marginTop: spacing.xl }} />
      </ScrollView>
      <ProfileFieldModal field={editField} onClose={() => setEditField(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { fontSize: 24, fontWeight: '900', color: colors.text },
  sub: { color: colors.textSecondary },
  section: { fontSize: 15, fontWeight: '800', color: colors.textSecondary, marginTop: spacing.xl, marginBottom: spacing.sm, textTransform: 'uppercase', letterSpacing: 0.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowPressed: { opacity: 0.6 },
  rowKey: { color: colors.textSecondary },
  rowVal: { flex: 1, color: colors.text, fontWeight: '700', textAlign: 'right' },
  tapHint: { color: colors.textSecondary, fontSize: 13, marginBottom: spacing.sm, marginTop: -4 },
  langRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  switchTitle: { fontWeight: '700', color: colors.text, fontSize: 15 },
  switchHint: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  error: { color: colors.danger, marginTop: spacing.sm },
  proRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  proTitle: { color: colors.white, fontWeight: '800', fontSize: 17, flex: 1 },
  proStatus: { color: colors.warning, fontWeight: '800' },
  proHint: { color: colors.heroMuted, marginTop: spacing.sm },
});
