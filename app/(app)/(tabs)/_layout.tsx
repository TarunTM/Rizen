import { BlurTargetView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import Users from 'lucide-react-native/icons/users';
import { useCallback, useEffect, useState, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getGroupByCode } from '@/cloud/group';
import { forgetInvite, useInvite } from '@/cloud/invite';
import type { GlassTarget } from '@/components/FloatingGlass';
import { NavigationHeight } from '@/components/NavigationHeight';
import { catchPageErrors } from '@/components/PageError';
import { ProfileTabIcon } from '@/components/ProfileTabIcon';
import { RecordSheet } from '@/components/RecordSheet';
import { TabBar } from '@/components/TabBar';
import { HomeIcon, PlansIcon } from '@/components/TabIcons';
import { WorkoutBar } from '@/components/WorkoutBar';
import { useSession } from '@/stores/session';
import { forgetBuilding, useWelcome } from '@/stores/welcome';
import { colors, gradients, spacing } from '@/theme';

/** The order here is the order in the bar. Record is the round button beside it. */
export default function TabLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [record, setRecord] = useState<'closed' | 'open' | 'closing'>('closed');
  const [navigationHeight, setNavigationHeight] = useState(0);
  /** The pages you opened so far, by their key. The glass of the navigation blurs the open one. */
  const [pages, setPages] = useState<Record<string, GlassTarget>>({});
  const addPage = useCallback(
    (key: string, page: PageView | null) => setPages((all) => ({ ...all, [key]: { current: page } })),
    [],
  );

  const closeRecord = useCallback(
    () => setRecord((current) => (current === 'open' ? 'closing' : current)),
    [],
  );
  const removeRecord = useCallback(() => setRecord('closed'), []);

  // The phone closed the app in the middle of a workout: open it where you were.
  useEffect(() => {
    if (useSession.getState().session) router.navigate('/workout');
  }, [router]);

  // The last thing you chose in the first questions
  const building = useWelcome((welcome) => welcome.building);
  useEffect(() => {
    if (!building) return;
    forgetBuilding();
    router.navigate({
      pathname: '/plan/[id]/edit',
      params: { id: 'new', restDays: building.join('') },
    });
  }, [building, router]);

  // You opened a friend's invite link. It waited until you were signed in.
  const invite = useInvite(({ code }) => code);
  useEffect(() => {
    if (invite === null) return;
    forgetInvite();
    const group = getGroupByCode(invite);
    if (group) router.navigate({ pathname: '/group/[id]', params: { id: group.id } });
    else router.navigate({ pathname: '/group/join', params: { code: invite } });
  }, [invite, router]);

  const pressRecord = () => {
    if (record === 'open') closeRecord();
    // During a workout, Record leads straight back to it.
    else if (useSession.getState().session) router.navigate('/workout');
    else setRecord('open');
  };

  return (
    <NavigationHeight value={navigationHeight}>
      <Tabs
        // On top of the pages: first the Record sheet, then the navigation.
        tabBar={(props) => {
          // The sheet is one dark colour, there is nothing to blur.
          const target =
            record === 'closed' ? (pages[props.state.routes[props.state.index]!.key] ?? null) : null;
          return (
            <View style={styles.overlay}>
              {record === 'closed' ? null : (
                <View style={StyleSheet.absoluteFill}>
                  <RecordSheet
                    closing={record === 'closing'}
                    onClose={closeRecord}
                    onClosed={removeRecord}
                  />
                </View>
              )}
              <View
                onLayout={({ nativeEvent }) => setNavigationHeight(nativeEvent.layout.height)}
                style={[styles.navigation, { paddingBottom: spaceBelow(insets.bottom) }]}
              >
                <View style={styles.fade} />
                <WorkoutBar target={target} />
                <TabBar
                  {...props}
                  target={target}
                  recordOpen={record === 'open'}
                  onRecord={pressRecord}
                  onCloseRecord={closeRecord}
                />
              </View>
            </View>
          );
        }}
        screenLayout={({ children, route }) => (
          <PageBehindGlass id={route.key} onPage={addPage}>
            {catchPageErrors({ children })}
          </PageBehindGlass>
        )}
        screenOptions={{
          headerShown: false,
          sceneStyle: [styles.scene, record === 'open' && styles.blurred],
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: HomeIcon }} />
        <Tabs.Screen name="plans" options={{ title: 'Plans', tabBarIcon: PlansIcon }} />
        <Tabs.Screen
          name="groups"
          options={{
            title: 'Groups',
            tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ focused }) => <ProfileTabIcon focused={focused} />,
          }}
        />
      </Tabs>
    </NavigationHeight>
  );
}

type PageView = ComponentRef<typeof View>;

type PageBehindGlassProps = {
  id: string;
  onPage: (id: string, page: PageView | null) => void;
  children: ReactNode;
};

/** Android can only blur what is inside such a frame, so every tab gets one. */
function PageBehindGlass({ id, onPage, children }: PageBehindGlassProps) {
  const ref = useCallback((page: PageView | null) => onPage(id, page), [id, onPage]);
  return (
    <BlurTargetView ref={ref} style={styles.target}>
      {children}
    </BlurTargetView>
  );
}

/** As in Figma. If the phone shows its own three buttons there, the bar stays above them. */
const spaceBelow = (inset: number) => (inset <= spacing.lg ? spacing.lg : inset + spacing.sm);

const styles = StyleSheet.create({
  scene: {
    backgroundColor: colors.bg,
  },
  target: {
    flex: 1,
  },
  // Android 12 and newer. Older phones only dim the page.
  blurred: {
    filter: [{ blur: 4 }],
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    // Taps next to the navigation go to the page.
    pointerEvents: 'box-none',
  },
  navigation: {
    pointerEvents: 'box-none',
  },
  /** From the lower half of the bar to the bottom of the screen */
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 2 * spacing.lg,
    backgroundImage: gradients.fade,
    pointerEvents: 'none',
  },
});
