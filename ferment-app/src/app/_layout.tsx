import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';
import { RecipesProvider } from '@/lib/recipes';
import { StoreProvider } from '@/lib/store';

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
      <RecipesProvider>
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
          </Stack>
        </ThemeProvider>
      </RecipesProvider>
    </StoreProvider>
  );
}
