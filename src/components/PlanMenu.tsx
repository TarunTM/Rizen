import { useRouter } from 'expo-router';
import Copy from 'lucide-react-native/icons/copy';
import Ellipsis from 'lucide-react-native/icons/ellipsis';
import Pencil from 'lucide-react-native/icons/pencil';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Sheet, SheetButtons, SheetRow } from '@/components/Sheet';
import { deletePlan, duplicatePlan, type FullPlan } from '@/db/plans';

/** The three dots on a plan page: edit, duplicate and delete. */
export function PlanMenu({ plan }: { plan: FullPlan }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  /** The same sheet then asks if you are sure. */
  const [deleting, setDeleting] = useState(false);

  const isStarter = plan.source === 'starter';

  const show = () => {
    setDeleting(false);
    setOpen(true);
  };

  const edit = () => {
    setOpen(false);
    router.navigate({ pathname: '/plan/[id]/edit', params: { id: plan.id } });
  };

  const duplicate = () => {
    setOpen(false);
    router.push({ pathname: '/plan/[id]', params: { id: duplicatePlan(plan) } });
  };

  const remove = () => {
    setOpen(false);
    deletePlan(plan.id);
    router.dismissTo('/plans');
  };

  return (
    <>
      <IconButton icon={Ellipsis} label="More" onPress={show} />
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={deleting ? `Delete ${plan.name}?` : plan.name}
        text={deleting ? 'Your workout history stays.' : undefined}
      >
        {deleting ? (
          <SheetButtons>
            <Button label="Keep plan" onPress={() => setOpen(false)} />
            <Button label="Delete" variant="danger" onPress={remove} />
          </SheetButtons>
        ) : (
          <>
            <SheetRow
              label="Edit"
              hint={isStarter ? 'Makes your own copy' : undefined}
              icon={Pencil}
              onPress={edit}
            />
            <SheetRow label="Duplicate" icon={Copy} onPress={duplicate} />
            {isStarter ? null : (
              <SheetRow label="Delete" icon={Trash2} danger onPress={() => setDeleting(true)} />
            )}
          </>
        )}
      </Sheet>
    </>
  );
}
