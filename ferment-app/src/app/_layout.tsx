import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { ChambersProvider } from '@/lib/chambers';
import { CulturesProvider } from '@/lib/cultures';
import { RecipesProvider } from '@/lib/recipes';
import { StoreProvider } from '@/lib/store';

/** Everything kept on the phone: batches, recipes, cultures and chambers. */
function DataProviders({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <RecipesProvider>
        <CulturesProvider>
          <ChambersProvider>{children}</ChambersProvider>
        </CulturesProvider>
      </RecipesProvider>
    </StoreProvider>
  );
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
    <DataProviders>
      <ThemeProvider value={theme}>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="batch/new" options={{ title: 'New ferment', presentation: 'modal' }} />
          <Stack.Screen name="batch/[id]/index" options={{ title: 'Ferment' }} />
          <Stack.Screen name="batch/[id]/edit" options={{ title: 'Edit ferment', presentation: 'modal' }} />
          <Stack.Screen name="recipe/new" options={{ title: 'New recipe', presentation: 'modal' }} />
          <Stack.Screen name="recipe/[id]/index" options={{ title: 'Recipe' }} />
          <Stack.Screen name="recipe/[id]/edit" options={{ title: 'Edit recipe', presentation: 'modal' }} />
          <Stack.Screen name="tools/calculators" options={{ title: 'Calculators' }} />
          <Stack.Screen name="tools/stats" options={{ title: 'Stats' }} />
          <Stack.Screen name="culture/[id]" options={{ title: 'Culture' }} />
          <Stack.Screen name="chamber/[id]" options={{ title: 'Chamber' }} />
        </Stack>
      </ThemeProvider>
    </DataProviders>
  );
}
