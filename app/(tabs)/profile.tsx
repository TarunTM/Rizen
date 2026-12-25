import { useRouter } from 'expo-router';

import { Button } from '@/components/Button';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function ProfileScreen() {
  const router = useRouter();

  return (
    <PlaceholderScreen title="Profile" question="Who am I over time?" phase={5}>
      {__DEV__ ? (
        <Button
          label="See the components"
          variant="secondary"
          onPress={() => router.push('/gallery')}
        />
      ) : null}
    </PlaceholderScreen>
  );
}
