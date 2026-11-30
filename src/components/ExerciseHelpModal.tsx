import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Dumbbell, Pause, Play, TriangleAlert, UserRound, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useProfileStore } from '../store/profileStore';
import { useSettingsStore } from '../store/settingsStore';
import { useExerciseLookup } from '../store/usePrograms';
import { colors, radius, spacing } from '../theme/theme';
import { ExerciseMannequin } from './mannequin/ExerciseMannequin';
import { Badge } from './ui';

type Tab = 'technique' | 'health';

export function ExerciseHelpModal({ exerciseId, onClose }: { exerciseId: string | null; onClose: () => void }) {
  const { t } = useTranslation();
  const lang = useSettingsStore((s) => s.language);
  const healthIssues = useProfileStore((s) => s.profile?.healthIssues ?? []);
  const lookup = useExerciseLookup();
  const [tab, setTab] = useState<Tab>('technique');
  const [paused, setPaused] = useState(false);
  const { width } = useWindowDimensions();
  const exercise = exerciseId ? lookup(exerciseId) : undefined;
  const animSize = Math.min(width - spacing.xl * 2, 320);

  const relevant = exercise?.contraindications.filter((c) => healthIssues.includes(c)) ?? [];
  const items = exercise ? (tab === 'technique' ? exercise.technique[lang] : exercise.health[lang]) : [];

  return (
    <Modal visible={!!exercise} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {exercise ? (
            <>
              <View style={styles.header}>
                <Text style={styles.title} numberOfLines={2}>{exercise.name[lang]}</Text>
                <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.close')} hitSlop={12}>
                  <X size={24} color={colors.text} />
                </Pressable>
              </View>
              <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }}>
                {exercise.animation ? (
                  <View style={styles.animCard}>
                    <ExerciseMannequin spec={exercise.animation} muscles={exercise.muscles} size={animSize} paused={paused} />
                    <Pressable
                      style={styles.playBtn}
                      onPress={() => setPaused((p) => !p)}
                      accessibilityRole="button"
                      accessibilityLabel={paused ? t('help.play') : t('help.pause')}
                    >
                      {paused ? <Play size={18} color={colors.white} /> : <Pause size={18} color={colors.white} />}
                    </Pressable>
                  </View>
                ) : (
                  <View style={[styles.animCard, styles.noAnim]}>
                    <Dumbbell size={40} color={colors.accent} />
                    <Text style={styles.noAnimText}>{t('help.noAnimation')}</Text>
                  </View>
                )}

                <Text style={styles.section}>{t('help.target')}</Text>
                <View style={styles.badges}>
                  {exercise.muscles.map((m) => <Badge key={m} label={t(`enums.muscles.${m}`)} />)}
                </View>

                {relevant.length > 0 ? (
                  <View style={styles.warning}>
                    <TriangleAlert size={18} color="#B45309" />
                    <Text style={styles.warningText}>
                      {t('help.caution', { issues: relevant.map((r) => t(`enums.health.${r}`)).join(', ') })}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.tabs}>
                  {(['technique', 'health'] as Tab[]).map((k) => (
                    <Pressable
                      key={k}
                      onPress={() => setTab(k)}
                      style={[styles.tab, tab === k && styles.tabActive]}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: tab === k }}
                    >
                      <Text style={[styles.tabText, tab === k && styles.tabTextActive]}>{t(`help.${k}`)}</Text>
                    </Pressable>
                  ))}
                </View>

                {items.length === 0 ? <Text style={styles.empty}>{t('help.noInfo')}</Text> : null}
                {items.map((line, i) => (
                  <View key={i} style={styles.item}>
                    <View style={styles.num}><Text style={styles.numText}>{i + 1}</Text></View>
                    <Text style={styles.itemText}>{line}</Text>
                  </View>
                ))}

                {/* Нагадування в кожному описі */}
                <View style={styles.trainer}>
                  <UserRound size={20} color={colors.accent} />
                  <Text style={styles.trainerText}>{t('help.trainerNote')}</Text>
                </View>
              </ScrollView>
            </>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.background, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, maxHeight: '92%' },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.md, marginBottom: spacing.md },
  title: { flex: 1, fontSize: 20, fontWeight: '800', color: colors.text },
  animCard: { backgroundColor: colors.card, borderRadius: radius.lg, alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  noAnim: { paddingVertical: spacing.xxl, gap: spacing.sm },
  noAnimText: { color: colors.textSecondary, fontWeight: '600' },
  playBtn: { position: 'absolute', right: spacing.md, bottom: spacing.md, backgroundColor: colors.accent, borderRadius: 20, padding: 10 },
  section: { fontSize: 14, fontWeight: '700', color: colors.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  warning: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', backgroundColor: '#FEF3C7', borderRadius: radius.md, padding: spacing.md, marginTop: spacing.md },
  warningText: { flex: 1, color: '#92400E', fontWeight: '600' },
  tabs: { flexDirection: 'row', backgroundColor: colors.border, borderRadius: radius.md, padding: 3, marginTop: spacing.lg, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 10, borderRadius: radius.sm, alignItems: 'center' },
  tabActive: { backgroundColor: colors.card },
  tabText: { fontWeight: '600', color: colors.textSecondary },
  tabTextActive: { color: colors.accent },
  empty: { color: colors.textSecondary, marginBottom: spacing.md },
  item: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  num: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' },
  numText: { color: colors.accent, fontWeight: '800', fontSize: 12 },
  itemText: { flex: 1, fontSize: 15, lineHeight: 22, color: colors.text },
  trainer: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', backgroundColor: colors.accentSoft, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.sm },
  trainerText: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 20, fontWeight: '600' },
});
