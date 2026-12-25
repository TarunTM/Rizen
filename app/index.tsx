import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';

export default function Index() {
  return (
    <Screen>
      <AppText variant="display">Rise.</AppText>
      <AppText color="textSecondary">Log sets, reps and weight.</AppText>
    </Screen>
  );
}
