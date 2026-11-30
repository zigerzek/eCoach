import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export type BiometricAvailability = 'available' | 'no_hardware' | 'not_enrolled' | 'unsupported';

export async function getBiometricAvailability(): Promise<BiometricAvailability> {
  if (Platform.OS === 'web') return 'unsupported';
  try {
    if (!(await LocalAuthentication.hasHardwareAsync())) return 'no_hardware';
    // Немає біометрії — дозволяємо PIN/графічний ключ пристрою як запасний варіант.
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    const level = await LocalAuthentication.getEnrolledLevelAsync();
    if (!enrolled && level === LocalAuthentication.SecurityLevel.NONE) return 'not_enrolled';
    return 'available';
  } catch {
    return 'unsupported';
  }
}

export async function authenticate(promptMessage: string, cancelLabel: string): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel,
      disableDeviceFallback: false, // дозволяє вхід PIN-кодом пристрою
    });
    return result.success;
  } catch {
    return false;
  }
}
