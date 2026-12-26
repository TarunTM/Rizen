import { callServer } from '@/cloud/client';
import type { Day } from '@/lib/date';
import type { Group } from '@/lib/group';

/** Everything you can do with a group. The rules are on the server: see supabase/. */
export const groupServer = {
  load: (today: Day) => callServer<Group[]>('get_groups', { p_today: today }),
  /** Gives back the id of the new group. */
  create: (name: string, icon: string) =>
    callServer<string>('create_group', { p_name: name, p_icon: icon }),
  join: async (code: string) => {
    const answer = await callServer<string>('join_group', { p_code: code });
    if (answer !== 'joined') throw { message: answer };
  },
  leave: (groupId: string) => callServer<void>('leave_group', { p_group: groupId }),
  remove: (groupId: string, userId: string) =>
    callServer<void>('remove_member', { p_group: groupId, p_user: userId }),
  resetCode: (groupId: string) => callServer<void>('reset_code', { p_group: groupId }),
  nudge: (userId: string, today: Day) =>
    callServer<void>('nudge', { p_user: userId, p_today: today }),
};

export type GroupServer = typeof groupServer;
