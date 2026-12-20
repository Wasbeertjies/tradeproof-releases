import * as Notifications from 'expo-notifications';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { StoreProvider } from '@/lib/store';

function useNotificationTaps() {
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = response?.notification.request.content.data?.url;
    if (typeof url === 'string') router.push(url as never);
  }, [response]);
}

function NotificationTaps() {
  useNotificationTaps();
  return null;
}

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: { ...base.colors, primary: c.tint, background: c.background, card: c.card, text: c.text, border: c.border },
  };

  return (
    <StoreProvider>
      <ThemeProvider value={theme}>
        {Platform.OS !== 'web' ? <NotificationTaps /> : null}
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="batch/new" options={{ title: 'New batch', presentation: 'modal' }} />
          <Stack.Screen name="batch/[id]/index" options={{ title: 'Batch' }} />
          <Stack.Screen name="batch/[id]/edit" options={{ title: 'Edit batch', presentation: 'modal' }} />
          <Stack.Screen name="guide/[slug]" options={{ title: 'Guide' }} />
          <Stack.Screen name="labels" options={{ title: 'Print labels' }} />
        </Stack>
      </ThemeProvider>
    </StoreProvider>
  );
}
