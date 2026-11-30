import type { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  Home: undefined;
  Programs: undefined;
  Progress: undefined;
  Coach: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  WorkoutPlayer: { programId: string; dayIndex: number };
  WorkoutBuilder: { programId?: string } | undefined;
  SessionReport: { sessionId: string };
  EditProfile: undefined;
};

declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
