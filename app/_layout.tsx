import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { DatabaseError } from '@/components/DatabaseError';
import { useDatabaseSetup } from '@/db/useDatabaseSetup';
import { colors } from '@/theme';

// Keep the splash screen up until the app can draw itself properly.
SplashScreen.preventAutoHideAsync();

// Two layers sit behind our screens: the phone's own root view and the navigator.
// Both default to other colours and would flash while a screen opens.
SystemUI.setBackgroundColorAsync(colors.bg);
const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.bg,
    card: colors.bg,
    border: colors.border,
    text: colors.text,
    primary: colors.primary,
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const database = useDatabaseSetup();

  // If a font can't load, open anyway with the phone's font. A plain-looking app beats a stuck one.
  const fontsReady = fontsLoaded || fontError !== null;
  const ready = fontsReady && database.status !== 'loading';

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style="light" />
      {database.status === 'failed' ? (
        <DatabaseError onRetry={database.retry} />
      ) : (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
          <Stack.Protected guard={__DEV__}>
            <Stack.Screen name="gallery" />
          </Stack.Protected>
        </Stack>
      )}
    </ThemeProvider>
  );
}
