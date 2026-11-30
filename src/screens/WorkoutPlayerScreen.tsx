import React, { useEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Check, Target, Timer } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ExerciseHelpModal } from '../components/ExerciseHelpModal';
import { Button, Card } from '../components/ui';
import { formatReps } from '../utils/format';
import type { RootStackParamList } from '../navigation/types';
import { liftWeightInputSchema, repsInputSchema, sessionSchema } from '../security/validation';
import { useSettingsStore } from '../store/settingsStore';
import { useExerciseLookup, usePrograms } from '../store/usePrograms';
import { useProgression } from '../store/useProgression';
import { useWorkoutStore } from '../store/workoutStore';
import { colors, radius, spacing } from '../theme/theme';
import type { WorkoutSession } from '../types';
import { formatDuration, makeId, toIsoDate } from '../utils/date';

interface SetDraft { weight: string; reps: string; done: boolean }

type Nav = NativeStackNavigationProp<RootStackParamList, 'WorkoutPlayer'>;

function confirmAction(message: string, okLabel: string, cancelLabel: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(message)) onOk();
    return;
  }
  Alert.alert(message, undefined, [
    { text: cancelLabel, style: 'cancel' },
    { text: okLabel, onPress: onOk },
  ]);
}

export function WorkoutPlayerScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<RootStackParamList, 'WorkoutPlayer'>>();
  const lang = useSettingsStore((s) => s.language);
  const addSession = useWorkoutStore((s) => s.addSession);
  const programs = usePrograms();
  const lookup = useExerciseLookup();
  const { recommend } = useProgression();

  const program = programs.find((p) => p.id === params.programId);
  const day = program?.days[params.dayIndex];

  const [startedAt] = useState(() => new Date());
  const [now, setNow] = useState(() => Date.now());
  const [restEndsAt, setRestEndsAt] = useState<number | null>(null);
  const [helpId, setHelpId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // PRO: вага підходів одразу заповнюється рекомендованою
  const [drafts, setDrafts] = useState<SetDraft[][]>(
    () => day?.exercises.map((e) => {
      const rec = recommend(e);
      const weight = rec ? String(rec.weightKg) : '';
      return Array.from({ length: e.sets }, () => ({ weight, reps: '', done: false }));
    }) ?? [],
  );

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const restLeft = restEndsAt ? Math.max(0, Math.ceil((restEndsAt - now) / 1000)) : 0;

  const totals = useMemo(() => {
    const all = drafts.flat();
    return { done: all.filter((s) => s.done).length, total: all.length };
  }, [drafts]);

  if (!program || !day) {
    return <View style={styles.safe}><Text style={{ padding: spacing.xl }}>{t('report.notFound')}</Text></View>;
  }

  const update = (ei: number, si: number, patch: Partial<SetDraft>) =>
    setDrafts((prev) => prev.map((sets, i) => (i !== ei ? sets : sets.map((s, j) => (j === si ? { ...s, ...patch } : s)))));

  const toggleDone = (ei: number, si: number) => {
    const set = drafts[ei][si];
    if (!set.done) {
      const w = liftWeightInputSchema.safeParse(set.weight);
      const r = repsInputSchema.safeParse(set.reps);
      if (!w.success || !r.success) {
        setError(t('player.invalidSet'));
        return;
      }
      setError(null);
      setRestEndsAt(Date.now() + day.exercises[ei].restSec * 1000);
    }
    update(ei, si, { done: !set.done });
  };

  const finish = async () => {
    const exercises = day.exercises.map((pe, ei) => ({
      exerciseId: pe.exerciseId,
      sets: drafts[ei]
        .filter((s) => s.done)
        .map((s) => ({
          weightKg: liftWeightInputSchema.parse(s.weight),
          reps: repsInputSchema.parse(s.reps),
          done: true,
        })),
    })).filter((e) => e.sets.length > 0);

    const session: WorkoutSession = {
      id: makeId('ses'),
      date: toIsoDate(startedAt),
      startedAt: startedAt.toISOString(),
      durationSec: Math.round((Date.now() - startedAt.getTime()) / 1000),
      programName: program.name.slice(0, 60),
      dayTitle: day.title.slice(0, 60),
      exercises,
    };
    const parsed = sessionSchema.safeParse(session);
    if (!parsed.success) {
      setError(t('errors.invalid'));
      return;
    }
    setSaving(true);
    try {
      await addSession(parsed.data);
      navigation.replace('SessionReport', { sessionId: session.id });
    } catch {
      setError(t('errors.save_failed'));
      setSaving(false);
    }
  };

  const elapsed = Math.round((now - startedAt.getTime()) / 1000);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.dayTitle} numberOfLines={1}>{day.title}</Text>
          <Text style={styles.progress}>{t('player.progress', { done: totals.done, total: totals.total })}</Text>
        </View>
        <Text style={styles.elapsed}>{formatDuration(elapsed)}</Text>
      </View>

      {restLeft > 0 ? (
        <View style={styles.rest}>
          <Timer size={20} color={colors.white} />
          <Text style={styles.restText}>{t('player.rest')}: {formatDuration(restLeft)}</Text>
          <Pressable onPress={() => setRestEndsAt(null)} style={styles.skip} accessibilityRole="button">
            <Text style={styles.skipText}>{t('player.skipRest')}</Text>
          </Pressable>
        </View>
      ) : null}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {day.exercises.map((pe, ei) => {
          const ex = lookup(pe.exerciseId);
          const isMin = pe.unit === 'min';
          const rec = recommend(pe);
          if (!ex) return null;
          return (
            <Card key={`${pe.exerciseId}-${ei}`} style={styles.card}>
              <View style={styles.exHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.exName}>{ex.name[lang]}</Text>
                  <Text style={styles.target}>{t('player.target', { reps: formatReps(pe, t) })}</Text>
                  {rec ? (
                    <View style={styles.rec}>
                      <Target size={12} color={colors.accent} />
                      <Text style={styles.recText}>
                        {t('analytics.recommended', { weight: rec.weightKg })} · {t(`analytics.trend.${rec.trend}`)}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <Pressable style={styles.help} onPress={() => setHelpId(pe.exerciseId)} accessibilityRole="button" accessibilityLabel={t('help.technique')} hitSlop={8}>
                  <Text style={styles.helpText}>?</Text>
                </Pressable>
              </View>
              <View style={styles.headRow}>
                <Text style={[styles.col, styles.colSet]}>{t('player.set')}</Text>
                <Text style={styles.col}>{t('player.weight')}</Text>
                <Text style={styles.col}>{isMin ? t('player.minutes') : t('player.reps')}</Text>
                <View style={styles.colCheck} />
              </View>
              {drafts[ei].map((s, si) => (
                <View key={si} style={[styles.setRow, s.done && styles.setRowDone]}>
                  <Text style={[styles.col, styles.colSet, styles.setNum]}>{si + 1}</Text>
                  <TextInput
                    style={[styles.input, s.done && styles.inputDone]} value={s.weight} editable={!s.done}
                    onChangeText={(v) => update(ei, si, { weight: v.replace(/[^0-9.,]/g, '').slice(0, 6) })}
                    keyboardType="decimal-pad" placeholder="0" placeholderTextColor={colors.textSecondary}
                    accessibilityLabel={`${t('player.weight')} ${si + 1}`}
                  />
                  <TextInput
                    style={[styles.input, s.done && styles.inputDone]} value={s.reps} editable={!s.done}
                    onChangeText={(v) => update(ei, si, { reps: v.replace(/\D/g, '').slice(0, 3) })}
                    keyboardType="number-pad" placeholder={pe.reps === 'max' ? '' : pe.reps.split('-')[0]} placeholderTextColor={colors.textSecondary}
                    accessibilityLabel={`${t('player.reps')} ${si + 1}`}
                  />
                  <Pressable
                    onPress={() => toggleDone(ei, si)}
                    style={[styles.check, s.done && styles.checkOn]}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: s.done }}
                  >
                    <Check size={18} color={s.done ? colors.white : colors.textSecondary} />
                  </Pressable>
                </View>
              ))}
            </Card>
          );
        })}
      </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <Button
          title={t('player.exit')} variant="secondary" style={{ flex: 1 }}
          onPress={() => (totals.done > 0
            ? confirmAction(t('player.exitConfirm'), t('player.exit'), t('common.cancel'), () => navigation.goBack())
            : navigation.goBack())}
        />
        <Button
          title={t('player.finish')} style={{ flex: 2 }} loading={saving} disabled={totals.done === 0}
          onPress={() => confirmAction(t('player.finishConfirm'), t('common.finish'), t('common.cancel'), () => void finish())}
        />
      </View>
      <ExerciseHelpModal exerciseId={helpId} onClose={() => setHelpId(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.lg, backgroundColor: colors.hero },
  dayTitle: { color: colors.white, fontWeight: '800', fontSize: 16, maxWidth: 260 },
  progress: { color: colors.heroMuted, marginTop: 2 },
  elapsed: { color: colors.white, fontSize: 22, fontWeight: '900', fontVariant: ['tabular-nums'] },
  rest: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.accent, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  restText: { color: colors.white, fontWeight: '800', fontSize: 16, flex: 1, fontVariant: ['tabular-nums'] },
  skip: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 6 },
  skipText: { color: colors.white, fontWeight: '700' },
  content: { padding: spacing.lg, paddingBottom: 110 },
  error: { color: colors.danger, marginBottom: spacing.md, fontWeight: '600' },
  card: { marginBottom: spacing.md, padding: spacing.md },
  exHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  exName: { fontSize: 16, fontWeight: '800', color: colors.text },
  target: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  rec: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  recText: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  help: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  helpText: { color: colors.white, fontWeight: '900', fontSize: 16 },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 4 },
  col: { flex: 1, color: colors.textSecondary, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  colSet: { flex: 0.5 },
  colCheck: { width: 44 },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 4, borderRadius: radius.sm },
  setRowDone: { backgroundColor: '#ECFDF5' },
  setNum: { color: colors.text, fontSize: 15 },
  input: { flex: 1, minWidth: 0, width: 0, backgroundColor: colors.background, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, paddingVertical: 8, textAlign: 'center', fontSize: 16, color: colors.text, fontWeight: '700' },
  inputDone: { backgroundColor: 'transparent', borderColor: 'transparent' },
  check: { width: 44, height: 40, borderRadius: radius.sm, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.success, borderColor: colors.success },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: spacing.md, padding: spacing.lg, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
});
