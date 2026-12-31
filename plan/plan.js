// The id of the plan is after the # in the address. A browser keeps that part to itself, so it never
// reaches a server.
const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

function readId() {
  const id = location.hash.slice(1).toLowerCase();
  const complete = ID.test(id);
  document.getElementById('plan').hidden = !complete;
  document.getElementById('cut-off').hidden = complete;
  if (complete) document.getElementById('open').href = `rizen://shared/${id}`;
}

addEventListener('hashchange', readId);
readId();
