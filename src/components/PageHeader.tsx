import { useRouter } from 'expo-router';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { IconButton } from '@/components/IconButton';
import { size, spacing } from '@/theme';

type PageHeaderProps = {
  title: string;
  /** A round button on the right, for example the filter */
  action?: ReactNode;
};

/** Back button, centred title and room for one more button. */
export function PageHeader({ title, action }: PageHeaderProps) {
  const router = useRouter();

  // Without a page before this one (opened from a link), going back leads to Home.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={styles.header}>
      <View style={styles.side}>
        <IconButton icon={ChevronLeft} label="Back" onPress={goBack} />
      </View>
      <AppText variant="heading" role="heading" numberOfLines={1} style={styles.title}>
        {title}
      </AppText>
      <View style={styles.side}>{action}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  // Both sides are equally wide, so the title stays in the centre.
  side: {
    width: size.roundButton,
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
});
