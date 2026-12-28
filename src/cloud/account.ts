import type { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { create } from 'zustand';

import { callServer, getSavedLogin, getServer, hasProvider, hasServer } from '@/cloud/client';
import { askGoogle, hasGoogleList } from '@/cloud/google';
import { isDemo, switchDemo } from '@/db/demoMode';

type Account = {
  /** `unknown` for a moment at the start */
  status: 'unknown' | 'signed out' | 'signed in';
  userId: string | null;
  email: string | null;
  /** What you typed when you signed up, or what Google calls you */
  name: string | null;
  /** Supabase renews a login every hour. A new time here also means: the server is there again. */
  validUntil: number | null;
};

const SIGNED_OUT: Account = {
  status: 'signed out',
  userId: null,
  email: null,
  name: null,
  validUntil: null,
};

/** Your account. The app opens once you are signed in: see useAppLock.ts. */
export const useAccount = create<Account>(() => ({ ...SIGNED_OUT, status: 'unknown' }));

function show(session: Session | null) {
  if (!session) {
    useAccount.setState(SIGNED_OUT);
    return;
  }
  const { id, email, user_metadata: details } = session.user;
  const name: unknown = details?.full_name;
  useAccount.setState({
    status: 'signed in',
    userId: id,
    email: email ?? null,
    name: (typeof name === 'string' && name.trim().slice(0, 30)) || null,
    validUntil: session.expires_at ?? null,
  });
}

/** Finds out if you are signed in, and keeps listening. Returns a function that stops it. */
export function watchAccount(): () => void {
  if (isDemo || !hasServer) {
    useAccount.setState(
      isDemo
        ? { ...SIGNED_OUT, status: 'signed in', userId: 'you', email: 'demo@rizen.app' }
        : SIGNED_OUT,
    );
    return () => {};
  }
  // What is on the phone counts, from the first moment. An old login has to be renewed, and without
  // a connection Supabase tries that for half a minute and then says there is none. Only when it has
  // really ended does Supabase remove it and say 'SIGNED_OUT'.
  show(getSavedLogin());
  const { data } = getServer().auth.onAuthStateChange((event, session) => {
    if (session || event === 'SIGNED_OUT') show(session);
  });
  return () => data.subscription.unsubscribe();
}

/** While the app is in the background there is no need to stay signed in for the server. */
export function keepSignedIn(inView: boolean) {
  if (isDemo || !hasServer) return;
  const { auth } = getServer();
  if (inView) auth.startAutoRefresh();
  else auth.stopAutoRefresh();
}

// Each of these throws if it didn't work. explainError() turns that into words.

export async function logIn(email: string, password: string) {
  const { error } = await getServer().auth.signInWithPassword({ email, password });
  if (error) throw error;
}

/** Where the browser and our emails lead back to: the sign-in page of this app */
const getReturnAddress = () => Linking.createURL('sign-in');

/** True if you are in. False if you have to open the link in your email first. */
export async function signUp(name: string, email: string, password: string): Promise<boolean> {
  const { data, error } = await getServer().auth.signUp({
    email,
    password,
    options: { data: { full_name: name }, emailRedirectTo: getReturnAddress() },
  });
  if (error) throw error;
  // Supabase doesn't say it if there is an account already, but this list is empty then.
  if (data.user?.identities?.length === 0) throw { code: 'user_already_exists' };
  return data.session !== null;
}

/** For a new account too: Google and Supabase don't make a difference. */
export async function logInWithGoogle() {
  if (hasGoogleList) {
    const token = await askGoogle();
    // You changed your mind.
    if (!token) return;
    const { error } = await getServer().auth.signInWithIdToken({ provider: 'google', token });
    if (error) throw error;
    return;
  }

  // Or the browser would show you a page full of code.
  if (!(await hasProvider('google'))) throw { message: 'google_is_off' };
  const { data, error } = await getServer().auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: getReturnAddress(),
      skipBrowserRedirect: true,
      // Else it takes the account of last time, and you can't pick another one.
      queryParams: { prompt: 'select_account' },
    },
  });
  if (error) throw error;
  // It comes back to the sign-in page with a code, for finishInApp().
  await Linking.openURL(data.url);
}

/** You are back from the browser: the code in the address is your login. */
export async function finishInApp(code: string) {
  const { error } = await getServer().auth.exchangeCodeForSession(code);
  if (error) throw error;
}

export async function sendPasswordCode(email: string) {
  const { error } = await getServer().auth.resetPasswordForEmail(email);
  if (error) throw error;
}

export async function sendSignUpCode(email: string) {
  const { error } = await getServer().auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: getReturnAddress() },
  });
  if (error) throw error;
}

/** The code from the email: for a new account, or to pick a new password. */
export async function confirmEmailCode(email: string, code: string, newPassword: string | null) {
  const { auth } = getServer();
  const type = newPassword === null ? 'signup' : 'recovery';
  const { error } = await auth.verifyOtp({ email, token: code, type });
  if (error) throw error;
  if (newPassword === null) return;
  const { error: notChanged } = await auth.updateUser({ password: newPassword });
  // The one you had is fine too: the code is used up, and you are in.
  if (notChanged && notChanged.code !== 'same_password') throw notChanged;
}

/** Your data stays on this phone, locked until you log in again. */
export async function signOut() {
  // The demo's account isn't real. Out of it means: to your own data, where you can really log in.
  if (isDemo) return switchDemo(false);
  // Only here: another phone stays signed in.
  const { error } = await getServer().auth.signOut({ scope: 'local' });
  if (error) throw error;
}

/** Removes everything the server has about you. AccountSheet also empties the phone. */
export async function deleteAccount() {
  if (isDemo) return switchDemo(false);
  await callServer('delete_account');
  await getServer().auth.signOut({ scope: 'local' });
}
