// One-click choice of how the screen is shared between writing and preview.
const VIEWS = [['write', 'Write'], ['split', 'Side by side'], ['preview', 'Preview']];
const read = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, value); } catch (e) { /* private window */ } };

// This switch replaces Decap's eye button, so Decap's own preview must stay on.
save('cms.preview-visible', 'true');

const bar = document.createElement('div');
bar.className = 'view-switch';
bar.title = 'Cmd + \\ changes view';

function show(view) {
  save('editor-view', view);
  document.body.dataset.view = view;
  bar.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.view === view));
}
for (const [view, label] of VIEWS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.dataset.view = view;
  b.textContent = label;
  b.addEventListener('mousedown', (e) => e.preventDefault()); // keep the cursor where it is
  b.addEventListener('click', () => show(view));
  bar.append(b);
}
document.body.append(bar);
show(read('editor-view', 'split'));

const onEntry = () => {
  const at = /^#\/collections\/([^/]+)\/(entries\/|new)/.exec(window.location.hash);
  bar.hidden = !at && !window.location.hash.startsWith('#/edit/');
  document.body.dataset.collection = at ? at[1] : '';
};
// Decap changes the address without firing hashchange, so look now and then.
setInterval(onEntry, 300);
onEntry();

document.addEventListener('keydown', (e) => {
  if (bar.hidden || !(e.metaKey || e.ctrlKey) || e.key !== '\\') return;
  e.preventDefault();
  const at = VIEWS.findIndex(([v]) => v === document.body.dataset.view);
  show(VIEWS[(at + 1) % VIEWS.length][0]);
});
