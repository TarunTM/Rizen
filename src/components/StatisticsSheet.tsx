import { allowStatistics, useStatistics } from '@/cloud/statistics';
import { Sheet } from '@/components/Sheet';
import { STATISTICS_TEXT } from '@/components/StatisticsCard';
import { SwitchRow } from '@/components/SwitchRow';

type StatisticsSheetProps = { open: boolean; onClose: () => void };

/** The same question as after your first workout, to change your answer */
export function StatisticsSheet({ open, onClose }: StatisticsSheetProps) {
  const allowed = useStatistics((statistics) => statistics.allowed === true);
  return (
    <Sheet open={open} onClose={onClose} title="Usage statistics" text={STATISTICS_TEXT}>
      <SwitchRow label="Share how often I use Rizen" value={allowed} onChange={allowStatistics} />
    </Sheet>
  );
}
