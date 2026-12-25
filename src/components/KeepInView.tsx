import { createContext, use, useCallback, useEffect, useRef, type ReactNode } from 'react';
import {
  ScrollView,
  View,
  type ScrollViewInstance,
  type StyleProp,
  type ViewInstance,
  type ViewStyle,
} from 'react-native';

import { spacing } from '@/theme';

/** Scrolls until this part of the list is visible. Returns a function that calls it off. */
type Show = (part: ViewInstance) => () => void;

const ShowContext = createContext<Show>(() => () => {});

/** Space between the part and the edge of the list */
const MARGIN = spacing.ms;
/** Until the list has its new size, for example after the keypad took away room */
const LAYOUT_MS = 60;

type KeepInViewListProps = { children: ReactNode; style?: StyleProp<ViewStyle> };

/** A scrolling list whose parts can ask to be seen, with `useKeepInView`. */
export function KeepInViewList({ children, style }: KeepInViewListProps) {
  const scroll = useRef<ScrollViewInstance>(null);
  const content = useRef<ViewInstance>(null);
  /** The part of the list you see now */
  const visible = useRef({ offset: 0, height: 0 });

  const show = useCallback<Show>((part) => {
    const timer = setTimeout(() => {
      if (!content.current) return;
      part.measureLayout(content.current, (_x, y, _width, height) => {
        const { offset, height: room } = visible.current;
        const atTop = y - MARGIN;
        const atBottom = y + height + MARGIN - room;
        // As little as possible. If it doesn't fit, its beginning counts.
        const target =
          atBottom > atTop ? atTop : Math.min(Math.max(offset, atBottom), atTop);
        if (target !== offset) {
          scroll.current?.scrollTo({ y: Math.max(target, 0), animated: true });
        }
      });
    }, LAYOUT_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ShowContext value={show}>
      <ScrollView
        ref={scroll}
        onLayout={({ nativeEvent }) => {
          visible.current.height = nativeEvent.layout.height;
        }}
        onScroll={({ nativeEvent }) => {
          visible.current.offset = nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
      >
        <View ref={content} style={style}>
          {children}
        </View>
      </ScrollView>
    </ShowContext>
  );
}

/** Put the ref on a View. As soon as `active` turns true, the list scrolls to it. */
export function useKeepInView(active: boolean) {
  const show = use(ShowContext);
  const ref = useRef<ViewInstance>(null);

  useEffect(() => {
    if (active && ref.current) return show(ref.current);
  }, [active, show]);

  return ref;
}
