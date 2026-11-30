import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Check } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { ExerciseHelpModal } from '../components/ExerciseHelpModal';
import { ProPaywallModal } from '../components/ProPaywallModal';
import { Badge, Button, Field } from '../components/ui';
import { EXERCISE_LIST, type ExerciseId } from '../data/exercises';
import { firstErrorCode, programNameSchema } from '../security/validation';
import { useProfileStore } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { FREE_CUSTOM_PROGRAMS, useSubscriptionStore } from '../store/subscriptionStore';
import { useWorkoutStore } from '../store/workoutStore';
import { colors, radius, spacing } from '../theme/theme';
import { makeId } from '../utils/date';
import { prescribe } from '../utils/workoutPlan';

export function WorkoutBuilderScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const lang = useSettingsStore((s) => s.language);
  const profile = useProfileStore((s) => s.profile);
  const isPro = useSubscriptionStore((s) => s.isPro);
  const programs = useWorkoutStore((s) => s.customPrograms);
  const addProgram = useWorkoutStore((s) => s.addProgram);

  const [name, setName] = useState('');
  const [selected, setSelected] = useState<ExerciseId[]>([]);
  const [error, setError] = useState<string | undefined>();
  const [helpId, setHelpId] = useState<string | null>(null);
  const [paywall, setPaywall] = useState(false);

  const limitReached = !isPro && programs.length >= FREE_CUSTOM_PROGRAMS;

  const toggle = (id: ExerciseId) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 15 ? [...prev, id] : prev));

  const save = async () => {
    if (limitReached) {
      setPaywall(true);
      return;
    }
    const parsedName = programNameSchema.safeParse(name);
    if (!parsedName.success) {
      setError(t(`errors.${firstErrorCode(parsedName.error)}`));
      return;
    }
    if (selected.length === 0 || !profile) {
      setError(t('errors.builder_empty'));
      return;
    }
    await addProgram({
      id: makeId('prog'),
      name: parsedName.data,
      isCustom: true,
      days: [{
        id: 'day1',
        title: t('builder.myDay'),
        exercises: selected.map((id) => {
          const ex = EXERCISE_LIST.find((e) => e.id === id)!;
          return { exerciseId: id, ...prescribe(ex, profile) };
        }),
      }],
    });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {!isPro ? <Text style={styles.limit}>{t('builder.limit')} ({programs.length}/{FREE_CUSTOM_PROGRAMS})</Text> : null}
        <Field
          label={t('builder.name')} placeholder={t('builder.namePlaceholder')} value={name}
          onChangeText={(v) => { setName(v); setError(undefined); }} maxLength={40} error={error}
        />
        <View style={styles.row}>
          <Text style={styles.section}>{t('builder.pick')}</Text>
          <Badge label={t('builder.selected', { count: selected.length })} />
        </View>
        {EXERCISE_LIST.map((ex) => {
          const on = selected.includes(ex.id);
          const risky = profile ? ex.contraindications.some((c) => profile.healthIssues.includes(c)) : false;
          return (
            <Pressable
              key={ex.id}
              onPress={() => toggle(ex.id)}
              style={[styles.item, on && styles.itemOn]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
            >
              <View style={[styles.box, on && styles.boxOn]}>{on ? <Check size={14} color={colors.white} /> : null}</View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{ex.name[lang]}</Text>
                <Text style={styles.muscles}>{ex.muscles.map((m) => t(`enums.muscles.${m}`)).join(', ')}</Text>
                {risky ? <Text style={styles.risky}>⚠ {ex.contraindications.map((c) => t(`enums.health.${c}`)).join(', ')}</Text> : null}
              </View>
              <Pressable style={styles.help} onPress={() => setHelpId(ex.id)} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('help.technique')}>
                <Text style={styles.helpText}>?</Text>
              </Pressable>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={styles.footer}>
        <Button title={t('builder.save')} onPress={save} />
      </View>
      <ExerciseHelpModal exerciseId={helpId} onClose={() => setHelpId(null)} />
      <ProPaywallModal visible={paywall} onClose={() => setPaywall(false)} subtitle={t('builder.limit')} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 100 },
  limit: { color: '#B45309', backgroundColor: '#FEF3C7', padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.lg, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  section: { fontSize: 18, fontWeight: '800', color: colors.text },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.card, padding: spacing.md, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, marginBottom: spacing.sm },
  itemOn: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  muscles: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  risky: { fontSize: 12, color: '#B45309', marginTop: 2 },
  help: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  helpText: { color: colors.white, fontWeight: '900', fontSize: 16 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: spacing.lg, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.border },
});
