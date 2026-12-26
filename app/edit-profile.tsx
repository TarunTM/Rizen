import User from 'lucide-react-native/icons/user';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Avatar } from '@/components/Avatar';
import { Page } from '@/components/Page';
import { TextField } from '@/components/TextField';
import { getUser, updateUser } from '@/db/user';
import { screenPadding, spacing } from '@/theme';

/** Your name. Saved with every letter, so there is no Save button. */
export default function EditProfileScreen() {
  const [name, setName] = useState(() => getUser().name ?? '');

  const rename = (text: string) => {
    updateUser({ name: text.trim() || null });
    // With the space you just typed: maybe a second name follows.
    setName(text);
  };

  return (
    <Page title="Edit Profile">
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <View style={styles.avatar}>
          <Avatar name={name} size="large" />
        </View>
        <View style={styles.field}>
          <AppText variant="bodyStrong" color="textSecondary">
            Your name
          </AppText>
          <TextField
            label="Your name"
            placeholder="What should we call you?"
            icon={User}
            value={name}
            onChangeText={rename}
            autoCapitalize="words"
            autoComplete="name"
            maxLength={30}
            returnKeyType="done"
          />
        </View>
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    paddingHorizontal: screenPadding.page,
  },
  avatar: {
    alignItems: 'center',
  },
  field: {
    gap: spacing.sm,
  },
});
