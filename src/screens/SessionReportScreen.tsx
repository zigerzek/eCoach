import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Card } from '../components/ui';
import { getExercise } from '../data/exercises';
import type { RootStackParamList } from '../navigation/types';
import { useSettingsStore } from '../store/settingsStore';
import { useWorkoutStore } from '../store/workoutStore';
import { colors, spacing } from '../theme/theme';
import { formatDate, formatDuration } from '../utils/date';

export function SessionReportScreen() {
  const { t } = useTranslation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'SessionReport'>>();
  const lang = useSettingsStore((s) => s.language);
  const session = useWorkoutStore((s) => s.sessions.find((x) => x.id === params.sessionId));

  if (!session) return <Text style={{ padding: spacing.xl }}>{t('report.notFound')}</Text>;

  const sets = session.exercises.reduce((n, e) => n + e.sets.length, 0);
  const volume = session.exercises.reduce((v, e) => v + e.sets.reduce((s, x) => s + x.weightKg * x.reps, 0), 0);

  return (
    <ScrollView style={styles.safe} contentContainerStyle={styles.content}>
      <Text style={styles.date}>{formatDate(session.date, lang)}</Text>
      <Text style={styles.title}>{session.dayTitle}</Text>
      <Text style={styles.program}>{session.programName}</Text>

      <Card dark style={styles.stats}>
        <Stat label={t('report.duration')} value={formatDuration(session.durationSec)} />
        <Stat label={t('report.sets')} value={String(sets)} />
        <Stat label={t('report.volume')} value={`${Math.round(volume)} ${t('common.kg')}`} />
      </Card>

      <Text style={styles.section}>{t('report.exercises')}</Text>
      {session.exercises.map((e) => {
        const ex = getExercise(e.exerciseId);
        return (
          <Card key={e.exerciseId} style={styles.card}>
            <Text style={styles.exName}>{ex?.name[lang] ?? e.exerciseId}</Text>
            {e.sets.map((s, i) => (
              <View key={i} style={styles.setRow}>
                <Text style={styles.setNum}>{i + 1}</Text>
                <Text style={styles.setVal}>{s.weightKg} {t('common.kg')} × {s.reps}</Text>
              </View>
            ))}
          </Card>
        );
      })}
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  date: { color: colors.textSecondary, fontWeight: '600' },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, marginTop: 4 },
  program: { color: colors.accent, fontWeight: '700', marginTop: 2 },
  stats: { flexDirection: 'row', marginTop: spacing.lg },
  statValue: { color: colors.white, fontSize: 20, fontWeight: '900' },
  statLabel: { color: colors.heroMuted, fontSize: 12, marginTop: 2 },
  section: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: spacing.xl, marginBottom: spacing.sm },
  card: { marginBottom: spacing.sm, padding: spacing.md },
  exName: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: spacing.sm },
  setRow: { flexDirection: 'row', gap: spacing.md, paddingVertical: 3 },
  setNum: { width: 20, color: colors.textSecondary, fontWeight: '700' },
  setVal: { color: colors.text, fontWeight: '600' },
});
