import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Calendar, LocaleConfig, type DateData } from 'react-native-calendars';
import Svg, { Circle, Polyline } from 'react-native-svg';
import { Dumbbell } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { Button, Card, Field } from '../components/ui';
import type { RootStackParamList } from '../navigation/types';
import { firstErrorCode, LIMITS, weightInputSchema } from '../security/validation';
import { useProfileStore } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { useWorkoutStore } from '../store/workoutStore';
import { colors, radius, spacing } from '../theme/theme';
import type { WorkoutSession } from '../types';
import { parseIsoDate, toIsoDate, weekStart } from '../utils/date';

LocaleConfig.locales.uk = {
  monthNames: ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'],
  monthNamesShort: ['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер', 'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру'],
  dayNames: ['Неділя', 'Понеділок', 'Вівторок', 'Середа', 'Четвер', 'П’ятниця', 'Субота'],
  dayNamesShort: ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
  today: 'Сьогодні',
};
LocaleConfig.locales.en = LocaleConfig.locales[''];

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
  const logWeight = useProfileStore((s) => s.logWeight);
  const [weight, setWeight] = useState('');
  const [weightError, setWeightError] = useState<string | undefined>();

  LocaleConfig.defaultLocale = lang;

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

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('progress.title')}</Text>

        <View style={styles.statsGrid}>
          <StatTile label={t('progress.total')} value={String(stats.total)} />
          <StatTile label={t('progress.month')} value={String(stats.month)} />
          <StatTile label={t('progress.streak')} value={String(stats.streak)} />
          <StatTile label={t('progress.perWeek')} value={stats.perWeek} />
        </View>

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

        <Text style={styles.section}>{t('progress.weight')}</Text>
        <Card>
          {weightLog.length >= 2 ? (
            <>
              <WeightChart values={weightLog.slice(-30).map((e) => e.weightKg)} />
              <Text style={[styles.change, { color: change <= 0 ? colors.success : colors.warning }]}>
                {t('progress.change', { value: change > 0 ? `+${change}` : change })}
              </Text>
            </>
          ) : (
            <Text style={styles.hint}>{t('progress.noWeight')}</Text>
          )}
          {last ? <Text style={styles.lastWeight}>{last.weightKg} {t('common.kg')} · {last.date}</Text> : null}
          <View style={styles.weightRow}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Field
                label={t('progress.weightPlaceholder')} value={weight} onChangeText={setWeight}
                keyboardType="decimal-pad" maxLength={6} error={weightError}
              />
            </View>
            <Button title={t('progress.logWeight')} onPress={submitWeight} style={{ marginTop: 22 }} />
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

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
      <Polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={colors.accent} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={lastPt[0]} cy={lastPt[1]} r={5} fill={colors.accent} />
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
  change: { fontWeight: '800', marginTop: spacing.sm },
  lastWeight: { color: colors.textSecondary, marginTop: 4 },
  weightRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginTop: spacing.md },
});
