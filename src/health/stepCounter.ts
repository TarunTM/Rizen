import { Linking, TurboModuleRegistry } from 'react-native';
import { create } from 'zustand';

import { announceBackgroundChange } from '@/db/backgroundChanges';
import { saveCountedSteps } from '@/db/daily';
import { toCountedSteps } from '@/lib/daily';
import { addDays, startOfDay, toDay } from '@/lib/date';

type HealthConnect = typeof import('react-native-health-connect');

/** Health Connect shows an app at most the 30 days before you allowed it. */
const DAYS_TO_READ = 30;
const STORE_PAGE = 'market://details?id=com.google.android.apps.healthdata';

type StepCounter = {
  /**
   * - `unknown`: not checked yet
   * - `unavailable`: Expo Go, or a phone without Health Connect. You type your steps.
   * - `needs app`: Android 13 and older get Health Connect from the Play Store
   * - `can connect`: Rizen may not read your steps (yet)
   */
  status: 'unknown' | 'unavailable' | 'needs app' | 'can connect' | 'on';
  /** You closed Android's question without a yes. After two times it doesn't show it any more. */
  declined: boolean;
};

export const useStepCounter = create<StepCounter>(() => ({ status: 'unknown', declined: false }));

/**
 * Null in Expo Go. The package stops the app as soon as you load it without its native half, so we
 * look for that half first.
 */
function loadHealthConnect(): HealthConnect | null {
  if (!TurboModuleRegistry.get('HealthConnect')) return null;
  return require('react-native-health-connect') as HealthConnect;
}

async function readStatus(health: HealthConnect): Promise<StepCounter['status']> {
  const { SDK_AVAILABLE, SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED } = health.SdkAvailabilityStatus;
  const sdk = await health.getSdkStatus();
  if (sdk === SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) return 'needs app';
  if (sdk !== SDK_AVAILABLE) return 'unavailable';

  await health.initialize();
  const granted = await health.getGrantedPermissions();
  const canRead = granted.some(
    ({ recordType, accessType }) => recordType === 'Steps' && accessType === 'read',
  );
  return canRead ? 'on' : 'can connect';
}

async function readSteps(health: HealthConnect) {
  const now = new Date();
  // Health Connect adds up each day itself, so steps that both your phone and your watch counted
  // are in there once.
  const days = await health.aggregateGroupByPeriod({
    recordType: 'Steps',
    timeRangeFilter: {
      operator: 'between',
      // Its days start at this time, so this has to be midnight.
      startTime: startOfDay(addDays(toDay(now), 1 - DAYS_TO_READ)).toISOString(),
      endTime: now.toISOString(),
    },
    timeRangeSlicer: { period: 'DAYS', length: 1 },
  });
  const steps = toCountedSteps(
    days.map(({ startTime, result }) => ({ startTime, count: result.COUNT_TOTAL })),
  );
  if (saveCountedSteps(steps)) announceBackgroundChange();
}

async function checkAndRead() {
  try {
    const health = loadHealthConnect();
    const status = health ? await readStatus(health) : 'unavailable';
    useStepCounter.setState({ status });
    if (health && status === 'on') await readSteps(health);
  } catch (error) {
    // The app works without it, and the steps from last time are still there.
    console.warn('Could not read your steps:', error);
  }
}

let reading: Promise<void> | null = null;

/** At the start, and when you come back: the phone counted on, or you changed what Rizen may see. */
export function updateSteps(): Promise<void> {
  reading ??= checkAndRead().finally(() => {
    reading = null;
  });
  return reading;
}

/** Shows Android's own question. */
export async function connectSteps() {
  try {
    const health = loadHealthConnect();
    if (!health) return;
    await health.initialize();
    await health.requestPermission([{ accessType: 'read', recordType: 'Steps' }]);
  } catch (error) {
    console.warn('Could not ask for your steps:', error);
  }
  // Coming back from that question starts one too, maybe from before your answer.
  await reading;
  await updateSteps();
  useStepCounter.setState(({ status }) => ({ declined: status === 'can connect' }));
}

/** Where you choose what Rizen may see */
export function openHealthConnect() {
  try {
    loadHealthConnect()?.openHealthConnectSettings();
  } catch (error) {
    console.warn('Could not open Health Connect:', error);
  }
}

export function getHealthConnect() {
  Linking.openURL(STORE_PAGE).catch((error) =>
    console.warn('Could not open the Play Store:', error),
  );
}
