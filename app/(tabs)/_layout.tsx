import { Tabs } from 'expo-router/js-tabs';
import User from 'lucide-react-native/icons/user';
import Users from 'lucide-react-native/icons/users';

import { TabBar } from '@/components/TabBar';
import { HomeIcon, PlansIcon, RecordIcon } from '@/components/TabIcons';
import { colors } from '@/theme';

/** The order here is the order in the bar. */
export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: HomeIcon }} />
      <Tabs.Screen name="plans" options={{ title: 'Plans', tabBarIcon: PlansIcon }} />
      <Tabs.Screen name="record" options={{ title: 'Record', tabBarIcon: RecordIcon }} />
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
  );
}
