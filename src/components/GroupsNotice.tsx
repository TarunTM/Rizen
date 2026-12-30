import { useGroups } from '@/cloud/group';
import { AppText } from '@/components/AppText';
import { isOffline } from '@/lib/cloudErrors';
import { formatMoment } from '@/lib/date';

/** One line above the groups: what went wrong, or how old the numbers are without a connection. */
export function GroupsNotice({ problem = null }: { problem?: string | null }) {
  const { loadedAt, loading, error } = useGroups();

  if (problem) {
    return (
      <AppText role="alert" color="danger">
        {problem}
      </AppText>
    );
  }
  if (!error || loadedAt === null || loading) return null;
  return (
    <AppText variant="caption" color="textSecondary">
      {isOffline(error) ? 'No connection' : 'We can’t reach your groups right now'}. Last updated{' '}
      {formatMoment(new Date(loadedAt), new Date())}.
    </AppText>
  );
}
