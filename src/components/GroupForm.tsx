import User from 'lucide-react-native/icons/user';
import { useState, type ReactNode } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CharacterField } from '@/components/CharacterField';
import { Page } from '@/components/Page';
import { TextField } from '@/components/TextField';
import { getUser, updateUser } from '@/db/user';
import { explainError } from '@/lib/cloudErrors';
import { screenPadding, spacing } from '@/theme';

type GroupFormProps = {
  title: string;
  button: string;
  /** What is typed right now. A message goes away as soon as this changes. */
  answer: string;
  /** What is still missing, or null if it is all there */
  missing: string | null;
  onSubmit: () => Promise<void>;
  children: ReactNode;
};

/** Creating and joining: your name, what the group will see, and one button. */
export function GroupForm(props: GroupFormProps) {
  const { title, button, answer, missing, onSubmit, children } = props;
  const [name, setName] = useState(() => getUser().name ?? '');
  // Only asked if we don't know it yet. It stays while you type.
  const [asksName] = useState(name === '');
  const [busy, setBusy] = useState(false);
  const typed = `${name}\n${answer}`;
  const [error, setError] = useState<{ text: string; typed: string } | null>(null);
  const explain = (text: string) => setError({ text, typed });

  const submit = async () => {
    if (name.trim() === '') return explain('Type your name, so your friends know it’s you.');
    if (missing) return explain(missing);
    Keyboard.dismiss();
    setBusy(true);
    setError(null);
    try {
      if (asksName) updateUser({ name: name.trim() });
      await onSubmit();
    } catch (reason) {
      explain(explainError(reason));
      setBusy(false);
    }
  };

  return (
    <Page
      title={title}
      bottom={<Button label={busy ? 'One moment…' : button} disabled={busy} onPress={submit} />}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        {asksName ? (
          <FormField label="Your name">
            <TextField
              label="Your name"
              placeholder="What do your friends call you?"
              icon={User}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoComplete="name"
              maxLength={30}
            />
          </FormField>
        ) : null}
        {children}
        <CharacterField />
        {error?.typed === typed ? (
          <AppText role="alert" color="flame">
            {error.text}
          </AppText>
        ) : null}
        <Card outlined>
          <AppText variant="bodyStrong">What your group sees</AppText>
          <AppText color="textSecondary">
            Your name, character and weekly goal, how many workouts you did this week, month and
            year, and which ones this week with their time.
          </AppText>
          <AppText color="textSecondary">
            Never what you lift, your records, your body weight, your steps or your notes.
          </AppText>
        </Card>
      </ScrollView>
    </Page>
  );
}

export function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <AppText variant="bodyStrong" color="textSecondary">
        {label}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    paddingHorizontal: screenPadding.page,
  },
  field: {
    gap: spacing.sm,
  },
});
