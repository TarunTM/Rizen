import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, typography, type ColorToken, type TextVariant } from '@/theme';

type AppTextProps = TextProps & {
  variant?: TextVariant;
  color?: ColorToken;
};

/** All text in the app. It only accepts our tokens, so sizes and colours can't drift. */
export function AppText({ variant = 'body', color = 'text', style, ...rest }: AppTextProps) {
  return (
    <Text style={[styles.base, typography[variant], { color: colors[color] }, style]} {...rest} />
  );
}

const styles = StyleSheet.create({
  base: {
    // Android adds extra space above and below text, which pushes labels off-centre in buttons.
    includeFontPadding: false,
  },
});
