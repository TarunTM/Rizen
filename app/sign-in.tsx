import { useLocalSearchParams } from 'expo-router';
import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { GoogleIcon } from '@/components/GoogleIcon';
import { LinkButton } from '@/components/LinkButton';
import { Pressable } from '@/components/Pressable';
import { TextField } from '@/components/TextField';
import {
  confirmEmailCode,
  finishInApp,
  logIn,
  logInWithGoogle,
  sendPasswordCode,
  sendSignUpCode,
  signOut,
  signUp,
  useAccount,
} from '@/cloud/account';
import { hasServer } from '@/cloud/client';
import { useInvite } from '@/cloud/invite';
import { openOwnData, useOwnData } from '@/cloud/ownData';
import { switchDemo } from '@/db/demoMode';
import { getUser } from '@/db/user';
import { useBackButton } from '@/hooks/useBackButton';
import { explainError } from '@/lib/cloudErrors';
import { PRIVACY_POLICY } from '@/lib/links';
import { colors, radius, screenPadding, size, spacing } from '@/theme';

/**
 * - `sign up code`: we sent an email to a new address. Supabase puts a link in it, or a code if we
 *   change its text (that needs our own email service). So both work.
 * - `password code`: the same, and you pick a new password with it
 */
type Step = 'log in' | 'sign up' | 'forgot' | 'sign up code' | 'password code';

const TEXTS: Record<Step, { title: string; text: string; button: string }> = {
  'log in': { title: 'Welcome', text: 'Log in to continue your journey', button: 'Log in' },
  'sign up': {
    title: 'Join Rizen',
    text: 'Your workouts and plans, safe in your account',
    button: 'Sign up',
  },
  forgot: {
    title: 'New password',
    text: 'We send a code to your email',
    button: 'Send me a code',
  },
  'sign up code': {
    title: 'Check your email',
    text: 'Open the link we sent to',
    button: 'I opened the link',
  },
  'password code': {
    title: 'Check your email',
    text: 'Pick a new password, and type the code we sent to',
    button: 'Save password',
  },
};

/** Instead, if a friend's link brought you here. Their group opens as soon as you are in. */
const INVITED: Partial<Record<Step, string>> = {
  'log in': 'Log in or sign up, then you can join your friend’s group',
  'sign up': 'Then you can join your friend’s group',
};

const MIN_PASSWORD = 8;

/** The first thing you see. The lock in _layout.tsx opens the app once you are in. */
export default function SignInScreen() {
  const signedIn = useAccount(({ status }) => status === 'signed in');
  return <Frame>{signedIn ? <GettingReady /> : <SignInForm />}</Frame>;
}

function Frame({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    // The keyboard covers the page on Android. This keeps the field you type in above it.
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl },
        ]}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Heading({ title, text }: { title: string; text: string }) {
  return (
    <View style={styles.heading}>
      <Image source={require('../assets/splash-icon.png')} style={styles.logo} aria-hidden />
      <AppText variant="display" role="heading" style={styles.centre}>
        {title}
      </AppText>
      <AppText color="textSecondary" style={styles.centre}>
        {text}
      </AppText>
    </View>
  );
}

/** You are in, and your data is on its way to this phone. */
function GettingReady() {
  const { state, error } = useOwnData();
  const userId = useAccount((account) => account.userId);
  const [problem, setProblem] = useState<string | null>(null);

  const retry = (replace: boolean) => userId && openOwnData(userId, replace);
  const leave = () => signOut().catch((reason) => setProblem(explainError(reason)));

  if (state === 'failed') {
    return (
      <>
        <Heading title="Almost there" text={`We can’t get your data yet. ${explainError(error)}`} />
        <Button label="Try again" flat onPress={() => retry(false)} />
        <LinkButton label="Log out" onPress={leave} />
        <Problem text={problem} />
      </>
    );
  }
  if (state === 'taken') {
    return (
      <>
        <Heading
          title="One thing first"
          text="Somebody else used Rizen on this phone, and their newest changes aren’t in their account yet. They can log in here once to save them."
        />
        <Button label="Use another account" flat onPress={leave} />
        <Button label="Delete their changes" variant="danger" onPress={() => retry(true)} />
        <Problem text={problem} />
      </>
    );
  }
  return (
    <>
      <Heading title="Welcome" text="Getting your workouts and plans" />
      <ActivityIndicator color={colors.text} size="large" style={styles.waiting} />
    </>
  );
}

