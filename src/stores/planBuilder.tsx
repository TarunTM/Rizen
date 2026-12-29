import { usePreventRemove, useRouter } from 'expo-router';
import {
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from 'react';

import { Button } from '@/components/Button';
import { Sheet, SheetButtons } from '@/components/Sheet';
import { getPlan, savePlan } from '@/db/plans';
import { getUser } from '@/db/user';
import {
  changeDay,
  newDraft,
  toCopy,
  toDraft,
  usedDays,
  type DraftDay,
  type PlanDraft,
} from '@/lib/planDraft';

type PlanBuilder = {
  /** As in the address of the pages: "new", or the id of the plan you are changing */
  planId: string;
  draft: PlanDraft;
  setDraft: Dispatch<SetStateAction<PlanDraft>>;
  /** What you are changing: nothing yet, your own plan, or a starter plan */
  source: 'new' | 'own' | 'starter';

  /** The day that is open on the pages with a tab for each day */
  day: DraftDay;
  dayIndex: number;
  setDayIndex: (index: number) => void;
  /** Changes the open day */
  setDay: (change: (day: DraftDay) => DraftDay) => void;

  /** Saves the plan and opens it */
  save: () => void;
};

const PlanBuilderContext = createContext<PlanBuilder | null>(null);

export function usePlanBuilder(): PlanBuilder {
  const builder = use(PlanBuilderContext);
  if (!builder) throw new Error('usePlanBuilder needs a PlanBuilderProvider around the page');
  return builder;
}

type PlanBuilderProviderProps = {
  planId: string;
  /** For a new plan, if you chose them already */
  restDays?: number[];
  children: ReactNode;
};

/**
 * Holds the plan while you go through the three steps. Nothing is saved until the last step, so
 * leaving earlier asks first.
 */
export function PlanBuilderProvider({ planId, restDays, children }: PlanBuilderProviderProps) {
  const router = useRouter();

  const [original] = useState(() => (planId === 'new' ? undefined : getPlan(planId)));
  const [start] = useState(() => {
    if (!original) return newDraft({ goal: getUser().goal ?? undefined, restDays });
    return original.source === 'user' ? toDraft(original) : toCopy(original, `My ${original.name}`);
  });
  const [draft, setDraft] = useState(start);
  const [chosenDay, setDayIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  /** Continues going back, after the question */
  const [leave, setLeave] = useState<{ repeat: () => void } | null>(null);

  const changed = useMemo(() => JSON.stringify(draft) !== JSON.stringify(start), [draft, start]);
  const allowLeaving = usePreventRemove(changed && !finished, setLeave);

  const days = usedDays(draft);
  // The open day can disappear if you go back and choose fewer days.
  const dayIndex = Math.min(chosenDay, days.length - 1);
  const day = days[dayIndex]!;

  const setDay = useCallback(
    (change: (day: DraftDay) => DraftDay) =>
      setDraft((current) => changeDay(current, dayIndex, change)),
    [dayIndex],
  );

  const save = () => {
    // A quick second tap must not save a new plan twice.
    if (finished) return;

    let id: string;
    try {
      id = savePlan(draft, original?.id ?? null);
    } catch (error) {
      // For example a full phone. Without this the app would close, and the plan would be gone.
      console.error('Could not save the plan:', error);
      setSaveFailed(true);
      return;
    }

    setFinished(true);
    allowLeaving();
    // Goes back to the page of this plan, or opens it if you came from the Plans tab.
    router.dismissTo({ pathname: '/plan/[id]', params: { id } });
  };

  const discard = () => {
    setFinished(true);
    setLeave(null);
    leave?.repeat();
  };

  const source = !original ? 'new' : original.source === 'user' ? 'own' : 'starter';

  return (
    <PlanBuilderContext
      value={{ planId, draft, setDraft, source, day, dayIndex, setDayIndex, setDay, save }}
    >
      {children}
      <Sheet
        open={leave !== null}
        onClose={() => setLeave(null)}
        title={original ? 'Leave without saving?' : 'Leave this plan?'}
        text={original ? 'Your changes will be lost.' : 'Your new plan is not saved yet.'}
      >
        <SheetButtons>
          <Button label="Keep editing" onPress={() => setLeave(null)} />
          <Button label="Leave" variant="danger" onPress={discard} />
        </SheetButtons>
      </Sheet>
      <Sheet
        open={saveFailed}
        onClose={() => setSaveFailed(false)}
        title="We couldn’t save your plan"
        text="It is still here. Check if your phone has free storage, then try again."
      >
        <SheetButtons>
          <Button label="OK" onPress={() => setSaveFailed(false)} />
        </SheetButtons>
      </Sheet>
    </PlanBuilderContext>
  );
}
