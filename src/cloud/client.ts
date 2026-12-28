import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import Storage from 'expo-sqlite/kv-store';

// From .env.local, see docs/supabase-setup.md. Both end up in the app and may be public: what
// protects the data are the rules in supabase/1-tables-and-rules.sql.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

/** False as long as the app doesn't know its server. Everything but accounts and groups works. */
export const hasServer = Boolean(url && key);

/** Where the phone keeps your login */
const LOGIN_KEY = 'login';

let client: SupabaseClient | null = null;

/** Made when it is first needed, so it can't slow down the start of the app. */
export function getServer(): SupabaseClient {
  if (!url || !key) throw new Error('No server: .env.local is missing. See docs/supabase-setup.md');
  client ??= createClient(url, key, {
    // Keeps you signed in. The phone lets no other app read it.
    auth: {
      storage: Storage,
      storageKey: LOGIN_KEY,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      // Coming back from the browser brings a code that is worth nothing outside this phone.
      flowType: 'pkce',
    },
  });
  return client;
}

/** Is this way of signing in switched on in Supabase? Throws without a connection. */
export async function hasProvider(name: 'google'): Promise<boolean> {
  const answer = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key! } });
  const { external } = (await answer.json()) as { external?: Record<string, boolean> };
  return external?.[name] === true;
}

/** The login on this phone, also if it has to be renewed first. */
export function getSavedLogin(): Session | null {
  try {
    return JSON.parse(Storage.getItemSync(LOGIN_KEY) ?? 'null') as Session | null;
  } catch {
    return null;
  }
}

/**
 * The server, as you. Throws if your login can't be renewed right now. Without this check the server
 * would get the question from a stranger, and refuse it.
 */
export async function getServerAsYou(): Promise<SupabaseClient> {
  const server = getServer();
  const { data, error } = await server.auth.getSession();
  if (!data.session) throw error ?? new Error('Not signed in');
  return server;
}

/** Calls one of our functions on the server. */
export async function callServer<T>(name: string, values: object = {}): Promise<T> {
  const { data, error } = await (await getServerAsYou()).rpc(name, values);
  if (error) throw error;
  return data as T;
}
