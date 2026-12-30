import type { LucideIcon } from 'lucide-react-native';
import EllipsisVertical from 'lucide-react-native/icons/ellipsis-vertical';
import { useRef, useState, type ComponentRef } from 'react';
import { Modal, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { IconButton } from '@/components/IconButton';
import { Pressable } from '@/components/Pressable';
import { colors, glass, radius, shadow, size, spacing } from '@/theme';

type MoreMenuProps = {
  /** What screen readers say */
  label: string;
  items: { label: string; icon: LucideIcon; onPress: () => void }[];
};

/** Three dots in a header. They open a small menu right below them. */
export function MoreMenu({ label, items }: MoreMenuProps) {
  const button = useRef<ComponentRef<typeof View>>(null);
  const { width } = useWindowDimensions();
  /** Where the button is on the screen, while the menu is open */
  const [place, setPlace] = useState<{ top: number; right: number } | null>(null);

  const open = () =>
    button.current?.measure((_x, _y, buttonWidth, _height, pageX, pageY) =>
      setPlace({ top: pageY, right: width - pageX - buttonWidth }),
    );
  const close = () => setPlace(null);

  return (
    <View ref={button} collapsable={false}>
      <IconButton icon={EllipsisVertical} label={label} onPress={open} />
      <Modal
        visible={place !== null}
        onRequestClose={close}
        animationType="fade"
        transparent
        statusBarTranslucent
        navigationBarTranslucent
      >
        <Pressable role="button" aria-label="Close" onPress={close} style={styles.outside} />
        <View style={[styles.place, place]}>
          {/* The same button once more: the page behind the menu is dark. */}
          <IconButton icon={EllipsisVertical} label="Close" onPress={close} />
          <View role="menu" style={styles.menu}>
            {items.map(({ label: name, icon: Icon, onPress }) => (
              <Pressable
                key={name}
                role="menuitem"
                onPress={() => {
                  close();
                  onPress();
                }}
                style={({ pressed }) => [styles.item, pressed && styles.pressed]}
              >
                <Icon size={size.iconMedium} color={colors.text} />
                <AppText variant="bodyStrong">{name}</AppText>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const MENU_WIDTH = 210;

const styles = StyleSheet.create({
  outside: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.backdrop,
  },
  place: {
    position: 'absolute',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  menu: {
    ...glass.sheet,
    minWidth: MENU_WIDTH,
    padding: 6,
    borderRadius: radius.small,
    boxShadow: shadow.menu,
  },
  item: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.ms,
    paddingHorizontal: 14,
    borderRadius: radius.picture,
  },
  pressed: {
    backgroundColor: colors.fill,
  },
});
