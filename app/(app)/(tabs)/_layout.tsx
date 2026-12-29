import { useRouter } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import User from 'lucide-react-native/icons/user';
import Users from 'lucide-react-native/icons/users';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { getGroupByCode } from '@/cloud/group';
import { forgetInvite, useInvite } from '@/cloud/invite';
import { catchPageErrors } from '@/components/PageError';
import { RecordSheet } from '@/components/RecordSheet';
import { TabBar } from '@/components/TabBar';
import { HomeIcon, PlansIcon } from '@/components/TabIcons';
import { WorkoutBar } from '@/components/WorkoutBar';
import { useSession } from '@/stores/session';
import { forgetBuilding, useWelcome } from '@/stores/welcome';
import { colors } from '@/theme';

/** The order here is the order in the bar. Record comes after the second one. */
export default function TabLayout() {
  const router = useRouter();
  const [record, setRecord] = useState<'closed' | 'open' | 'closing'>('closed');
  const [barHeight, setBarHeight] = useState(0);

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
    <View style={styles.page}>
      <Tabs
        tabBar={(props) => (
          <View onLayout={({ nativeEvent }) => setBarHeight(nativeEvent.layout.height)}>
            <WorkoutBar />
            <TabBar
              {...props}
              recordOpen={record === 'open'}
              onRecord={pressRecord}
              onCloseRecord={closeRecord}
            />
          </View>
        )}
        screenLayout={catchPageErrors}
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
            tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
          }}
        />
      </Tabs>

      {record === 'closed' ? null : (
        <View style={[styles.overlay, { bottom: barHeight }]}>
          <RecordSheet
            closing={record === 'closing'}
            onClose={closeRecord}
            onClosed={removeRecord}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scene: {
    backgroundColor: colors.bg,
  },
  // Android 12 and newer. Older phones only dim the page.
  blurred: {
    filter: [{ blur: 4 }],
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
