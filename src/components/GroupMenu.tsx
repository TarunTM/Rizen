import LogOut from 'lucide-react-native/icons/log-out';
import RefreshCw from 'lucide-react-native/icons/refresh-cw';
import Share2 from 'lucide-react-native/icons/share-2';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Sheet, SheetButtons, SheetRow } from '@/components/Sheet';
import type { Group, Member } from '@/lib/group';

/** What the sheet on the page of a group is about */
export type GroupQuestion =
  | { kind: 'menu' }
  | { kind: 'invite' }
  | { kind: 'leave' }
  | { kind: 'new code' }
  | { kind: 'member'; memberId: string }
  | { kind: 'character' }
  | { kind: 'remove'; member: Member };

type GroupMenuProps = {
  group: Group;
  question: GroupQuestion | null;
  onQuestion: (question: GroupQuestion | null) => void;
  onShare: () => void;
  onNewCode: () => void;
  onLeave: () => void;
  onRemove: (member: Member) => void;
};

export function GroupMenu({
  group,
  question,
  onQuestion,
  onShare,
  onNewCode,
  onLeave,
  onRemove,
}: GroupMenuProps) {
  const close = () => onQuestion(null);
  const isOwner = group.ownerId === group.youId;
  const cancel = <Button label="Cancel" variant="secondary" onPress={close} />;

  switch (question?.kind) {
    case undefined:
    // These two have a sheet of their own.
    case 'member':
    case 'character':
      return null;

    case 'menu':
      return (
        <Sheet open onClose={close} title={group.name}>
          <SheetRow
            icon={Share2}
            label="Invite friends"
            onPress={() => onQuestion({ kind: 'invite' })}
          />
          {isOwner ? (
            <SheetRow
              icon={RefreshCw}
              label="Make a new code"
              onPress={() => onQuestion({ kind: 'new code' })}
            />
          ) : null}
          <SheetRow
            icon={LogOut}
            label="Leave group"
            danger
            onPress={() => onQuestion({ kind: 'leave' })}
          />
        </Sheet>
      );

    case 'invite':
      return (
        <Sheet
          open
          onClose={close}
          title="Invite friends"
          text="Your link opens this group in Rizen. Or they type the code, under Groups."
        >
          <SheetButtons>
            <AppText
              variant="display"
              selectable
              aria-label={`Code ${[...group.code].join(' ')}`}
              style={{ textAlign: 'center', letterSpacing: CODE_SPACING }}
            >
              {group.code}
            </AppText>
            <Button label="Share the link" icon={Share2} flat onPress={onShare} />
          </SheetButtons>
        </Sheet>
      );

    case 'new code':
      return (
        <Sheet
          open
          onClose={close}
          title="Make a new code?"
          text="The old code and the old link stop working. Everybody in the group stays in it."
        >
          <SheetButtons>
            {cancel}
            <Button label="Make a new code" flat onPress={onNewCode} />
          </SheetButtons>
        </Sheet>
      );

    case 'leave':
      return (
        <Sheet
          open
          onClose={close}
          title={`Leave ${group.name}?`}
          text={
            group.members.length === 1
              ? 'You are the only one in it, so the group ends.'
              : isOwner
                ? 'Whoever is in it the longest looks after the group from then on. You can come back with a code.'
                : 'You can come back with a code. Your workouts stay yours.'
          }
        >
          <SheetButtons>
            {cancel}
            <Button label="Leave group" variant="danger" onPress={onLeave} />
          </SheetButtons>
        </Sheet>
      );

    case 'remove': {
      const { member } = question;
      return (
        <Sheet
          open
          onClose={close}
          title={`Remove ${member.name}?`}
          text="They no longer see the group. It also gets a new code, so the old one can’t bring them back."
        >
          <SheetButtons>
            {cancel}
            <Button
              label={`Remove ${member.name}`}
              variant="danger"
              onPress={() => onRemove(member)}
            />
          </SheetButtons>
        </Sheet>
      );
    }
  }
}

/** Wide enough to read the letters one by one */
const CODE_SPACING = 6;
