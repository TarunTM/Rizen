import { useRouter } from 'expo-router';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { IconButton } from '@/components/IconButton';
import { Pressable } from '@/components/Pressable';
import { colors, size, spacing } from '@/theme';

type PageHeaderProps = {
  title: string;
  /** A big title next to a plain back arrow, as on Settings */
  large?: boolean;
  /** A round button on the right, for example the filter */
  action?: ReactNode;
};

/** Back button, title and room for one more button. */
export function PageHeader({ title, large = false, action }: PageHeaderProps) {
  const router = useRouter();

  // Without a page before this one (opened from a link), going back leads to Home.
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (large) {
    return (
      <View style={styles.largeHeader}>
        <Pressable
          role="button"
          aria-label="Back"
          onPress={goBack}
          style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
        >
          <ChevronLeft size={size.icon} color={colors.text} />
        </Pressable>
        <AppText variant="pageTitle" role="heading" numberOfLines={1} style={styles.largeTitle}>
          {title}
        </AppText>
        {action}
      </View>
    );
  }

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

/** From the edge of the button to its arrow */
const ARROW_PADDING = (size.tapTarget - size.icon) / 2;

const styles = StyleSheet.create({
  largeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  arrow: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    // The arrow, not the invisible frame around it, lines up with the content below.
    marginLeft: -ARROW_PADDING,
    marginRight: spacing.sm - ARROW_PADDING,
  },
  largeTitle: {
    flex: 1,
  },
  pressed: {
    opacity: 0.7,
  },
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
