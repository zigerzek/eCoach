import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Check, Crown, Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ProPaywallModal } from '../components/ProPaywallModal';
import { Badge, Button, Card, Chip } from '../components/ui';
import { DAYS_PER_WEEK } from '../data/programs';
import type { RootStackParamList } from '../navigation/types';
import { useProfileStore } from '../store/profileStore';
import { useActiveProgram, useProgramCatalog, type CatalogEntry } from '../store/usePrograms';
import { useWorkoutStore } from '../store/workoutStore';
import { colors, radius, spacing } from '../theme/theme';
import type { Goal } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
const GOALS: Goal[] = ['lose_weight', 'maintain', 'gain_muscle'];

export function ProgramsScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const profile = useProfileStore((s) => s.profile);
  const saveProfile = useProfileStore((s) => s.saveProfile);
  const daysPerWeek = useWorkoutStore((s) => s.training.daysPerWeek);
  const setDaysPerWeek = useWorkoutStore((s) => s.setDaysPerWeek);
  const setActiveProgram = useWorkoutStore((s) => s.setActiveProgram);
  const catalog = useProgramCatalog();
  const active = useActiveProgram();
  const [paywall, setPaywall] = useState(false);

  if (!profile) return null;
  const ready = catalog.filter((e) => e.plan);
  const mine = catalog.filter((e) => !e.plan);

  const choose = (entry: CatalogEntry) => {
    if (entry.locked) {
      setPaywall(true);
      return;
    }
    void setActiveProgram(entry.program.id);
    navigation.navigate('Tabs', { screen: 'Home' });
  };

  const renderCard = (entry: CatalogEntry) => {
    const isActive = active?.program.id === entry.program.id;
    const days = entry.program.days;
    const range = entry.days ? `${entry.days[0]}–${entry.days[entry.days.length - 1]}` : null;
    return (
      <Card key={entry.program.id} style={[styles.card, isActive && styles.cardActive]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{entry.program.name}</Text>
          {isActive ? <Badge label={t('programs.active')} tone="success" />
            : entry.locked ? (
              <View style={styles.proTag}>
                <Crown size={12} color={colors.warning} />
                <Text style={styles.proTagText}>PRO</Text>
              </View>
            ) : entry.plan && !entry.plan.pro ? <Badge label={t('programs.free')} /> : null}
        </View>
        {entry.description ? <Text style={styles.description}>{entry.description}</Text> : null}

        <Text style={styles.meta}>
          {t('programs.daysPerWeek', { n: days.length })}
          {range && entry.fittedDays !== daysPerWeek ? ` · ${t('programs.range', { range })}` : ''}
        </Text>
        <View style={styles.dayList}>
          {days.map((d, i) => (
            <Text key={d.id} style={[styles.dayLine, entry.locked && styles.dimmed]} numberOfLines={1}>
              <Text style={styles.dayNum}>{t('dashboard.dayN', { n: i + 1 })}</Text> · {d.title || t('builder.myDay', { n: i + 1 })}
            </Text>
          ))}
        </View>

        {isActive ? (
          <View style={styles.activeRow}>
            <Check size={16} color={colors.success} />
            <Text style={styles.activeText}>{t('programs.isActive')}</Text>
          </View>
        ) : (
          <Button
            title={entry.locked ? t('programs.unlock') : t('programs.makeActive')}
            variant={entry.locked ? 'primary' : 'secondary'}
            icon={entry.locked ? <Crown size={16} color={colors.white} /> : undefined}
            onPress={() => choose(entry)}
            style={styles.cardBtn}
          />
        )}
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('programs.title')}</Text>
        <Text style={styles.subtitle}>{t('programs.subtitle')}</Text>

        <Card style={styles.params}>
          <Text style={styles.label}>{t('programs.perWeek')}</Text>
          <View style={styles.countRow}>
            {DAYS_PER_WEEK.map((n) => (
              <Pressable
                key={n}
                onPress={() => void setDaysPerWeek(n)}
                style={[styles.countBtn, daysPerWeek === n && styles.countBtnOn]}
                accessibilityRole="radio"
                accessibilityState={{ checked: daysPerWeek === n }}
                accessibilityLabel={t('programs.daysPerWeek', { n })}
              >
                <Text style={[styles.countText, daysPerWeek === n && styles.countTextOn]}>{n}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.label, { marginTop: spacing.lg }]}>{t('programs.goal')}</Text>
          <View style={styles.goalRow}>
            {GOALS.map((g) => (
              <Chip
                key={g}
                label={t(`enums.goal.${g}`)}
                selected={profile.goal === g}
                onPress={() => { if (profile.goal !== g) void saveProfile({ ...profile, goal: g }); }}
              />
            ))}
          </View>
          <Text style={styles.hint}>{t('programs.goalHint')}</Text>
        </Card>

        <Text style={styles.section}>{t('programs.ready')}</Text>
        {ready.map(renderCard)}

        <View style={styles.sectionRow}>
          <Text style={[styles.section, { marginTop: 0 }]}>{t('programs.mine')}</Text>
          <Pressable style={styles.createBtn} onPress={() => navigation.navigate('WorkoutBuilder')} accessibilityRole="button">
            <Plus size={16} color={colors.accent} />
            <Text style={styles.createText}>{t('programs.create')}</Text>
          </Pressable>
        </View>
        {mine.length ? mine.map(renderCard) : <Text style={styles.empty}>{t('programs.emptyMine')}</Text>}
      </ScrollView>

      <ProPaywallModal visible={paywall} onClose={() => setPaywall(false)} subtitle={t('programs.paywall')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { fontSize: 26, fontWeight: '900', color: colors.text },
  subtitle: { color: colors.textSecondary, marginTop: spacing.xs, lineHeight: 20 },
  params: { marginTop: spacing.lg },
  label: { fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  countRow: { flexDirection: 'row', gap: spacing.sm },
  countBtn: { flex: 1, paddingVertical: 12, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, alignItems: 'center', backgroundColor: colors.background },
  countBtnOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  countText: { fontWeight: '800', fontSize: 16, color: colors.text },
  countTextOn: { color: colors.white },
  goalRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  hint: { color: colors.textSecondary, fontSize: 12, marginTop: spacing.sm },
  section: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.md },
  createBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.accentSoft, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill },
  createText: { color: colors.accent, fontWeight: '700' },
  card: { marginBottom: spacing.md, borderWidth: 2, borderColor: 'transparent' },
  cardActive: { borderColor: colors.success },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cardTitle: { flex: 1, fontSize: 18, fontWeight: '800', color: colors.text },
  proTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.hero, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill },
  proTagText: { color: colors.white, fontWeight: '800', fontSize: 11 },
  description: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: spacing.xs },
  meta: { color: colors.accent, fontWeight: '700', fontSize: 13, marginTop: spacing.sm },
  dayList: { marginTop: spacing.sm, gap: 4 },
  dayLine: { color: colors.text, fontSize: 13 },
  dayNum: { fontWeight: '700', color: colors.textSecondary },
  dimmed: { opacity: 0.6 },
  cardBtn: { marginTop: spacing.md },
  activeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.md },
  activeText: { color: colors.success, fontWeight: '700' },
  empty: { color: colors.textSecondary },
});
