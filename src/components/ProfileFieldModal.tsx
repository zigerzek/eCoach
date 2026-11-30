import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Check, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import {
  ageInputSchema, firstErrorCode, heightInputSchema, LIMITS, nameSchema, weightInputSchema,
} from '../security/validation';
import { useProfileStore } from '../store/profileStore';
import { colors, radius, spacing } from '../theme/theme';
import type { ActivityLevel, FitnessLevel, Goal, HealthIssue, Sex, UserProfile } from '../types';
import { Button, Field, OptionRow } from './ui';

export type ProfileField =
  | 'name' | 'sex' | 'age' | 'heightCm' | 'weightKg' | 'activity' | 'level' | 'goal' | 'healthIssues';

const OPTIONS = {
  sex: ['male', 'female'] as Sex[],
  activity: ['sedentary', 'light', 'moderate', 'active', 'very_active'] as ActivityLevel[],
  level: ['beginner', 'intermediate', 'advanced'] as FitnessLevel[],
  goal: ['lose_weight', 'maintain', 'gain_muscle'] as Goal[],
};
const ISSUES: HealthIssue[] = ['lower_back', 'knees', 'shoulders', 'hypertension', 'scoliosis'];

const NUMERIC = {
  age: { schema: ageInputSchema, limits: LIMITS.age, label: 'onboarding.age', keyboard: 'number-pad' },
  heightCm: { schema: heightInputSchema, limits: LIMITS.heightCm, label: 'onboarding.height', keyboard: 'decimal-pad' },
  weightKg: { schema: weightInputSchema, limits: LIMITS.weightKg, label: 'onboarding.weight', keyboard: 'decimal-pad' },
} as const;

/** Редагування одного параметра профілю (без повторного проходження анкети) */
export function ProfileFieldModal({ field, onClose }: { field: ProfileField | null; onClose: () => void }) {
  const profile = useProfileStore((s) => s.profile);
  return (
    <Modal visible={!!field} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior="padding">
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="close" />
        {field && profile ? <Editor key={field} field={field} profile={profile} onClose={onClose} /> : null}
      </KeyboardAvoidingView>
    </Modal>
  );
}

function Editor({ field, profile, onClose }: { field: ProfileField; profile: UserProfile; onClose: () => void }) {
  const { t } = useTranslation();
  const saveProfile = useProfileStore((s) => s.saveProfile);
  const logWeight = useProfileStore((s) => s.logWeight);
  const [text, setText] = useState(() =>
    field === 'name' ? profile.name : field in NUMERIC ? String(profile[field as keyof typeof NUMERIC]) : '');
  const [choice, setChoice] = useState<string>(() =>
    field in OPTIONS ? (profile[field as keyof typeof OPTIONS] as string) : '');
  const [issues, setIssues] = useState<HealthIssue[]>(profile.healthIssues);
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const title = t(`profile.${field === 'heightCm' ? 'height' : field === 'weightKg' ? 'weight' : field === 'healthIssues' ? 'health' : field}`);

  const save = async () => {
    let next: UserProfile = profile;
    if (field === 'name') {
      const parsed = nameSchema.safeParse(text);
      if (!parsed.success) return setError(t(`errors.${firstErrorCode(parsed.error)}`));
      next = { ...profile, name: parsed.data };
    } else if (field in NUMERIC) {
      const cfg = NUMERIC[field as keyof typeof NUMERIC];
      const parsed = cfg.schema.safeParse(text);
      if (!parsed.success) {
        const code = firstErrorCode(parsed.error);
        return setError(code === 'number_range' ? t('errors.number_range', cfg.limits) : t(`errors.${code}`));
      }
      if (field === 'weightKg') {
        // Вага йде через журнал, щоб з'явилася на графіку прогресу
        setSaving(true);
        await logWeight(parsed.data);
        return onClose();
      }
      next = { ...profile, [field]: parsed.data };
    } else if (field === 'healthIssues') {
      next = { ...profile, healthIssues: issues };
    } else {
      next = { ...profile, [field]: choice };
    }
    setSaving(true);
    try {
      await saveProfile(next);
      onClose();
    } catch {
      setSaving(false);
      setError(t('errors.number_invalid'));
    }
  };

  const toggleIssue = (i: HealthIssue) =>
    setIssues((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  return (
    <View style={styles.sheet}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('common.close')}>
          <X size={22} color={colors.textSecondary} />
        </Pressable>
      </View>

      <ScrollView style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled">
        {field === 'name' ? (
          <Field
            label={t('onboarding.namePlaceholder')} value={text} maxLength={40} autoFocus
            onChangeText={(v) => { setText(v); setError(undefined); }} error={error}
          />
        ) : null}

        {field in NUMERIC ? (
          <Field
            label={t(NUMERIC[field as keyof typeof NUMERIC].label)} value={text} maxLength={6} autoFocus
            keyboardType={NUMERIC[field as keyof typeof NUMERIC].keyboard}
            onChangeText={(v) => { setText(v); setError(undefined); }} error={error}
            onSubmitEditing={() => void save()}
          />
        ) : null}

        {field in OPTIONS
          ? OPTIONS[field as keyof typeof OPTIONS].map((o) => (
            <OptionRow key={o} label={t(`enums.${field}.${o}`)} selected={choice === o} onPress={() => setChoice(o)} />
          ))
          : null}

        {field === 'healthIssues' ? (
          <>
            <Text style={styles.hint}>{t('onboarding.healthHint')}</Text>
            {ISSUES.map((i) => {
              const on = issues.includes(i);
              return (
                <Pressable
                  key={i}
                  onPress={() => toggleIssue(i)}
                  style={[styles.check, on && styles.checkOn]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                >
                  <View style={[styles.box, on && styles.boxOn]}>{on ? <Check size={14} color={colors.white} /> : null}</View>
                  <Text style={styles.checkText}>{t(`enums.health.${i}`)}</Text>
                </Pressable>
              );
            })}
            <OptionRow label={t('onboarding.noIssues')} selected={issues.length === 0} onPress={() => setIssues([])} />
          </>
        ) : null}
      </ScrollView>

      {field === 'goal' || field === 'activity' || field === 'weightKg' ? (
        <Text style={styles.hint}>{t('profile.macrosHint')}</Text>
      ) : null}
      <Button title={t('common.save')} onPress={() => void save()} loading={saving} style={{ marginTop: spacing.md }} />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.background, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, paddingBottom: spacing.xxl },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  title: { flex: 1, fontSize: 20, fontWeight: '800', color: colors.text },
  hint: { color: colors.textSecondary, fontSize: 13, marginBottom: spacing.sm },
  check: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, marginBottom: spacing.sm },
  checkOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  checkText: { fontSize: 15, color: colors.text, fontWeight: '600' },
});
