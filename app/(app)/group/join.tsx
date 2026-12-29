import { useLocalSearchParams, useRouter } from 'expo-router';
import KeyRound from 'lucide-react-native/icons/key-round';
import { useState } from 'react';

import { joinGroup } from '@/cloud/group';
import { FormField, GroupForm } from '@/components/GroupForm';
import { TextField } from '@/components/TextField';
import { CODE_LENGTH, toCode } from '@/lib/group';

/** With the code a friend sent you. Their link fills it in, and you decide. */
export default function JoinGroupScreen() {
  const { code = '' } = useLocalSearchParams<{ code?: string }>();
  // Another link while this page is open starts it again.
  return <JoinForm key={code} invite={toCode(code)} />;
}

function JoinForm({ invite }: { invite: string }) {
  const router = useRouter();
  const [code, setCode] = useState(invite);

  return (
    <GroupForm
      title="Join a Group"
      button="Join group"
      answer={code}
      missing={
        code.length < CODE_LENGTH ? `A code has ${CODE_LENGTH} letters and numbers.` : null
      }
      onSubmit={async () => {
        const id = await joinGroup(code);
        if (id) router.replace({ pathname: '/group/[id]', params: { id } });
        else router.dismissTo('/groups');
      }}
    >
      <FormField label="Code">
        <TextField
          label="Code"
          placeholder="K7M2XQ"
          icon={KeyRound}
          value={code}
          onChangeText={(text) => setCode(toCode(text))}
          autoCapitalize="characters"
          autoCorrect={false}
          autoComplete="off"
          returnKeyType="done"
        />
      </FormField>
    </GroupForm>
  );
}
