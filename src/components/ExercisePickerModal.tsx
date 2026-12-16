import React, { useMemo, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { Check, Plus, Search, Trash, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { customToExercise, EXERCISE_LIST, type Exercise } from '../data/exercises';
import { customExerciseSchema, firstErrorCode } from '../security/validation';
import { useProfileStore } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { useWorkoutStore } from '../store/workoutStore';
import { colors, radius, spacing } from '../theme/theme';
import { MUSCLE_GROUPS, type MuscleGroup } from '../types';
import { makeId } from '../utils/date';
import { ExerciseHelpModal } from './ExerciseHelpModal';
import { Badge, Button, Chip, Field } from './ui';

interface Props {
  visible: boolean;
  /** Вправи, які вже є в дні (показуються з галочкою) */
  selectedIds: string[];
  onPick: (exercise: Exercise) => void;
  onClose: () => void;
}

function notify(message: string) {
  if (Platform.OS === 'web') globalThis.alert?.(message);
  else Alert.alert(message);
}

function confirm(message: string, okLabel: string, cancelLabel: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(message)) onOk();
    return;
  }
  Alert.alert(message, undefined, [
    { text: cancelLabel, style: 'cancel' },
    { text: okLabel, style: 'destructive', onPress: onOk },
  ]);
}

