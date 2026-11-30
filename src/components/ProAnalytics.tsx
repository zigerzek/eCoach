import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BarChart3, Crown, Lock, Search, TrendingUp, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../store/settingsStore';
import { useSubscriptionStore } from '../store/subscriptionStore';
import { useExerciseLookup } from '../store/usePrograms';
import { useWorkoutStore } from '../store/workoutStore';
import { colors, radius, spacing } from '../theme/theme';
import { parseIsoDate } from '../utils/date';
import { exerciseHistory, historyStatus, trackedExercises, weeklyVolume } from '../utils/progression';
import { BarChart, LineChart } from './charts';
import { ProPaywallModal } from './ProPaywallModal';
import { Button, Card, Chip } from './ui';

const shortDate = (iso: string) => {
  const d = parseIsoDate(iso);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const kgShort = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}т` : String(v));

/** Графіки прогресу: тоннаж за тижнями та прогрес у вправах (ЄТренер PRO) */
export function ProAnalytics() {
  const { t } = useTranslation();
  const isPro = useSubscriptionStore((s) => s.isPro);
  const [paywall, setPaywall] = useState(false);

  return (
    <>
      <View style={styles.header}>
        <Text style={styles.section}>{t('analytics.title')}</Text>
        <View style={styles.proTag}>
          <Crown size={12} color={colors.warning} />
          <Text style={styles.proTagText}>PRO</Text>
        </View>
      </View>
      {isPro ? <Charts /> : (
        <Card style={styles.locked}>
          <View style={styles.fakeBars}>
            {[30, 45, 38, 60, 52, 70, 64, 85].map((h, i) => <View key={i} style={[styles.fakeBar, { height: h }]} />)}
          </View>
          <View style={styles.lockRow}>
            <Lock size={18} color={colors.accent} />
            <Text style={styles.lockTitle}>{t('analytics.lockedTitle')}</Text>
          </View>
          <Text style={styles.lockText}>{t('analytics.lockedText')}</Text>
          <Button title={t('programs.unlock')} icon={<Crown size={16} color={colors.white} />} onPress={() => setPaywall(true)} style={{ marginTop: spacing.md }} />
        </Card>
      )}
      <ProPaywallModal visible={paywall} onClose={() => setPaywall(false)} subtitle={t('analytics.paywall')} />
    </>
  );
}

function Charts() {
  const { t } = useTranslation();
  const lang = useSettingsStore((s) => s.language);
  const sessions = useWorkoutStore((s) => s.sessions);
  const lookup = useExerciseLookup();

  const weeks = useMemo(() => weeklyVolume(sessions), [sessions]);
  const tracked = useMemo(() => trackedExercises(sessions).filter((id) => lookup(id)), [sessions, lookup]);
  const status = useMemo(() => historyStatus(sessions), [sessions]);
  const [picked, setPicked] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  // Пошук за назвою українською та англійською, без урахування регістру
  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    if (!q) return tracked;
    return tracked.filter((id) => {
      const name = lookup(id)?.name;
      return !!name && (name.uk.toLocaleLowerCase().includes(q) || name.en.toLocaleLowerCase().includes(q));
    });
  }, [tracked, query, lookup]);
  const exerciseId = picked && visible.includes(picked) ? picked : visible[0];
  const history = useMemo(() => (exerciseId ? exerciseHistory(exerciseId, sessions).slice(-12) : []), [exerciseId, sessions]);

  // На початку тижня ще немає тренувань — показуємо минулий тиждень, щоб не було «0 кг, −100 %»
  const focusIdx = weeks[weeks.length - 1].workouts > 0 ? weeks.length - 1 : weeks.length - 2;
  const focus = weeks[focusIdx];
  const prevWeek = weeks[focusIdx - 1];
  const diff = prevWeek && prevWeek.volume > 0 ? Math.round(((focus.volume - prevWeek.volume) / prevWeek.volume) * 100) : null;

  const first = history[0];
  const last = history[history.length - 1];
  const best = history.reduce<(typeof history)[number] | undefined>((a, b) => (!a || b.e1rm > a.e1rm ? b : a), undefined);
  const gain = first && last ? Math.round((last.topWeight - first.topWeight) * 10) / 10 : 0;

  return (
    <>
      <Card style={styles.card}>
        <View style={styles.cardHead}>
          <BarChart3 size={18} color={colors.accent} />
          <Text style={styles.cardTitle}>{t('analytics.volume')}</Text>
        </View>
        <Text style={styles.big}>
          {focus.volume.toLocaleString(lang === 'uk' ? 'uk-UA' : 'en-GB')} <Text style={styles.unit}>{t('common.kg')}</Text>
        </Text>
        <Text style={styles.meta}>
          {t(focusIdx === weeks.length - 1 ? 'analytics.thisWeek' : 'analytics.lastWeek', { count: focus.workouts })}
          {diff !== null ? ` · ${diff >= 0 ? '+' : ''}${diff}% ${t('analytics.vsPrev')}` : ''}
        </Text>
        <BarChart values={weeks.map((w) => w.volume)} labels={weeks.map((w) => shortDate(w.week))} format={kgShort} highlight={focusIdx} />
      </Card>

      <Card style={styles.card}>
        <View style={styles.cardHead}>
          <TrendingUp size={18} color={colors.accent} />
          <Text style={styles.cardTitle}>{t('analytics.exercise')}</Text>
        </View>
        {tracked.length === 0 ? (
          <Text style={styles.meta}>{t('analytics.noData')}</Text>
        ) : (
          <>
            <View style={styles.search}>
              <Search size={16} color={colors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                value={query}
                onChangeText={(v) => setQuery(v.slice(0, 40))}
                placeholder={t('analytics.search', { count: tracked.length })}
                placeholderTextColor={colors.textSecondary}
                autoCorrect={false}
                returnKeyType="search"
                accessibilityLabel={t('analytics.searchLabel')}
              />
              {query ? (
                <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('common.close')}>
                  <X size={16} color={colors.textSecondary} />
                </Pressable>
              ) : null}
            </View>
            {visible.length === 0 ? (
              <Text style={styles.meta}>{t('picker.noResults')}</Text>
            ) : (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
                  {visible.map((id) => (
                    <Chip key={id} label={lookup(id)?.name[lang] ?? id} selected={id === exerciseId} onPress={() => setPicked(id)} />
                  ))}
                </ScrollView>
                <LineChart values={history.map((h) => h.topWeight)} labels={history.map((h) => shortDate(h.date))} format={(v) => `${v}`} />
                <View style={styles.statsRow}>
                  <Stat label={t('analytics.best')} value={best ? `${best.topWeight} × ${best.reps}` : '—'} />
                  <Stat label={t('analytics.e1rm')} value={best ? `${best.e1rm} ${t('common.kg')}` : '—'} />
                  <Stat label={t('analytics.gain')} value={`${gain > 0 ? '+' : ''}${gain} ${t('common.kg')}`} tone={gain > 0 ? colors.success : gain < 0 ? colors.warning : colors.text} />
                </View>
              </>
            )}
          </>
        )}
      </Card>

      {!status.ready ? (
        <Text style={styles.note}>{t('analytics.recSoon', { days: status.daysLeft })}</Text>
      ) : null}
    </>
  );
}

function Stat({ label, value, tone = colors.text }: { label: string; value: string; tone?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color: tone }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing.sm },
  section: { fontSize: 18, fontWeight: '800', color: colors.text },
  proTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.hero, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  proTagText: { color: colors.white, fontWeight: '800', fontSize: 11 },
  card: { marginBottom: spacing.md },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  cardTitle: { fontWeight: '800', color: colors.text, fontSize: 15 },
  big: { fontSize: 28, fontWeight: '900', color: colors.text, marginTop: spacing.sm },
  unit: { fontSize: 15, color: colors.textSecondary, fontWeight: '700' },
  meta: { color: colors.textSecondary, fontSize: 13, marginTop: 2, marginBottom: spacing.sm },
  chips: { gap: spacing.sm, paddingVertical: spacing.sm },
  search: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md, backgroundColor: colors.background, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md },
  searchInput: { flex: 1, minWidth: 0, paddingVertical: 10, fontSize: 15, color: colors.text },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  stat: { flex: 1, backgroundColor: colors.background, borderRadius: radius.md, padding: spacing.sm },
  statValue: { fontWeight: '800', fontSize: 15 },
  statLabel: { color: colors.textSecondary, fontSize: 11, marginTop: 2 },
  note: { color: colors.textSecondary, fontSize: 13, marginBottom: spacing.sm },
  locked: { overflow: 'hidden' },
  fakeBars: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 90, opacity: 0.25, marginBottom: spacing.md },
  fakeBar: { width: 22, borderRadius: 5, backgroundColor: colors.accent },
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  lockTitle: { fontWeight: '800', color: colors.text, fontSize: 16, flex: 1 },
  lockText: { color: colors.textSecondary, fontSize: 13, lineHeight: 19, marginTop: spacing.xs },
});
