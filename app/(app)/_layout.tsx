import { Stack } from 'expo-router';

import { colors } from '@/theme';

/** Everything you see once you are signed in. The lock itself is in app/_layout.tsx. */
export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Protected guard={__DEV__}>
        <Stack.Screen name="gallery" />
      </Stack.Protected>
    </Stack>
  );
}
