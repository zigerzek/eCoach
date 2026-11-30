import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Calendar, type DateData } from 'react-native-calendars';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { Dumbbell, Scale, TrendingDown, TrendingUp } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ProAnalytics } from '../components/ProAnalytics';
import { Button, Card } from '../components/ui';
import type { RootStackParamList } from '../navigation/types';
import { firstErrorCode, LIMITS, weightInputSchema } from '../security/validation';
import { useProfileStore } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { useWorkoutStore } from '../store/workoutStore';
import { colors, radius, spacing } from '../theme/theme';
import type { WorkoutSession } from '../types';
import { parseIsoDate, toIsoDate, weekStart } from '../utils/date';

type Nav = NativeStackNavigationProp<RootStackParamList>;

interface DayCellProps {
  date?: DateData;
  state?: string;
  sessions: Map<string, WorkoutSession[]>;
  onOpen: (sessionId: string) => void;
}

/** Кастомна клітинка календаря: синя гантелька над днем виконаного тренування. */
function DayCell({ date, state, sessions, onOpen }: DayCellProps) {
  if (!date) return <View style={styles.cell} />;
  const daySessions = sessions.get(date.dateString);
  const has = !!daySessions?.length;
  const isToday = state === 'today';
  return (
    <Pressable
      style={styles.cell}
      disabled={!has}
      onPress={() => daySessions && onOpen(daySessions[daySessions.length - 1].id)}
      accessibilityRole={has ? 'button' : undefined}
      accessibilityLabel={has ? `${date.dateString}: ${daySessions!.length}` : undefined}
    >
      <View style={styles.iconSlot}>{has ? <Dumbbell size={14} color={colors.accent} /> : null}</View>
      <View style={[styles.dayNum, has && styles.dayNumDone, isToday && styles.dayNumToday]}>
        <Text style={[styles.dayText, state === 'disabled' && styles.dayTextDisabled, has && styles.dayTextDone]}>
          {date.day}
        </Text>
      </View>
    </Pressable>
  );
}

export function ProgressScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const lang = useSettingsStore((s) => s.language);
  const sessions = useWorkoutStore((s) => s.sessions);
  const weightLog = useProfileStore((s) => s.weightLog);
  const profileWeight = useProfileStore((s) => s.profile?.weightKg);
  const logWeight = useProfileStore((s) => s.logWeight);
  const [weight, setWeight] = useState('');
  const [weightError, setWeightError] = useState<string | undefined>();

  const byDate = useMemo(() => {
    const m = new Map<string, WorkoutSession[]>();
    sessions.forEach((s) => m.set(s.date, [...(m.get(s.date) ?? []), s]));
    return m;
  }, [sessions]);

  const stats = useMemo(() => {
    const today = toIsoDate();
    const month = today.slice(0, 7);
    const weeks = new Set(sessions.map((s) => weekStart(s.date)));
    let streak = 0;
    const cursor = parseIsoDate(weekStart(today));
    // Поточний тиждень може бути ще без тренувань — тоді рахуємо з минулого
    if (!weeks.has(toIsoDate(cursor))) cursor.setDate(cursor.getDate() - 7);
    while (weeks.has(toIsoDate(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 7);
    }
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
    const recent = sessions.filter((s) => parseIsoDate(s.date) >= fourWeeksAgo).length;
    return {
      total: sessions.length,
      month: sessions.filter((s) => s.date.startsWith(month)).length,
      streak,
      perWeek: (recent / 4).toFixed(1),
    };
  }, [sessions]);

  const submitWeight = async () => {
    const parsed = weightInputSchema.safeParse(weight);
    if (!parsed.success) {
      const code = firstErrorCode(parsed.error);
      setWeightError(code === 'number_range'
        ? t('errors.number_range', { min: LIMITS.weightKg.min, max: LIMITS.weightKg.max })
        : t(`errors.${code}`));
      return;
    }
    setWeightError(undefined);
    await logWeight(parsed.data);
    setWeight('');
  };

  const first = weightLog[0];
  const last = weightLog[weightLog.length - 1];
  const change = first && last ? +(last.weightKg - first.weightKg).toFixed(1) : 0;
  const current = last?.weightKg ?? profileWeight;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t('progress.title')}</Text>

        {/* Вага тіла — одразу під заголовком, щоб не губилася внизу */}
        <Card dark style={styles.weightCard}>
          <View style={styles.weightTop}>
            <View style={{ flex: 1 }}>
              <View style={styles.weightLabelRow}>
                <Scale size={16} color={colors.heroMuted} />
                <Text style={styles.weightLabel}>{t('progress.current')}</Text>
              </View>
              <Text style={styles.weightBig}>
                {current ?? '—'} <Text style={styles.weightUnit}>{t('common.kg')}</Text>
              </Text>
              {last ? <Text style={styles.weightDate}>{t('progress.updated', { date: formatDate(last.date) })}</Text> : null}
            </View>
            {weightLog.length >= 2 ? (
              <View style={[styles.changePill, { backgroundColor: change <= 0 ? 'rgba(16,185,129,0.18)' : 'rgba(245,158,11,0.18)' }]}>
                {change <= 0 ? <TrendingDown size={16} color={colors.success} /> : <TrendingUp size={16} color={colors.warning} />}
                <Text style={[styles.changeText, { color: change <= 0 ? colors.success : colors.warning }]}>
                  {change > 0 ? `+${change}` : change} {t('common.kg')}
                </Text>
              </View>
            ) : null}
          </View>

          {weightLog.length >= 2 ? (
            <View style={styles.chartBox}>
              <WeightChart values={weightLog.slice(-30).map((e) => e.weightKg)} />
              <Text style={styles.chartMeta}>{t('progress.entries', { count: weightLog.length })}</Text>
            </View>
          ) : (
            <Text style={styles.weightHint}>{t('progress.noWeight')}</Text>
          )}

          <View style={styles.weightRow}>
            <TextInput
              style={[styles.weightInput, !!weightError && styles.weightInputError]}
              value={weight}
              onChangeText={(v) => { setWeight(v); setWeightError(undefined); }}
              placeholder={t('progress.weightPlaceholder')}
              placeholderTextColor={colors.heroMuted}
              keyboardType="decimal-pad"
              maxLength={6}
              onSubmitEditing={() => void submitWeight()}
              accessibilityLabel={t('progress.weightPlaceholder')}
            />
            <Button title={t('progress.logWeight')} onPress={submitWeight} style={styles.weightBtn} />
          </View>
          {weightError ? <Text style={styles.weightError}>{weightError}</Text> : null}
        </Card>

        <View style={styles.statsGrid}>
          <StatTile label={t('progress.total')} value={String(stats.total)} />
          <StatTile label={t('progress.month')} value={String(stats.month)} />
          <StatTile label={t('progress.streak')} value={String(stats.streak)} />
          <StatTile label={t('progress.perWeek')} value={stats.perWeek} />
        </View>

        <ProAnalytics />

        <Text style={styles.section}>{t('progress.calendar')}</Text>
        <Card style={{ padding: spacing.sm }}>
          <Calendar
            key={lang}
            firstDay={1}
            enableSwipeMonths
            theme={{ arrowColor: colors.accent, monthTextColor: colors.text, textMonthFontWeight: '800', textSectionTitleColor: colors.textSecondary }}
            dayComponent={(props: { date?: DateData; state?: string }) => (
              <DayCell {...props} sessions={byDate} onOpen={(id) => navigation.navigate('SessionReport', { sessionId: id })} />
            )}
          />
        </Card>
        <Text style={styles.hint}>{t('progress.tapDay')}</Text>

      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** 2026-11-30 → 30.11.2026 */
