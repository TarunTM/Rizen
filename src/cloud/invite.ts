import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';

/** On the phone too: a new friend signs up first, and that can take them to their email and back. */
const KEY = 'invite';

type Invite = {
  /** From the link a friend sent you. Null if there is none, or once it opened its page. */
  code: string | null;
};

/** app/+native-intent.ts puts it here, and the tabs open it as soon as you are in the app. */
export const useInvite = create<Invite>(() => ({ code: Storage.getItemSync(KEY) }));

export function keepInvite(code: string) {
  Storage.setItemSync(KEY, code);
  useInvite.setState({ code });
}

export function forgetInvite() {
  Storage.removeItemSync(KEY);
  useInvite.setState({ code: null });
}
