// The code of the group is after the # in the address. A browser keeps that part to itself, so it
// never reaches a server.
const LENGTH = 6;

const invite = document.getElementById('invite');
const noCode = document.getElementById('no-code');
const copy = document.getElementById('copy');

function readCode() {
  const code = location.hash.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const complete = code.length === LENGTH;
  invite.hidden = !complete;
  noCode.hidden = complete;
  if (!complete) return;
  document.getElementById('code').textContent = code;
  document.getElementById('open').href = `rizen://join/${code}`;
}

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(document.getElementById('code').textContent);
    copy.textContent = 'Copied';
  } catch {
    copy.textContent = 'Hold the code to copy it';
  }
  setTimeout(() => (copy.textContent = 'Copy the code'), 2500);
});

addEventListener('hashchange', readCode);
readCode();
