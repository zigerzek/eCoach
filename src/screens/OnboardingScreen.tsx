import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { BrandLogo } from '../components/BrandLogo';
import { Button, Card, Field, OptionRow } from '../components/ui';
import {
  ageInputSchema, firstErrorCode, heightInputSchema, LIMITS, nameSchema, weightInputSchema,
} from '../security/validation';
import { useProfileStore } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { colors, radius, spacing } from '../theme/theme';
import type { ActivityLevel, FitnessLevel, Goal, HealthIssue, Sex, UserProfile } from '../types';
import { calculateMacros } from '../utils/nutrition';

const ACTIVITIES: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
const LEVELS: FitnessLevel[] = ['beginner', 'intermediate', 'advanced'];
const GOALS: Goal[] = ['lose_weight', 'maintain', 'gain_muscle'];
const ISSUES: HealthIssue[] = ['lower_back', 'knees', 'shoulders', 'hypertension', 'scoliosis'];
const TOTAL_STEPS = 7;

interface Props {
  initial?: UserProfile | null;
  onDone?: () => void;
}

export function OnboardingScreen({ initial, onDone }: Props) {
  const { t } = useTranslation();
  const language = useSettingsStore((s) => s.language);
  const saveProfile = useProfileStore((s) => s.saveProfile);

  const [step, setStep] = useState(0);
  const [name, setName] = useState(initial?.name ?? '');
  const [sex, setSex] = useState<Sex>(initial?.sex ?? 'male');
  const [age, setAge] = useState(initial ? String(initial.age) : '');
  const [height, setHeight] = useState(initial ? String(initial.heightCm) : '');
  const [weight, setWeight] = useState(initial ? String(initial.weightKg) : '');
  const [activity, setActivity] = useState<ActivityLevel>(initial?.activity ?? 'moderate');
  const [level, setLevel] = useState<FitnessLevel>(initial?.level ?? 'beginner');
  const [goal, setGoal] = useState<Goal>(initial?.goal ?? 'maintain');
  const [issues, setIssues] = useState<HealthIssue[]>(initial?.healthIssues ?? []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const rangeMsg = (code: string, min: number, max: number) =>
    code === 'number_range' ? t('errors.number_range', { min, max }) : t(`errors.${code}`);

  const parsed = useMemo(() => {
    const n = nameSchema.safeParse(name);
    const a = ageInputSchema.safeParse(age);
    const h = heightInputSchema.safeParse(height);
    const w = weightInputSchema.safeParse(weight);
    return { n, a, h, w };
  }, [name, age, height, weight]);

  const profile: UserProfile | null =
    parsed.n.success && parsed.a.success && parsed.h.success && parsed.w.success
      ? {
          name: parsed.n.data, sex, age: parsed.a.data, heightCm: parsed.h.data, weightKg: parsed.w.data,
          activity, level, goal, healthIssues: issues,
        }
      : null;

  const validateStep = (): boolean => {
    const e: Record<string, string> = {};
    if (step === 0 && !parsed.n.success) e.name = t(`errors.${firstErrorCode(parsed.n.error)}`);
    if (step === 1) {
      if (!parsed.a.success) e.age = rangeMsg(firstErrorCode(parsed.a.error), LIMITS.age.min, LIMITS.age.max);
      if (!parsed.h.success) e.height = rangeMsg(firstErrorCode(parsed.h.error), LIMITS.heightCm.min, LIMITS.heightCm.max);
      if (!parsed.w.success) e.weight = rangeMsg(firstErrorCode(parsed.w.error), LIMITS.weightKg.min, LIMITS.weightKg.max);
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = async () => {
    if (!validateStep()) return;
    if (step < TOTAL_STEPS - 1) {
      setStep(step + 1);
      return;
    }
    if (!profile) return;
    setSaving(true);
    try {
      await saveProfile(profile);
      onDone?.();
    } catch {
      setErrors({ form: t('errors.save_failed') });
    } finally {
      setSaving(false);
    }
  };

  const toggleIssue = (i: HealthIssue) =>
    setIssues((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  const macros = profile ? calculateMacros(profile) : null;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <BrandLogo size={56} language={language} />
            <View>
              <Text style={styles.brandName}>{t('brand.name')}</Text>
              <Text style={styles.brandTag}>{t('onboarding.welcome')}</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${((step + 1) / TOTAL_STEPS) * 100}%` }]} />
          </View>
          <Text style={styles.stepText}>{t('onboarding.step', { current: step + 1, total: TOTAL_STEPS })}</Text>

          {step === 0 && (
            <>
              <Text style={styles.title}>{t('onboarding.nameTitle')}</Text>
              <Field
                label={t('onboarding.namePlaceholder')} value={name} onChangeText={setName}
                maxLength={40} autoCapitalize="words" error={errors.name}
                textContentType="givenName" autoComplete="name-given"
              />
              <Text style={styles.subTitle}>{t('onboarding.sexTitle')}</Text>
              {(['male', 'female'] as Sex[]).map((s) => (
                <OptionRow key={s} label={t(`enums.sex.${s}`)} selected={sex === s} onPress={() => setSex(s)} />
              ))}
            </>
          )}

          {step === 1 && (
            <>
              <Text style={styles.title}>{t('onboarding.bodyTitle')}</Text>
              <Field label={t('onboarding.age')} value={age} onChangeText={setAge} keyboardType="number-pad" maxLength={3} error={errors.age} />
              <Field label={t('onboarding.height')} value={height} onChangeText={setHeight} keyboardType="decimal-pad" maxLength={6} error={errors.height} />
              <Field label={t('onboarding.weight')} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" maxLength={6} error={errors.weight} />
            </>
          )}

          {step === 2 && (
            <>
              <Text style={styles.title}>{t('onboarding.activityTitle')}</Text>
              {ACTIVITIES.map((a) => (
                <OptionRow key={a} label={t(`enums.activity.${a}`)} selected={activity === a} onPress={() => setActivity(a)} />
              ))}
            </>
          )}

          {step === 3 && (
            <>
              <Text style={styles.title}>{t('onboarding.levelTitle')}</Text>
              {LEVELS.map((l) => (
                <OptionRow key={l} label={t(`enums.level.${l}`)} selected={level === l} onPress={() => setLevel(l)} />
              ))}
            </>
          )}

          {step === 4 && (
            <>
              <Text style={styles.title}>{t('onboarding.goalTitle')}</Text>
              {GOALS.map((g) => (
                <OptionRow key={g} label={t(`enums.goal.${g}`)} selected={goal === g} onPress={() => setGoal(g)} />
              ))}
            </>
          )}

          {step === 5 && (
            <>
              <Text style={styles.title}>{t('onboarding.healthTitle')}</Text>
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
          )}

          {step === 6 && macros && (
            <>
              <Text style={styles.title}>{t('onboarding.resultTitle')}</Text>
              <Card dark>
                <Text style={styles.kcal}>{macros.calories} <Text style={styles.kcalUnit}>{t('common.kcal')}</Text></Text>
                <View style={styles.macroRow}>
                  {([['protein', macros.protein], ['fat', macros.fat], ['carbs', macros.carbs]] as const).map(([k, v]) => (
                    <View key={k} style={styles.macro}>
                      <Text style={styles.macroValue}>{v} {t('common.g')}</Text>
                      <Text style={styles.macroLabel}>{t(`nutrition.${k}`)}</Text>
                    </View>
                  ))}
                  <View style={styles.macro}>
                    <Text style={styles.macroValue}>{(macros.waterMl / 1000).toFixed(1)} L</Text>
                    <Text style={styles.macroLabel}>{t('nutrition.water')}</Text>
                  </View>
                </View>
                <Text style={styles.bmr}>{t('nutrition.bmr')}: {macros.bmr} {t('common.kcal')}</Text>
              </Card>
              <Text style={styles.hint}>{t('onboarding.resultHint')}</Text>
              <Text style={styles.disclaimer}>{t('onboarding.disclaimer')}</Text>
            </>
          )}

          {errors.form ? <Text style={styles.formError}>{errors.form}</Text> : null}

          <View style={styles.actions}>
            {step > 0 ? (
              <Button title={t('common.back')} variant="secondary" onPress={() => setStep(step - 1)} style={{ flex: 1 }} />
            ) : null}
            <Button
              title={step === TOTAL_STEPS - 1 ? t('onboarding.finish') : t('common.next')}
              onPress={next}
              loading={saving}
              style={{ flex: 2 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, paddingBottom: spacing.xxl },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl },
  brandName: { fontSize: 24, fontWeight: '900', color: colors.text },
  brandTag: { color: colors.textSecondary },
  progressTrack: { height: 6, backgroundColor: colors.border, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: colors.accent },
  stepText: { color: colors.textSecondary, marginTop: spacing.sm, marginBottom: spacing.lg, fontSize: 13 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: spacing.lg },
  subTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginVertical: spacing.sm },
  hint: { color: colors.textSecondary, marginBottom: spacing.lg, marginTop: spacing.sm, lineHeight: 20 },
  check: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card, marginBottom: spacing.sm },
  checkOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  checkText: { fontSize: 16, fontWeight: '600', color: colors.text },
  kcal: { fontSize: 36, fontWeight: '900', color: colors.white },
  kcalUnit: { fontSize: 16, color: colors.heroMuted, fontWeight: '600' },
  macroRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg },
  macro: { alignItems: 'center' },
  macroValue: { color: colors.white, fontWeight: '800', fontSize: 16 },
  macroLabel: { color: colors.heroMuted, fontSize: 12, marginTop: 2 },
  bmr: { color: colors.heroMuted, marginTop: spacing.lg, fontSize: 13 },
  disclaimer: { color: colors.textSecondary, fontSize: 12, fontStyle: 'italic' },
  formError: { color: colors.danger, marginTop: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl },
});
