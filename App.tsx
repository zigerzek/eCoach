import './src/i18n';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BrandLogo } from './src/components/BrandLogo';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { RootNavigator } from './src/navigation/RootNavigator';
import { LockScreen } from './src/screens/LockScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { useProfileStore } from './src/store/profileStore';
import { useSettingsStore } from './src/store/settingsStore';
import { useSubscriptionStore } from './src/store/subscriptionStore';
import { useWorkoutStore } from './src/store/workoutStore';
import { colors } from './src/theme/theme';

const LOCK_AFTER_BACKGROUND_MS = 30_000;

function AppContent() {
  const [ready, setReady] = useState(false);
  const profile = useProfileStore((s) => s.profile);
  const locked = useSettingsStore((s) => s.locked);
  const language = useSettingsStore((s) => s.language);
  const backgroundSince = useRef<number | null>(null);

  useEffect(() => {
    // Offline-first: усе читається з локальних сховищ, мережа не потрібна.
    void Promise.all([
      useSettingsStore.getState().load(),
      useProfileStore.getState().load(),
      useSubscriptionStore.getState().load(),
      useWorkoutStore.getState().load(),
    ]).finally(() => setReady(true));
  }, []);

  useEffect(() => {
    // Повторне блокування, якщо застосунок довго був у фоні
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') backgroundSince.current = Date.now();
      if (state === 'active' && backgroundSince.current) {
        if (Date.now() - backgroundSince.current > LOCK_AFTER_BACKGROUND_MS) useSettingsStore.getState().lock();
        backgroundSince.current = null;
      }
    });
    return () => sub.remove();
  }, []);

  if (!ready) {
    return (
      <View style={styles.splash}>
        <BrandLogo size={96} language={language} bordered={false} />
        <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} />
      </View>
    );
  }
  if (locked) return <LockScreen />;
  if (!profile) return <OnboardingScreen />;
  return <RootNavigator />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <StatusBar style="dark" />
        <AppContent />
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
});