const formatDate = (iso: string) => iso.split('-').reverse().join('.');

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileValue}>{value}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

function WeightChart({ values }: { values: number[] }) {
  const w = 300;
  const h = 90;
  const min = Math.min(...values) - 0.5;
  const max = Math.max(...values) + 0.5;
  const pts = values.map((v, i) => [
    (i / Math.max(values.length - 1, 1)) * (w - 16) + 8,
    h - 8 - ((v - min) / (max - min)) * (h - 16),
  ]);
  const lastPt = pts[pts.length - 1];
  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`}>
      <Polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#60A5FA" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={lastPt[0]} cy={lastPt[1]} r={5} fill={colors.white} stroke="#60A5FA" strokeWidth={3} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { fontSize: 26, fontWeight: '900', color: colors.text, marginBottom: spacing.lg },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: { flexBasis: '48%', flexGrow: 1, backgroundColor: colors.hero, borderRadius: radius.lg, padding: spacing.lg },
  tileValue: { color: colors.white, fontSize: 26, fontWeight: '900' },
  tileLabel: { color: colors.heroMuted, marginTop: 2, fontSize: 13 },
  section: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: spacing.xl, marginBottom: spacing.sm },
  hint: { color: colors.textSecondary, fontSize: 13, marginTop: spacing.sm },
  cell: { alignItems: 'center', width: 40, height: 46 },
  iconSlot: { height: 16, justifyContent: 'center' },
  dayNum: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  dayNumDone: { backgroundColor: colors.accentSoft },
  dayNumToday: { borderWidth: 1.5, borderColor: colors.accent },
  dayText: { color: colors.text, fontWeight: '600' },
  dayTextDisabled: { color: '#CBD5E1' },
  dayTextDone: { color: colors.accent, fontWeight: '800' },
  weightCard: { padding: spacing.xl, marginBottom: spacing.lg },
  weightTop: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  weightLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  weightLabel: { color: colors.heroMuted, fontWeight: '600' },
  weightBig: { color: colors.white, fontSize: 40, fontWeight: '900', marginTop: 4 },
  weightUnit: { fontSize: 18, color: colors.heroMuted, fontWeight: '700' },
  weightDate: { color: colors.heroMuted, fontSize: 13, marginTop: 2 },
  changePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill },
  changeText: { fontWeight: '800' },
  chartBox: { marginTop: spacing.md, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: radius.md, padding: spacing.sm },
  chartMeta: { color: colors.heroMuted, fontSize: 12, textAlign: 'right', marginTop: 2 },
  weightHint: { color: colors.heroMuted, fontSize: 13, marginTop: spacing.md, lineHeight: 19 },
  weightRow: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.sm, marginTop: spacing.lg },
  weightInput: { flex: 1, minWidth: 0, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: radius.md, borderWidth: 1, borderColor: 'transparent', color: colors.white, fontSize: 16, fontWeight: '700', paddingHorizontal: spacing.md, paddingVertical: 12 },
  weightInputError: { borderColor: colors.danger },
  weightBtn: { paddingHorizontal: spacing.lg },
  weightError: { color: '#FCA5A5', marginTop: spacing.sm, fontSize: 13 },
});
