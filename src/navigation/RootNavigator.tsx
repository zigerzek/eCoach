import React from 'react';
import { NavigationContainer, DefaultTheme, useNavigation } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Bot, CalendarDays, Dumbbell, House, User } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { CoachScreen } from '../screens/CoachScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProgramsScreen } from '../screens/ProgramsScreen';
import { ProgressScreen } from '../screens/ProgressScreen';
import { SessionReportScreen } from '../screens/SessionReportScreen';
import { WorkoutBuilderScreen } from '../screens/WorkoutBuilderScreen';
import { WorkoutPlayerScreen } from '../screens/WorkoutPlayerScreen';
import { useProfileStore } from '../store/profileStore';
import { colors } from '../theme/theme';
import type { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background, primary: colors.accent, card: colors.card, text: colors.text, border: colors.border },
};

function Tabs() {
  const { t } = useTranslation();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: { fontWeight: '700', fontSize: 11 },
        tabBarStyle: { borderTopColor: colors.border },
      }}
    >
      <Tab.Screen name="Home" component={DashboardScreen} options={{ title: t('tabs.home'), tabBarIcon: ({ color, size }) => <House color={color} size={size} /> }} />
      <Tab.Screen name="Programs" component={ProgramsScreen} options={{ title: t('tabs.programs'), tabBarIcon: ({ color, size }) => <Dumbbell color={color} size={size} /> }} />
      <Tab.Screen name="Progress" component={ProgressScreen} options={{ title: t('tabs.progress'), tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} /> }} />
      <Tab.Screen name="Coach" component={CoachScreen} options={{ title: t('tabs.coach'), tabBarIcon: ({ color, size }) => <Bot color={color} size={size} /> }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: t('tabs.profile'), tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }} />
    </Tab.Navigator>
  );
}

function EditProfileScreen() {
  const navigation = useNavigation();
  const profile = useProfileStore((s) => s.profile);
  return <OnboardingScreen initial={profile} onDone={() => navigation.goBack()} />;
}

export function RootNavigator() {
  const { t } = useTranslation();
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '800' },
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="WorkoutPlayer" component={WorkoutPlayerScreen} options={{ title: t('player.title'), gestureEnabled: false }} />
        <Stack.Screen name="WorkoutBuilder" component={WorkoutBuilderScreen} options={{ title: t('builder.title') }} />
        <Stack.Screen name="SessionReport" component={SessionReportScreen} options={{ title: t('report.title') }} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
