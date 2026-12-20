import { Alert, Platform } from 'react-native';

export function notify(title: string, message: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

/** Yes/no confirmation. Resolves true when the user picks the action. */
export function confirmAction(title: string, message: string, action: string, destructive = false): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: action, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
    ]),
  );
}

/** Choice between options; resolves the chosen index, or null on cancel. */
export function choose(title: string, message: string, options: string[]): Promise<number | null> {
  if (Platform.OS === 'web') {
    const answer = window.prompt(`${title}\n\n${message}\n\n${options.map((o, i) => `${i + 1}. ${o}`).join('\n')}`, '1');
    const n = answer ? parseInt(answer, 10) - 1 : NaN;
    return Promise.resolve(n >= 0 && n < options.length ? n : null);
  }
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      ...options.map((text, i) => ({ text, onPress: () => resolve(i) })),
      { text: 'Cancel', style: 'cancel' as const, onPress: () => resolve(null) },
    ]),
  );
}

export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}