function Problem({ text }: { text: string | null }) {
  return text ? (
    <AppText role="alert" color="flame">
      {text}
    </AppText>
  ) : null;
}

function SignInForm() {
  const [step, setStep] = useState<Step>('log in');
  // Did you use Rizen on this phone before there were accounts? Then we know it.
  const [name, setName] = useState(() => {
    const user = getUser();
    return (user.accountId === null && user.name) || '';
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentAgain, setSentAgain] = useState(false);

  const { title, button } = TEXTS[step];
  const invited = useInvite((invite) => invite.code !== null);
  const text = (invited && INVITED[step]) || TEXTS[step].text;
  const withCode = step === 'sign up code' || step === 'password code';
  const withPassword = step === 'log in' || step === 'sign up' || step === 'password code';
  const newPassword = step !== 'log in';

  const go = useCallback((next: Step) => {
    setStep(next);
    setError(null);
    setCode('');
    setSentAgain(false);
  }, []);
  useBackButton(
    step !== 'log in',
    useCallback(() => go('log in'), [go]),
  );

  /** Runs a step with the server, and says it if that doesn't work. */
  const run = async (task: () => Promise<void>) => {
    if (busy) return;
    if (!hasServer) {
      setError('Rizen isn’t connected to its server yet. See docs/supabase-setup.md.');
      return;
    }
    Keyboard.dismiss();
    setBusy(true);
    setError(null);
    try {
      await task();
    } catch (reason) {
      const unconfirmed = (reason as { code?: string })?.code === 'email_not_confirmed';
      if (unconfirmed && step === 'log in') go('sign up code');
      else setError(explainError(reason));
    } finally {
      setBusy(false);
    }
  };

  // Back from the browser
  const { code: loginCode, error_code: problem } = useLocalSearchParams<{
    code?: string;
    error_code?: string;
  }>();
  useEffect(() => {
    if (!loginCode && !problem) return;
    setBusy(true);
    (loginCode ? finishInApp(loginCode) : Promise.reject({ code: problem }))
      .catch((reason: unknown) => setError(explainError(reason)))
      .finally(() => setBusy(false));
  }, [loginCode, problem]);

  const submit = () => {
    const address = email.trim();
    if (step === 'sign up' && name.trim() === '') return setError('Type your name first.');
    if (!/^\S+@\S+\.\S+$/.test(address)) return setError('Type your email address first.');
    if (withPassword && newPassword && password.length < MIN_PASSWORD) {
      return setError(`Pick a password of at least ${MIN_PASSWORD} characters.`);
    }
    if (step === 'log in' && password === '') return setError('Type your password first.');
    if (step === 'password code' && code.trim() === '') return setError('Type the code from the email first.');

    run(async () => {
      if (step === 'log in') await logIn(address, password);
      else if (step === 'sign up') {
        if (!(await signUp(name.trim(), address, password))) return go('sign up code');
      } else if (step === 'forgot') {
        await sendPasswordCode(address);
        setPassword('');
        return go('password code');
      } else if (step === 'sign up code' && code.trim() === '') {
        // They opened the link, maybe on a computer. Then the password lets them in here.
        await logIn(address, password);
      } else {
        await confirmEmailCode(address, code.trim(), step === 'password code' ? password : null);
      }
    });
  };

  const sendAgain = () =>
    run(async () => {
      if (step === 'password code') await sendPasswordCode(email.trim());
      else await sendSignUpCode(email.trim());
      setCode('');
      setSentAgain(true);
    });

  const google = () => run(logInWithGoogle);

  return (
    <>
      <Heading title={title} text={withCode ? `${text} ${email.trim()}` : text} />

      <View style={styles.form}>
        {step === 'sign up' ? (
          <Field label="Name">
            <TextField
              label="Name"
              placeholder="What should we call you?"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoComplete="name"
              maxLength={30}
            />
          </Field>
        ) : null}
        {withCode ? (
          <Field label={step === 'sign up code' ? 'Is there a code in it? Type it here' : 'Code'}>
            <TextField
              label="Code from the email"
              placeholder="From your email"
              value={code}
              onChangeText={setCode}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={10}
              autoFocus={step === 'password code'}
            />
          </Field>
        ) : (
          <Field label="Email">
            <TextField
              label="Email"
              placeholder="you@email.com"
              value={email}
              onChangeText={setEmail}
              inputMode="email"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
            />
          </Field>
        )}

        {withPassword ? (
          <Field label={step === 'password code' ? 'New password' : 'Password'}>
            <TextField
              label="Password"
              placeholder={
                newPassword ? `At least ${MIN_PASSWORD} characters` : 'Enter your password'
              }
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!visible}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete={newPassword ? 'new-password' : 'current-password'}
              returnKeyType="done"
              onSubmitEditing={submit}
              trailing={
                <Pressable
                  role="button"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  onPress={() => setVisible(!visible)}
                  style={styles.eye}
                >
                  {visible ? (
                    <EyeOff size={size.iconMedium} color={colors.textSecondary} />
                  ) : (
                    <Eye size={size.iconMedium} color={colors.textSecondary} />
                  )}
                </Pressable>
              }
            />
          </Field>
        ) : null}

        {step === 'log in' ? (
          <Pressable role="button" onPress={() => go('forgot')} style={styles.forgot}>
            <AppText variant="bodyStrong">Forgot password?</AppText>
          </Pressable>
        ) : null}

        <Problem text={error} />
        <Button
          label={busy ? 'One moment…' : step === 'sign up code' && code ? 'Confirm' : button}
          disabled={busy}
          flat
          onPress={submit}
        />
      </View>

      {step === 'log in' || step === 'sign up' ? (
        <>
          <View style={styles.other}>
            <AppText variant="bodyStrong" color="textSecondary">
              {step === 'log in' ? 'Don’t have an account?' : 'Already have an account?'}
            </AppText>
            <LinkButton
              label={step === 'log in' ? 'Sign up' : 'Log in'}
              onPress={() => go(step === 'log in' ? 'sign up' : 'log in')}
            />
          </View>

          <View style={styles.or}>
            <View style={styles.line} />
            <AppText color="textSecondary">OR</AppText>
            <View style={styles.line} />
          </View>
          <Pressable
            role="button"
            disabled={busy}
            onPress={google}
            style={({ pressed }) => [styles.google, pressed && styles.pressed]}
          >
            <GoogleIcon size={size.iconSmall} />
            <AppText variant="rowTitle">
              {step === 'sign up' ? 'Sign up with Google' : 'Continue with Google'}
            </AppText>
          </Pressable>
          <Pressable
            role="link"
            onPress={() => Linking.openURL(PRIVACY_POLICY)}
            style={({ pressed }) => [styles.privacy, pressed && styles.pressed]}
          >
            <AppText variant="caption" color="textSecondary">
              Privacy policy
            </AppText>
          </Pressable>
        </>
      ) : (
        <>
          {sentAgain ? (
            <AppText role="alert" color="textSecondary" style={styles.centre}>
              We sent a new email.
            </AppText>
          ) : withCode ? (
            <LinkButton label="Send a new email" onPress={sendAgain} />
          ) : null}
          <LinkButton label="Back to log in" onPress={() => go('log in')} />
        </>
      )}
      {__DEV__ ? <LinkButton label="See the demo" onPress={() => switchDemo(true)} /> : null}
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <AppText variant="captionStrong">{label}</AppText>
      {children}
    </View>
  );
}

const LOGO_SIZE = 120;

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flexGrow: 1,
    gap: spacing.md,
    paddingHorizontal: screenPadding.page,
  },
  waiting: {
    paddingVertical: spacing.xl,
  },
  heading: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    marginBottom: spacing.ms,
  },
  centre: {
    textAlign: 'center',
  },
  form: {
    gap: spacing.md,
  },
  field: {
    gap: spacing.sm,
  },
  eye: {
    width: size.tapTarget,
    height: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgot: {
    minHeight: size.tapTarget,
    alignSelf: 'flex-end',
    justifyContent: 'center',
    // The invisible frame around the words is there for your thumb, not for the layout.
    marginVertical: -spacing.sm,
  },
  other: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: spacing.xs,
  },
  or: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  google: {
    minHeight: size.tapTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  privacy: {
    minHeight: size.tapTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
