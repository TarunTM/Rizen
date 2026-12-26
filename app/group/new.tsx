import { useRouter } from 'expo-router';
import Users from 'lucide-react-native/icons/users';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { createGroup } from '@/cloud/group';
import { FormField, GroupForm } from '@/components/GroupForm';
import { GROUP_ICONS, GroupIcon, type GroupIconId } from '@/components/GroupIcon';
import { Pressable } from '@/components/Pressable';
import { TextField } from '@/components/TextField';
import { colors, radius, size } from '@/theme';

const ICON_IDS = Object.keys(GROUP_ICONS) as GroupIconId[];
const ICON_ROWS = [ICON_IDS.slice(0, 4), ICON_IDS.slice(4)];

/** A name and a picture, and the group is there. Inviting comes after. */
export default function NewGroupScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<GroupIconId>('flame');

  return (
    <GroupForm
      title="New Group"
      button="Create group"
      answer={name}
      missing={name.trim() === '' ? 'Give your group a name first.' : null}
      onSubmit={async () => {
        const id = await createGroup(name.trim(), icon);
        // In place of this form, so going back leads to your groups.
        router.replace({ pathname: '/group/[id]', params: { id } });
      }}
    >
      <FormField label="Group name">
        <TextField
          label="Group name"
          placeholder="Morning Crew"
          icon={Users}
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          maxLength={30}
          returnKeyType="done"
        />
      </FormField>
      <FormField label="Picture">
        {ICON_ROWS.map((row) => (
          <View key={row[0]} style={styles.icons}>
            {row.map((id) => (
              <Pressable
                key={id}
                role="button"
                aria-label={GROUP_ICONS[id].name}
                aria-selected={icon === id}
                onPress={() => setIcon(id)}
                style={[styles.icon, icon === id && styles.selected]}
              >
                <GroupIcon id={id} />
              </Pressable>
            ))}
          </View>
        ))}
      </FormField>
    </GroupForm>
  );
}

const RING = 4;

const styles = StyleSheet.create({
  icons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  icon: {
    padding: RING,
    borderRadius: radius.option + RING,
    borderWidth: size.outline,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: colors.primary,
  },
});
