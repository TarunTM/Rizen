import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Inter_800ExtraBold } from '@expo-google-fonts/inter/800ExtraBold';
import { Inter_900Black } from '@expo-google-fonts/inter/900Black';
import { useFonts } from 'expo-font';
import { DarkTheme, Stack, ThemeProvider, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';

import { DatabaseError } from '@/components/DatabaseError';
import { PageError } from '@/components/PageError';
import { Splash } from '@/components/Splash';
import { useDatabaseSetup } from '@/db/useDatabaseSetup';
import { useAppLock } from '@/hooks/useAppLock';
import { useCloud } from '@/hooks/useCloud';
import { useCounting } from '@/hooks/useCounting';
import { useReminders } from '@/hooks/useReminders';
import { useRestAlarm } from '@/hooks/useRestAlarm';
import { useStepUpdates } from '@/hooks/useStepUpdates';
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
    primary: colors.text,
  },
};

/** The last safety net: for whatever breaks outside of a single page */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <PageError onRetry={retry} />;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_500Medium,
    Inter_700Bold,
    Inter_800ExtraBold,
    Inter_900Black,
  });

  const database = useDatabaseSetup();
  useRestAlarm();
  useReminders(database.status === 'ready');
  useStepUpdates(database.status === 'ready');
  useCloud(database.status === 'ready');
  useCounting();

  // If a font can't load, open anyway with the phone's font. A plain-looking app beats a stuck one.
  const fontsReady = fontsLoaded || fontError !== null;
  const lock = useAppLock();
  // Only the start waits for the lock. Later on, the screens stay in place.
  const [lockKnown, setLockKnown] = useState(false);
  if (!lockKnown && database.status === 'ready' && lock !== 'unknown') setLockKnown(true);
  const ready = fontsReady && (lockKnown || database.status === 'failed');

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
        <>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
            <Stack.Protected guard={lock === 'open'}>
              <Stack.Screen name="(app)" />
            </Stack.Protected>
            <Stack.Protected guard={lock === 'welcome'}>
              <Stack.Screen name="welcome" />
            </Stack.Protected>
            <Stack.Protected guard={lock === 'locked' || lock === 'unknown'}>
              <Stack.Screen name="sign-in" />
            </Stack.Protected>
          </Stack>
          <Splash />
        </>
      )}
    </ThemeProvider>
  );
}
