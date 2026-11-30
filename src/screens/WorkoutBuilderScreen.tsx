import React, { useLayoutEffect, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { ChevronDown, ChevronUp, Minus, Plus, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ExerciseHelpModal } from '../components/ExerciseHelpModal';
import { ExercisePickerModal } from '../components/ExercisePickerModal';
import { ProPaywallModal } from '../components/ProPaywallModal';
import { Button, Chip, Field } from '../components/ui';
import type { Exercise } from '../data/exercises';
import type { RootStackParamList } from '../navigation/types';
import { firstErrorCode, programNameSchema, programSchema, repsSchema } from '../security/validation';
import { useProfileStore } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { FREE_CUSTOM_PROGRAMS, useSubscriptionStore } from '../store/subscriptionStore';
import { useExerciseLookup, useProgramCatalog } from '../store/usePrograms';
import { useWorkoutStore } from '../store/workoutStore';
import { colors, radius, spacing } from '../theme/theme';
import type { WorkoutProgram } from '../types';
import { makeId } from '../utils/date';
import { prescribe } from '../utils/workoutPlan';

interface DraftExercise { key: string; exerciseId: string; sets: number; reps: string; unit?: 'min' }
interface DraftDay { title: string; exercises: DraftExercise[] }

const MAX_DAYS = 7;
const emptyDay = (): DraftDay => ({ title: '', exercises: [] });

function fromProgram(p: WorkoutProgram): DraftDay[] {
  return p.days.map((d) => ({
    title: d.title,
    exercises: d.exercises.map((e) => ({
      key: makeId('k'), exerciseId: e.exerciseId, sets: e.sets, reps: e.reps,
      ...(e.unit === 'min' ? { unit: 'min' as const } : {}),
    })),
  }));
}

export function WorkoutBuilderScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { params } = useRoute<RouteProp<RootStackParamList, 'WorkoutBuilder'>>();
  const lang = useSettingsStore((s) => s.language);
  const profile = useProfileStore((s) => s.profile);
  const isPro = useSubscriptionStore((s) => s.isPro);
  const programs = useWorkoutStore((s) => s.customPrograms);
  const saveProgram = useWorkoutStore((s) => s.saveProgram);
  const lookup = useExerciseLookup();
  // Шаблони — готові програми, вже адаптовані під дні, мету й здоров'я
  const templates = useProgramCatalog().filter((e) => e.plan);

  const editing = params?.programId ? programs.find((p) => p.id === params.programId) : undefined;
  const [initial] = useState(editing);

  const [name, setName] = useState(initial?.name ?? '');
  const [days, setDays] = useState<DraftDay[]>(() => (initial ? fromProgram(initial) : [emptyDay(), emptyDay(), emptyDay()]));
  const [active, setActive] = useState(0);
  const [template, setTemplate] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [nameError, setNameError] = useState<string | undefined>();
  const [picker, setPicker] = useState(false);
  const [helpId, setHelpId] = useState<string | null>(null);
  const [paywall, setPaywall] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: initial ? t('builder.editTitle') : t('builder.title') });
  }, [navigation, t, initial]);

  const limitReached = !initial && !isPro && programs.length >= FREE_CUSTOM_PROGRAMS;
  const day = days[Math.min(active, days.length - 1)];

  const updateDay = (patch: (d: DraftDay) => DraftDay) =>
    setDays((prev) => prev.map((d, i) => (i === active ? patch(d) : d)));

  const updateExercise = (key: string, patch: Partial<DraftExercise>) =>
    updateDay((d) => ({ ...d, exercises: d.exercises.map((e) => (e.key === key ? { ...e, ...patch } : e)) }));

  const setDayCount = (n: number) => {
    setDays((prev) => (n > prev.length ? [...prev, ...Array.from({ length: n - prev.length }, emptyDay)] : prev.slice(0, n)));
    if (active >= n) setActive(n - 1);
  };

  const applyTemplate = (id: string | null) => {
    const tpl = templates.find((e) => e.program.id === id);
    if (tpl?.locked) {
      setPaywall(true);
      return;
    }
    setTemplate(id);
    setActive(0);
    setError(undefined);
    if (!tpl) {
      setDays([emptyDay(), emptyDay(), emptyDay()]);
      return;
    }
    if (!name.trim()) setName(tpl.program.name.slice(0, 40));
    setDays(fromProgram(tpl.program));
  };

  const addExercise = (ex: Exercise) => {
    if (!profile || day.exercises.length >= 15) return;
    const p = prescribe(ex, profile);
    updateDay((d) => ({
      ...d,
      exercises: [...d.exercises, { key: makeId('k'), exerciseId: ex.id, sets: p.sets, reps: p.reps, ...(p.unit ? { unit: p.unit } : {}) }],
    }));
    setError(undefined);
  };

  const move = (index: number, dir: -1 | 1) =>
    updateDay((d) => {
      const list = [...d.exercises];
      const target = index + dir;
      if (target < 0 || target >= list.length) return d;
      [list[index], list[target]] = [list[target], list[index]];
      return { ...d, exercises: list };
    });

  const save = async () => {
    if (limitReached) {
      setPaywall(true);
      return;
    }
    const parsedName = programNameSchema.safeParse(name);
    if (!parsedName.success) {
      setNameError(t(`errors.${firstErrorCode(parsedName.error)}`));
      return;
    }
    const emptyIdx = days.findIndex((d) => d.exercises.length === 0);
    if (emptyIdx >= 0) {
      setActive(emptyIdx);
      setError(t('errors.builder_day_empty', { day: days[emptyIdx].title.trim() || t('builder.myDay', { n: emptyIdx + 1 }) }));
      return;
    }
    const badReps = days.findIndex((d) => d.exercises.some((e) => !repsSchema.safeParse(e.reps).success));
    if (badReps >= 0) {
      setActive(badReps);
      setError(t('errors.reps_invalid'));
      return;
    }
    if (!profile) return;

    const program: WorkoutProgram = {
      id: initial?.id ?? makeId('prog'),
      name: parsedName.data,
      isCustom: true,
      days: days.map((d, i) => ({
        id: `d${i + 1}`,
        title: (d.title.trim() || t('builder.myDay', { n: i + 1 })).slice(0, 60),
        exercises: d.exercises.map((e) => {
          const ex = lookup(e.exerciseId);
          const restSec = ex ? prescribe(ex, profile).restSec : 60;
          return { exerciseId: e.exerciseId, sets: e.sets, reps: e.reps, restSec, ...(e.unit ? { unit: e.unit } : {}) };
        }),
      })),
    };
    const parsed = programSchema.safeParse(program);
    if (!parsed.success) {
      setError(t('errors.invalid'));
      return;
    }
    await saveProgram(parsed.data);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {limitReached ? <Text style={styles.limit}>{t('builder.limit')} ({programs.length}/{FREE_CUSTOM_PROGRAMS})</Text> : null}

          <Field
            label={t('builder.name')} placeholder={t('builder.namePlaceholder')} value={name}
            onChangeText={(v) => { setName(v); setNameError(undefined); }} maxLength={40} error={nameError}
          />

          {!initial ? (
            <>
              <Text style={styles.label}>{t('builder.template')}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                <Chip label={t('builder.templateEmpty')} selected={template === null} onPress={() => applyTemplate(null)} />
                {templates.map((tpl) => (
                  <Chip
                    key={tpl.program.id}
                    label={tpl.locked ? `${tpl.program.name} · PRO` : tpl.program.name}
                    selected={template === tpl.program.id}
                    onPress={() => applyTemplate(tpl.program.id)}
                  />
                ))}
              </ScrollView>
            </>
          ) : null}

          <Text style={styles.label}>{t('builder.daysCount')}</Text>
          <View style={styles.countRow}>
            {Array.from({ length: MAX_DAYS }, (_, i) => i + 1).map((n) => (
              <Pressable
                key={n}
                onPress={() => setDayCount(n)}
                style={[styles.countBtn, days.length === n && styles.countBtnOn]}
                accessibilityRole="radio"
                accessibilityState={{ checked: days.length === n }}
              >
                <Text style={[styles.countText, days.length === n && styles.countTextOn]}>{n}</Text>
              </Pressable>
            ))}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayTabs}>
            {days.map((d, i) => (
              <Pressable key={i} onPress={() => setActive(i)} style={[styles.dayTab, i === active && styles.dayTabOn]} accessibilityRole="tab" accessibilityState={{ selected: i === active }}>
                <Text style={[styles.dayTabText, i === active && styles.dayTabTextOn]}>{t('dashboard.dayN', { n: i + 1 })}</Text>
                <Text style={[styles.dayTabCount, i === active && styles.dayTabTextOn]}>{t('builder.exercisesCount', { count: d.exercises.length })}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <Field
            label={t('builder.dayTitle')} placeholder={t('builder.dayTitlePlaceholder')} value={day.title}
            onChangeText={(v) => updateDay((d) => ({ ...d, title: v }))} maxLength={40}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {day.exercises.map((e, idx) => {
            const ex = lookup(e.exerciseId);
            const repsOk = repsSchema.safeParse(e.reps).success;
            return (
              <View key={e.key} style={styles.exCard}>
                <View style={styles.exHeader}>
                  <Text style={styles.exName} numberOfLines={2}>{ex?.name[lang] ?? e.exerciseId}</Text>
                  <Pressable onPress={() => setHelpId(e.exerciseId)} style={styles.help} hitSlop={6} accessibilityRole="button" accessibilityLabel={t('help.technique')}>
                    <Text style={styles.helpText}>?</Text>
                  </Pressable>
                </View>
                <View style={styles.exControls}>
                  <View>
                    <Text style={styles.small}>{t('builder.sets')}</Text>
                    <View style={styles.stepper}>
                      <Pressable onPress={() => updateExercise(e.key, { sets: Math.max(1, e.sets - 1) })} style={styles.stepBtn} accessibilityRole="button" accessibilityLabel="-1">
                        <Minus size={16} color={colors.text} />
                      </Pressable>
                      <Text style={styles.stepValue}>{e.sets}</Text>
                      <Pressable onPress={() => updateExercise(e.key, { sets: Math.min(10, e.sets + 1) })} style={styles.stepBtn} accessibilityRole="button" accessibilityLabel="+1">
                        <Plus size={16} color={colors.text} />
                      </Pressable>
                    </View>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.small}>{e.unit === 'min' ? t('player.minutes') : t('builder.reps')}</Text>
                    <TextInput
                      style={[styles.repsInput, !repsOk && styles.repsBad]}
                      value={e.reps}
                      onChangeText={(v) => updateExercise(e.key, { reps: v.replace(/[^0-9max-]/gi, '').toLowerCase().slice(0, 7) })}
                      placeholder={t('builder.repsHint')} placeholderTextColor={colors.textSecondary}
                      autoCapitalize="none" autoCorrect={false} accessibilityLabel={t('builder.reps')}
                    />
                  </View>
                  <View style={styles.actions}>
                    <Pressable onPress={() => move(idx, -1)} disabled={idx === 0} style={[styles.iconBtn, idx === 0 && styles.disabled]} accessibilityRole="button" accessibilityLabel={t('builder.moveUp')}>
                      <ChevronUp size={18} color={colors.text} />
                    </Pressable>
                    <Pressable onPress={() => move(idx, 1)} disabled={idx === day.exercises.length - 1} style={[styles.iconBtn, idx === day.exercises.length - 1 && styles.disabled]} accessibilityRole="button" accessibilityLabel={t('builder.moveDown')}>
                      <ChevronDown size={18} color={colors.text} />
                    </Pressable>
                    <Pressable onPress={() => updateDay((d) => ({ ...d, exercises: d.exercises.filter((x) => x.key !== e.key) }))} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel={t('builder.remove')}>
                      <X size={18} color={colors.danger} />
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}

          <Pressable style={styles.addBtn} onPress={() => setPicker(true)} accessibilityRole="button">
            <Plus size={18} color={colors.accent} />
            <Text style={styles.addText}>{t('builder.addExercise')}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <Button title={t('builder.save')} onPress={save} />
      </View>

      <ExercisePickerModal
        visible={picker}
        selectedIds={day.exercises.map((e) => e.exerciseId)}
        onPick={addExercise}
        onClose={() => setPicker(false)}
      />
      <ExerciseHelpModal exerciseId={helpId} onClose={() => setHelpId(null)} />
      <ProPaywallModal visible={paywall} onClose={() => setPaywall(false)} subtitle={t('builder.limit')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 110 },
  limit: { color: '#B45309', backgroundColor: '#FEF3C7', padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.lg, fontWeight: '600' },
  label: { fontSize: 14, color: colors.textSecondary, marginBottom: 6, fontWeight: '600' },
  chips: { gap: spacing.sm, paddingBottom: spacing.md },
  countRow: { flexDirection: 'row', gap: 6, marginBottom: spacing.md },
  countBtn: { flex: 1, height: 42, borderRadius: radius.sm, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  countBtnOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  countText: { fontWeight: '800', color: colors.text, fontSize: 16 },
  countTextOn: { color: colors.white },
  dayTabs: { gap: spacing.sm, paddingBottom: spacing.md },
  dayTab: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  dayTabOn: { backgroundColor: colors.hero, borderColor: colors.hero },
  dayTabText: { fontWeight: '800', color: colors.text },
  dayTabCount: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  dayTabTextOn: { color: colors.white },
  error: { color: colors.danger, fontWeight: '600', marginBottom: spacing.md },
  exCard: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, marginBottom: spacing.sm },
  exHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  exName: { flex: 1, fontSize: 15, fontWeight: '700', color: colors.text },
  help: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  helpText: { color: colors.white, fontWeight: '900' },
  exControls: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md, marginTop: spacing.sm },
  small: { fontSize: 12, color: colors.textSecondary, marginBottom: 4, fontWeight: '600' },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm },
  stepBtn: { width: 34, height: 38, alignItems: 'center', justifyContent: 'center' },
  stepValue: { minWidth: 24, textAlign: 'center', fontWeight: '800', fontSize: 16, color: colors.text },
  repsInput: { minWidth: 0, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, height: 40, paddingHorizontal: spacing.sm, fontSize: 16, fontWeight: '700', color: colors.text },
  repsBad: { borderColor: colors.danger },
  actions: { flexDirection: 'row', gap: 2 },
  iconBtn: { width: 32, height: 40, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.3 },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.accent, backgroundColor: colors.accentSoft, marginTop: spacing.sm },
  addText: { color: colors.accent, fontWeight: '700', fontSize: 15 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: spacing.lg, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
});
