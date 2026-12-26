import ChevronDown from 'lucide-react-native/icons/chevron-down';
import Delete from 'lucide-react-native/icons/delete';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { useBackButton } from '@/hooks/useBackButton';
import { stepOf } from '@/lib/keypad';
import {
  closeKeypad,
  pressDelete,
  pressKey,
  pressNext,
  pressStep,
  type Editing,
} from '@/stores/logger';
import { useUnits } from '@/stores/units';
import { colors, radius, size, spacing } from '@/theme';

type KeypadProps = {
  field: Editing['field'];
  /** The set is already ticked: the last key only closes the keypad. */
  done: boolean;
};

/**
 * Our own number keys instead of the phone's keyboard: bigger, always in the same place, and with
 * room for + and −. "Next" goes from weight to reps, then ticks the set.
 */
export function Keypad({ field, done }: KeypadProps) {
  useBackButton(true, closeKeypad);

  const step = stepOf(field, useUnits());
  const nextLabel = field === 'weight' ? 'Next' : done ? 'OK' : 'Done';

  return (
    <View style={styles.pad}>
      <View style={styles.row}>
        <Digits keys="123" />
        <Key label={`Add ${step}`} onPress={() => pressStep(1)} tone="step">
          <AppText variant="heading" color="primary">
            +{step}
          </AppText>
        </Key>
      </View>
      <View style={styles.row}>
        <Digits keys="456" />
        <Key label={`Take off ${step}`} onPress={() => pressStep(-1)} tone="step">
          <AppText variant="heading" color="primary">
            −{step}
          </AppText>
        </Key>
      </View>
      <View style={styles.row}>
        <Digits keys="789" />
        <Key label="Delete" onPress={pressDelete} tone="step">
          <Delete size={size.icon} color={colors.text} />
        </Key>
      </View>
      <View style={styles.row}>
        {field === 'weight' ? <Digits keys="." /> : <View style={styles.key} />}
        <Digits keys="0" />
        <Key label="Close the keypad" onPress={closeKeypad} tone="plain">
          <ChevronDown size={size.icon} color={colors.textSecondary} />
        </Key>
        <Key label={nextLabel} onPress={pressNext} tone="main">
          <AppText variant="cardTitle" color="onPrimary">
            {nextLabel}
          </AppText>
        </Key>
      </View>
    </View>
  );
}

function Digits({ keys }: { keys: string }) {
  return [...keys].map((key) => (
    <Key key={key} label={key === '.' ? 'Point' : key} onPress={() => pressKey(key)}>
      <AppText variant="title">{key}</AppText>
    </Key>
  ));
}

type KeyProps = {
  label: string;
  onPress: () => void;
  tone?: 'digit' | 'step' | 'plain' | 'main';
  children: ReactNode;
};

/** Screen readers don't press a key, they "activate" it. */
const ACTIVATE = [{ name: 'activate' }];

function Key({ label, onPress, tone = 'digit', children }: KeyProps) {
  return (
    <Pressable
      repeat="keypad"
      role="button"
      aria-label={label}
      // Reacts when the finger lands, like a keyboard, not when it lifts.
      onPressIn={onPress}
      accessibilityActions={ACTIVATE}
      onAccessibilityAction={onPress}
      style={({ pressed }) => [styles.key, styles[tone], pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pad: {
    gap: spacing.sm,
    padding: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.navBar,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  key: {
    flex: 1,
    height: size.keypadKeyHeight,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.option,
  },
  digit: {
    backgroundColor: colors.surface2,
  },
  step: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  plain: {},
  main: {
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.6,
  },
});