export function ExercisePickerModal({ visible, selectedIds, onPick, onClose }: Props) {
  const { t } = useTranslation();
  const lang = useSettingsStore((s) => s.language);
  const healthIssues = useProfileStore((s) => s.profile?.healthIssues ?? []);
  const customExercises = useWorkoutStore((s) => s.customExercises);
  const customPrograms = useWorkoutStore((s) => s.customPrograms);
  const addCustomExercise = useWorkoutStore((s) => s.addCustomExercise);
  const deleteCustomExercise = useWorkoutStore((s) => s.deleteCustomExercise);

  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | null>(null);
  const [helpId, setHelpId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [muscles, setMuscles] = useState<MuscleGroup[]>([]);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ name?: string; muscles?: string }>({});

  const all = useMemo<Exercise[]>(
    () => [...customExercises.map(customToExercise), ...EXERCISE_LIST],
    [customExercises],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((e) =>
      (!muscle || e.muscles.includes(muscle)) &&
      (!q || e.name.uk.toLowerCase().includes(q) || e.name.en.toLowerCase().includes(q)));
  }, [all, query, muscle]);

  const resetForm = () => {
    setCreating(false);
    setName('');
    setMuscles([]);
    setNotes('');
    setErrors({});
  };

  const saveCustom = async () => {
    const parsed = customExerciseSchema.safeParse({ id: makeId('cx'), name, muscles, notes });
    if (!parsed.success) {
      const e: { name?: string; muscles?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'name' && !e.name) e.name = t(`errors.${issue.message}`);
        if (issue.path[0] === 'muscles' && !e.muscles) e.muscles = t(`errors.${issue.message}`);
      }
      if (!e.name && !e.muscles) e.name = t(`errors.${firstErrorCode(parsed.error)}`);
      setErrors(e);
      return;
    }
    const saved = await addCustomExercise(parsed.data);
    onPick(customToExercise(saved));
    resetForm();
  };

  const removeCustom = (id: string, exName: string) => {
    const usedIn = customPrograms.find((p) => p.days.some((d) => d.exercises.some((e) => e.exerciseId === id)));
    if (usedIn) {
      notify(t('errors.custom_in_use', { name: usedIn.name }));
      return;
    }
    confirm(t('picker.deleteCustom', { name: exName }), t('common.delete'), t('common.cancel'), () => {
      void deleteCustomExercise(id);
    });
  };

  const toggleMuscle = (m: MuscleGroup) =>
    setMuscles((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : prev.length < 4 ? [...prev, m] : prev));

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.container} behavior="padding">
        <View style={styles.header}>
          <Text style={styles.title}>{creating ? t('picker.customTitle') : t('picker.title')}</Text>
          <Pressable onPress={creating ? resetForm : onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('common.close')}>
            <X size={24} color={colors.text} />
          </Pressable>
        </View>

        {creating ? (
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Field
              label={t('picker.customName')} placeholder={t('picker.customNamePlaceholder')}
              value={name} onChangeText={(v) => { setName(v); setErrors((e) => ({ ...e, name: undefined })); }}
              maxLength={40} error={errors.name}
            />
            <Text style={styles.label}>{t('picker.customMuscles')}</Text>
            <View style={styles.wrap}>
              {MUSCLE_GROUPS.map((m) => (
                <Chip key={m} label={t(`enums.muscles.${m}`)} selected={muscles.includes(m)} onPress={() => { toggleMuscle(m); setErrors((e) => ({ ...e, muscles: undefined })); }} />
              ))}
            </View>
            {errors.muscles ? <Text style={styles.error}>{errors.muscles}</Text> : null}
            <Field
              label={t('picker.customNotes')} value={notes} onChangeText={setNotes}
              maxLength={300} multiline style={{ minHeight: 90, textAlignVertical: 'top' }}
            />
            <Button title={t('picker.customSave')} onPress={saveCustom} />
          </ScrollView>
        ) : (
          <>
            <View style={styles.searchRow}>
              <Search size={18} color={colors.textSecondary} />
              <TextInput
                style={styles.search} value={query} onChangeText={setQuery}
                placeholder={t('picker.search')} placeholderTextColor={colors.textSecondary}
                autoCorrect={false} maxLength={40}
              />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} style={styles.filtersBar}>
              <Chip label={t('picker.all')} selected={!muscle} onPress={() => setMuscle(null)} />
              {MUSCLE_GROUPS.map((m) => (
                <Chip key={m} label={t(`enums.muscles.${m}`)} selected={muscle === m} onPress={() => setMuscle(muscle === m ? null : m)} />
              ))}
            </ScrollView>

            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
              <Pressable style={styles.createBtn} onPress={() => setCreating(true)} accessibilityRole="button">
                <Plus size={18} color={colors.accent} />
                <Text style={styles.createText}>{t('picker.createCustom')}</Text>
              </Pressable>

              {filtered.length === 0 ? <Text style={styles.empty}>{t('picker.noResults')}</Text> : null}
              {filtered.map((ex) => {
                const added = selectedIds.includes(ex.id);
                const risky = ex.contraindications.filter((c) => healthIssues.includes(c));
                return (
                  <View key={ex.id} style={[styles.item, added && styles.itemAdded]}>
                    {/* Кнопки в рядку — сусідні, не вкладені (доступність) */}
                    <Pressable
                      onPress={() => !added && onPick(ex)}
                      style={styles.itemMain}
                      accessibilityRole="button"
                      accessibilityState={{ selected: added, disabled: added }}
                    >
                      <View style={[styles.addIcon, added && styles.addIconOn]}>
                        {added ? <Check size={16} color={colors.white} /> : <Plus size={16} color={colors.accent} />}
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.nameRow}>
                          <Text style={styles.name}>{ex.name[lang]}</Text>
                          {ex.isCustom ? <Badge label={t('dashboard.customBadge')} tone="success" /> : null}
                        </View>
                        <Text style={styles.muscles}>{ex.muscles.map((m) => t(`enums.muscles.${m}`)).join(', ')}</Text>
                        {risky.length ? <Text style={styles.risky}>⚠ {risky.map((c) => t(`enums.health.${c}`)).join(', ')}</Text> : null}
                      </View>
                    </Pressable>
                    {ex.isCustom ? (
                      <Pressable onPress={() => removeCustom(ex.id, ex.name[lang])} hitSlop={8} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel={t('common.delete')}>
                        <Trash size={18} color={colors.danger} />
                      </Pressable>
                    ) : null}
                    <Pressable style={styles.help} onPress={() => setHelpId(ex.id)} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('help.technique')}>
                      <Text style={styles.helpText}>?</Text>
                    </Pressable>
                  </View>
                );
              })}
            </ScrollView>
            <View style={styles.footer}>
              <Button title={t('common.done')} onPress={onClose} />
            </View>
          </>
        )}
        <ExerciseHelpModal exerciseId={helpId} onClose={() => setHelpId(null)} />
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.lg, paddingTop: spacing.xl },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginHorizontal: spacing.lg, paddingHorizontal: spacing.md, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border },
  search: { flex: 1, minWidth: 0, paddingVertical: 12, fontSize: 16, color: colors.text },
  // flexShrink: 0 — інакше на Android довгий список під фільтрами стискає цей рядок і текст чипів зникає
  filtersBar: { flexGrow: 0, flexShrink: 0 },
  filters: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, alignItems: 'center' },
  content: { padding: spacing.lg, paddingTop: 0, paddingBottom: 100 },
  createBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'center', padding: spacing.md, borderRadius: radius.md, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.accent, backgroundColor: colors.accentSoft, marginBottom: spacing.md },
  createText: { color: colors.accent, fontWeight: '700', fontSize: 15 },
  empty: { color: colors.textSecondary, textAlign: 'center', marginVertical: spacing.lg },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm },
  itemAdded: { borderColor: colors.success, backgroundColor: '#ECFDF5' },
  itemMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  addIcon: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  addIconOn: { backgroundColor: colors.success, borderColor: colors.success },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  name: { fontSize: 15, fontWeight: '700', color: colors.text, flexShrink: 1 },
  muscles: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  risky: { fontSize: 12, color: '#B45309', marginTop: 2 },
  iconBtn: { padding: 4 },
  help: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  helpText: { color: colors.white, fontWeight: '900', fontSize: 16 },
  label: { fontSize: 14, color: colors.textSecondary, marginBottom: 6, fontWeight: '600' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  error: { color: colors.danger, fontSize: 13, marginBottom: spacing.sm },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: spacing.lg, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
});
