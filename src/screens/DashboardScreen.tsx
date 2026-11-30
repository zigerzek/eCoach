import React, { useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Crown, Droplet, Minus, Pencil, Play, Plus, RefreshCw } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AdBanner } from '../components/AdBanner';
import { BrandLogo } from '../components/BrandLogo';
import { ExerciseHelpModal } from '../components/ExerciseHelpModal';
import { ProPaywallModal } from '../components/ProPaywallModal';
import { Badge, Button, Card, Chip } from '../components/ui';
import { getExercise } from '../data/exercises';
import type { RootStackParamList } from '../navigation/types';
import { useProfileStore } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { usePrograms } from '../store/usePrograms';
import { WATER_STEP_ML, useWorkoutStore } from '../store/workoutStore';
import { colors, radius, spacing } from '../theme/theme';
import { calculateMacros } from '../utils/nutrition';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function DashboardScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const profile = useProfileStore((s) => s.profile);
  const lang = useSettingsStore((s) => s.language);
  const water = useWorkoutStore((s) => s.water);
  const changeWater = useWorkoutStore((s) => s.changeWater);
  const deleteProgram = useWorkoutStore((s) => s.deleteProgram);
  const programs = usePrograms();

  const [programId, setProgramId] = useState('ai_plan');
  const [dayIndex, setDayIndex] = useState(0);
  const [helpId, setHelpId] = useState<string | null>(null);
  const [paywall, setPaywall] = useState(false);

  const program = programs.find((p) => p.id === programId) ?? programs[0];
  useEffect(() => {
    if (program && dayIndex >= program.days.length) setDayIndex(0);
  }, [program, dayIndex]);

  if (!profile || !program) return null;
  const macros = calculateMacros(profile);
  const day = program.days[Math.min(dayIndex, program.days.length - 1)];
  const waterPct = Math.min(1, water.ml / macros.waterMl);

  const confirmDelete = (id: string, name: string) => {
    const doDelete = () => {
      void deleteProgram(id);
      setProgramId('ai_plan');
    };
    const message = t('dashboard.deleteProgram', { name });
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      if (globalThis.confirm?.(message)) doDelete();
      return;
    }
    Alert.alert(message, undefined, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: doDelete },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <BrandLogo size={44} language={lang} />
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{t('dashboard.greeting', { name: profile.name })}</Text>
            <Text style={styles.sub}>{t(`enums.goal.${profile.goal}`)} · {t(`enums.level.${profile.level}`)}</Text>
          </View>
          <ProBadge />
        </View>

        {/* КБЖВ + вода */}
        <Card dark style={styles.hero}>
          <Text style={styles.heroLabel}>{t('dashboard.today')}</Text>
          <Text style={styles.kcal}>{macros.calories} <Text style={styles.kcalUnit}>{t('common.kcal')}</Text></Text>
          <View style={styles.macroRow}>
            {([['protein', macros.protein, colors.accent], ['fat', macros.fat, colors.warning], ['carbs', macros.carbs, colors.success]] as const).map(([k, v, c]) => (
              <View key={k} style={styles.macro}>
                <View style={[styles.dot, { backgroundColor: c }]} />
                <Text style={styles.macroValue}>{v} {t('common.g')}</Text>
                <Text style={styles.macroLabel}>{t(`nutrition.${k}`)}</Text>
              </View>
            ))}
          </View>

          <View style={styles.waterBox}>
            <View style={styles.waterHeader}>
              <Droplet size={18} color="#60A5FA" />
              <Text style={styles.waterTitle}>{t('nutrition.water')}</Text>
              <Text style={styles.waterValue}>{t('dashboard.waterOf', { current: water.ml, goal: macros.waterMl })}</Text>
            </View>
            <View style={styles.waterTrack}>
              <View style={[styles.waterFill, { width: `${waterPct * 100}%` }]} />
            </View>
            <View style={styles.waterButtons}>
              <Pressable style={styles.waterBtn} onPress={() => changeWater(-WATER_STEP_ML)} accessibilityRole="button" accessibilityLabel="-250 ml">
                <Minus size={16} color={colors.white} /><Text style={styles.waterBtnText}>250 {t('common.ml')}</Text>
              </Pressable>
              <Pressable style={[styles.waterBtn, styles.waterBtnPlus]} onPress={() => changeWater(WATER_STEP_ML)} accessibilityRole="button" accessibilityLabel="+250 ml">
                <Plus size={16} color={colors.white} /><Text style={styles.waterBtnText}>250 {t('common.ml')}</Text>
              </Pressable>
            </View>
          </View>
        </Card>

        <AdBanner onPress={() => setPaywall(true)} />

        {/* Програми */}
        <View style={styles.sectionHeader}>
          <Text style={styles.section}>{t('dashboard.plan')}</Text>
          <Pressable style={styles.builderBtn} onPress={() => navigation.navigate('WorkoutBuilder')} accessibilityRole="button">
            <Pencil size={16} color={colors.accent} />
            <Text style={styles.builderText}>{t('dashboard.builder')}</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {programs.map((p) => (
            <Chip
              key={p.id}
              label={p.name}
              selected={p.id === program.id}
              onPress={() => { setProgramId(p.id); setDayIndex(0); }}
              onLongPress={p.isCustom ? () => confirmDelete(p.id, p.name) : undefined}
            />
          ))}
        </ScrollView>

        {program.days.length > 1 ? (
          <View style={styles.dayRow}>
            {program.days.map((d, i) => (
              <Pressable key={d.id} onPress={() => setDayIndex(i)} style={[styles.dayBtn, i === dayIndex && styles.dayBtnActive]} accessibilityRole="tab" accessibilityState={{ selected: i === dayIndex }}>
                <Text style={[styles.dayText, i === dayIndex && styles.dayTextActive]}>{t('dashboard.dayN', { n: i + 1 })}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <Text style={styles.dayTitle}>{day.title}</Text>

        {day.exercises.map((pe) => {
          const ex = getExercise(pe.exerciseId);
          if (!ex) return null;
          const from = pe.substitutedFrom ? getExercise(pe.substitutedFrom) : undefined;
          return (
            <Card key={pe.exerciseId} style={styles.exCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.exName}>{ex.name[lang]}</Text>
                <Text style={styles.exMeta}>
                  {t('dashboard.setsReps', { sets: pe.sets, reps: pe.reps })} · {t('dashboard.rest', { sec: pe.restSec })}
                </Text>
                <View style={styles.tags}>
                  {ex.muscles.slice(0, 2).map((m) => <Badge key={m} label={t(`enums.muscles.${m}`)} />)}
                </View>
                {from ? (
                  <View style={styles.subst}>
                    <RefreshCw size={12} color="#B45309" />
                    <Text style={styles.substText}>
                      {t('dashboard.substituted', {
                        name: from.name[lang],
                        reason: pe.substitutionReason === 'level' ? t('dashboard.substitutedLevel') : t(`enums.health.${pe.substitutionReason}`),
                      })}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Pressable
                style={styles.help}
                onPress={() => setHelpId(pe.exerciseId)}
                accessibilityRole="button"
                accessibilityLabel={`${t('help.technique')}: ${ex.name[lang]}`}
                hitSlop={8}
              >
                <Text style={styles.helpText}>?</Text>
              </Pressable>
            </Card>
          );
        })}

        <Button
          title={t('dashboard.startWorkout')}
          icon={<Play size={18} color={colors.white} />}
          onPress={() => navigation.navigate('WorkoutPlayer', { programId: program.id, dayIndex })}
          style={{ marginTop: spacing.md }}
        />
      </ScrollView>

      <ExerciseHelpModal exerciseId={helpId} onClose={() => setHelpId(null)} />
      <ProPaywallModal visible={paywall} onClose={() => setPaywall(false)} subtitle={t('ad.text')} />
    </SafeAreaView>
  );
}

function ProBadge() {
  const { t } = useTranslation();
  const isPro = useSubscriptionStore((s) => s.isPro);
  if (!isPro) return null;
  return (
    <View style={styles.pro}>
      <Crown size={14} color={colors.warning} />
      <Text style={styles.proText}>{t('profile.pro')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  greeting: { fontSize: 22, fontWeight: '800', color: colors.text },
  sub: { color: colors.textSecondary, marginTop: 2 },
  pro: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.hero, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill },
  proText: { color: colors.white, fontWeight: '800', fontSize: 12 },
  hero: { padding: spacing.xl },
  heroLabel: { color: colors.heroMuted, fontWeight: '600' },
  kcal: { color: colors.white, fontSize: 38, fontWeight: '900', marginTop: 4 },
  kcalUnit: { fontSize: 16, color: colors.heroMuted, fontWeight: '600' },
  macroRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg },
  macro: { alignItems: 'flex-start', flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, marginBottom: 6 },
  macroValue: { color: colors.white, fontWeight: '800', fontSize: 17 },
  macroLabel: { color: colors.heroMuted, fontSize: 12, marginTop: 2 },
  waterBox: { marginTop: spacing.xl, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: radius.md, padding: spacing.md },
  waterHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  waterTitle: { color: colors.white, fontWeight: '700', flex: 1 },
  waterValue: { color: colors.heroMuted, fontSize: 13 },
  waterTrack: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.12)', marginTop: spacing.md, overflow: 'hidden' },
  waterFill: { height: 8, backgroundColor: colors.accent, borderRadius: 4 },
  waterButtons: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  waterBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.1)' },
  waterBtnPlus: { backgroundColor: colors.accent },
  waterBtnText: { color: colors.white, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg },
  section: { fontSize: 20, fontWeight: '800', color: colors.text },
  builderBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.accentSoft, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill },
  builderText: { color: colors.accent, fontWeight: '700' },
  chips: { gap: spacing.sm, paddingVertical: spacing.md },
  dayRow: { flexDirection: 'row', backgroundColor: colors.border, borderRadius: radius.md, padding: 3 },
  dayBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.sm },
  dayBtnActive: { backgroundColor: colors.card },
  dayText: { color: colors.textSecondary, fontWeight: '700' },
  dayTextActive: { color: colors.accent },
  dayTitle: { fontSize: 15, fontWeight: '700', color: colors.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm },
  exCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm, padding: spacing.md },
  exName: { fontSize: 16, fontWeight: '700', color: colors.text },
  exMeta: { color: colors.textSecondary, marginTop: 2, fontSize: 13 },
  tags: { flexDirection: 'row', gap: 6, marginTop: spacing.sm },
  subst: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.sm },
  substText: { color: '#B45309', fontSize: 12, flex: 1 },
  help: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  helpText: { color: colors.white, fontSize: 18, fontWeight: '900' },
});
