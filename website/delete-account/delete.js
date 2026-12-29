// The same server and key as in the app. The key may be public: it only lets you knock. What you
// may see or delete is decided by your login. See supabase/1-tables-and-rules.sql.
const SERVER = 'https://vbtlzatrcancddfsntvc.supabase.co';
const KEY = 'sb_publishable_lS3pwQAvQlHP7BScXp4Pvg_6vDS4O15';

const find = (id) => document.getElementById(id);
const parts = { 'log-in': find('log-in'), sure: find('sure'), done: find('done') };

/** Proof that you logged in. Only in this page: closing it forgets it. */
let login = null;

function show(name) {
  for (const [id, part] of Object.entries(parts)) part.hidden = id !== name;
  // So a screen reader says what changed.
  find(`${name}-title`)?.focus();
}

async function ask(path, body) {
  const answer = await fetch(SERVER + path, {
    method: 'POST',
    headers: {
      apikey: KEY,
      'Content-Type': 'application/json',
      ...(login ? { Authorization: `Bearer ${login}` } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });
  const data = await answer.json().catch(() => null);
  if (!answer.ok) throw data ?? {};
  return data;
}

function explain(error) {
  if (error?.error_code === 'invalid_credentials') return 'Email or password is wrong.';
  if (error?.error_code === 'over_request_rate_limit') return 'Too many tries. Wait a few minutes.';
  if (error instanceof Error) return 'No answer from our server. Check your connection and try again.';
  return 'That didn’t work. Try again in a moment.';
}

/** Runs a step while its button waits, and says it if that doesn't work. */
async function run(button, problem, step) {
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'One moment…';
  problem.textContent = '';
  try {
    await step();
  } catch (error) {
    problem.textContent = explain(error);
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
}

parts['log-in'].addEventListener('submit', (event) => {
  event.preventDefault();
  run(event.submitter, find('log-in-problem'), async () => {
    const email = find('email').value.trim();
    const answer = await ask('/auth/v1/token?grant_type=password', {
      email,
      password: find('password').value,
    });
    login = answer.access_token;
    find('password').value = '';
    find('who').textContent = answer.user?.email ?? email;
    show('sure');
  });
});

find('delete').addEventListener('click', (event) =>
  run(event.target, find('sure-problem'), async () => {
    await ask('/rest/v1/rpc/delete_account', {});
    login = null;
    show('done');
  }),
);

find('keep').addEventListener('click', () => {
  login = null;
  show('log-in');
});
