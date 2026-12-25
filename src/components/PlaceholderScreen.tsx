import type { ReactNode } from 'react';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';

type PlaceholderScreenProps = {
  title: string;
  /** The question this page will answer, from the PRD. */
  question: string;
  /** The phase in docs/implementation.md that builds it. */
  phase: number;
  children?: ReactNode;
};

/** Stands in for a tab that isn't built yet. Delete it once every tab has its real screen. */
export function PlaceholderScreen({ title, question, phase, children }: PlaceholderScreenProps) {
  return (
    <Screen>
      <AppText variant="label" color="textSecondary">
        Phase {phase}
      </AppText>
      <AppText variant="display">{title}</AppText>
      <AppText color="textSecondary">{question}</AppText>
      {children}
    </Screen>
  );
}
