/** What the server calls it, in words that help. The keys are Supabase's codes and our own. */
const TEXTS: Record<string, string> = {
  invalid_credentials: 'This email and password don’t match. Check them, or tap Forgot password.',
  user_already_exists: 'You already have an account with this email. Log in instead.',
  email_exists: 'You already have an account with this email. Log in instead.',
  weak_password: 'This password is easy to guess. Try a longer one.',
  email_address_invalid: 'This email address doesn’t look right. Check it once more.',
  validation_failed: 'This email address doesn’t look right. Check it once more.',
  otp_expired: 'This code is wrong or too old. Ask for a new one.',
  over_email_send_rate_limit: 'We just sent you an email. Wait a minute, then try again.',
  over_request_rate_limit: 'That was a lot of tries. Wait a few minutes, then try again.',
  email_address_not_authorized: 'Rizen can’t send emails to this address yet.',
  email_not_confirmed: 'Your email isn’t confirmed yet. Open the link in it first.',
  google_is_off: 'Google isn’t ready yet. Use your email for now.',
  access_denied: 'Google didn’t sign you in. Try again, or use your email.',
  flow_state_expired: 'That took a bit long. Try again.',
  flow_state_not_found: 'That took a bit long. Try again.',
  bad_code_verifier: 'Start and finish on the same phone. Try again.',

  wrong_code: 'We don’t know this code. Check it with the friend who sent it.',
  too_many_attempts: 'That was a lot of tries. Wait an hour, then try again.',
  too_many_groups: 'You are in 10 groups, and that is the most. Leave one first.',
  already_nudged: 'Somebody nudged them today already.',
  already_trained: 'They trained today already.',
  not_allowed: 'Your group has changed. Take another look.',
};

/** Supabase puts its code in `code`. What our own functions raise is in `message`. */
export function explainError(error: unknown): string {
  const { code, message } = (error ?? {}) as { code?: string; message?: string };
  const known = TEXTS[code ?? ''] ?? TEXTS[message ?? ''];
  if (known) return known;
  // The server answered, but it has a problem. Supabase gives that the same name as no answer.
  const isServerProblem = ((error as { status?: number } | null)?.status ?? 0) >= 500;
  if (isOffline(error) && !isServerProblem) {
    return 'No connection. Check your internet, then try again.';
  }
  return 'Something went wrong on our side. Try again in a moment.';
}

/** The server didn't answer at all. */
export function isOffline(error: unknown): boolean {
  const { name = '', message = '' } = (error ?? {}) as { name?: string; message?: string };
  return name === 'AuthRetryableFetchError' || /network|fetch|timed? ?out|abort/i.test(message);
}
