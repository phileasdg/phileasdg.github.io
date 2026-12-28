// The "Put site online" button. Decap's own "Publish" only saves files on this Mac.
const el = (tag, text, className) => Object.assign(document.createElement(tag), { textContent: text || '', className: className || '' });
const call = (method) => fetch('/api/publish', { method, headers: { 'X-Editor': '1' } }).then((r) => r.json());

const button = el('button', 'Put site online', 'online-button');
const panel = el('dialog', '', 'online-panel');
document.body.append(button, panel);

function show(title, body, list, actions = []) {
  const close = el('button', 'Close');
  close.onclick = () => panel.close();
  panel.replaceChildren(el('h2', title), el('p', body), ...(list ? [el('pre', list)] : []), ...actions, close);
  if (!panel.open) panel.showModal();
}

button.onclick = async () => {
  show('Put site online', 'Looking for changes…');
  try {
    const s = await call('GET');
    if (!s.ok) return show('Cannot publish yet', s.message || s.error);
    if (!s.files.length && !s.others && !s.waiting) return show('Up to date', 'There is nothing new to publish.');
    const go = el('button', 'Publish to the public website', 'primary');
    go.onclick = async () => {
      go.disabled = true;
      show('Publishing', 'Building, checking and uploading. Keep this window open…');
      try {
        const r = await call('POST');
        show(r.ok ? 'Done' : 'Not published', '', r.message || r.error);
      } catch (e) {
        show('Not published', 'The editor stopped responding. Check its Terminal window.');
      }
    };
    const extra = s.others ? ` Plus ${s.others} files the site builds itself.` : '';
    show('Put site online', `This will make these changes public.${extra}`, s.files.join('\n') || '(only rebuilt files)', [go]);
  } catch (e) {
    show('Cannot publish', 'The editor is not responding.');
  }
};
