// Visual editing that never rewrites what you did not touch.
// The text is cut into blocks at blank lines. A paragraph, heading or list can be typed into only
// if turning it into formatting and back gives exactly the same characters. Everything else
// (pictures, code, tables, other HTML) is shown as it looks, with its own source box.

export function split(text) {
  const parts = [{ text: '', sep: '' }];
  let fence = false;
  let last = ''; // kind of the previous line
  const lines = String(text || '').split(/(?<=\n)/);
  for (const line of lines) {
    const cur = parts[parts.length - 1];
    const blank = !fence && /^[ \t]*\n?$/.test(line);
    if (blank) { cur.sep += line; continue; }
    const kind = fence || /^\s*```/.test(line) ? 'code' : /^#{1,6} /.test(line) ? 'heading' : /^- /.test(line) ? 'list' : 'text';
    if (/^\s*```/.test(line)) fence = !fence;
    const boundary = cur.text && kind !== 'code' && last !== 'code' && (kind === 'heading' || last === 'heading' || (kind === 'list') !== (last === 'list'));
    last = kind;
    if (cur.sep || boundary) parts.push({ text: line, sep: '' });
    else cur.text += line;
  }
  // A block's final line break belongs to the separator.
  for (const p of parts) if (p.text.endsWith('\n')) { p.text = p.text.slice(0, -1); p.sep = `\n${p.sep}`; }
  return parts;
}
export const join = (parts) => parts.map((p) => p.text + p.sep).join('');

const INLINE_TAGS = ['a', 'em', 'strong', 'b', 'i', 'code', 'sup', 'sub', 'u'];
const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function inlineToHtml(src) {
  const re = /(&(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);)|<(\/?)([a-z]+)((?:\s[^<>]*)?)>|`([^`\n]+)`|\[((?:[^\[\]\n])+)\]\(([^()\s]+)\)|\*\*(?=\S)([^\n]+?)\*\*|\*(?=[^\s*])([^*\n]+?)(?<=[^\s*])\*/g;
  let out = ''; let last = 0; let m;
  while ((m = re.exec(src))) {
    out += escText(src.slice(last, m.index));
    last = re.lastIndex;
    if (m[1] !== undefined) out += `<span data-raw="${escText(m[1])}" contenteditable="false">${m[1]}</span>`;
    else if (m[3] !== undefined) {
      if (!INLINE_TAGS.includes(m[3])) out += escText(m[0]);
      else if (m[2]) out += `</${m[3]}>`;
      else {
        // Keep the tag exactly as written; only a safe link address is made live.
        const href = m[3] === 'a' && /\shref="((?:https?:|mailto:|\/|\.|#)[^"]*)"/.exec(m[4]);
        out += `<${m[3]} data-open="${escText(m[0])}"${href ? ` href="${escText(href[1])}"` : ''}>`;
      }
    } else if (m[5] !== undefined) out += `<code>${escText(m[5])}</code>`;
    else if (m[6] !== undefined) out += `<a data-md="link" href="${escText(m[7])}">${inlineToHtml(m[6])}</a>`;
    else if (m[8] !== undefined) out += `<strong>${inlineToHtml(m[8])}</strong>`;
    else out += `<em>${inlineToHtml(m[9])}</em>`;
  }
  return out + escText(src.slice(last));
}

export function htmlToInline(node) {
  let out = '';
  node.childNodes.forEach((c) => {
    if (c.nodeType === 3) { out += c.nodeValue.replace(/<(?=[a-zA-Z\/!])/g, '&lt;'); return; }
    if (c.nodeType !== 1) return;
    const tag = c.nodeName.toLowerCase();
    const inner = htmlToInline(c);
    const open = c.getAttribute('data-open');
    if (c.getAttribute('data-raw')) out += c.getAttribute('data-raw');
    else if (tag === 'br') out += '\n';
    else if (open) out += `${open}${inner}</${tag}>`;
    else if (!inner) return;
    else if (tag === 'strong' || tag === 'b') out += `**${inner}**`;
    else if (tag === 'em' || tag === 'i') out += `*${inner}*`;
    else if (tag === 'code') out += `\`${inner}\``;
    else if (tag === 'a') out += `[${inner}](${c.getAttribute('href') || ''})`;
    else if (tag === 'div' || tag === 'p') out += `\n${inner}`;
    else out += inner;
  });
  return out;
}

// Returns how to show a block, or null if it can only be edited as source.
export function analyse(text) {
  const pre = /^(?:[ \t]*<\/?div\b[^<>]*>[ \t]*\n?)*/.exec(text)[0];
  let rest = text.slice(pre.length);
  const post = /(?:\n?[ \t]*<\/?div\b[^<>]*>[ \t]*)*$/.exec(rest)[0];
  rest = rest.slice(0, rest.length - post.length);
  if (!rest.trim()) return { type: 'wrapper' };
  const lead = /^\s*/.exec(rest)[0];
  const trail = /\s*$/.exec(rest)[0];
  const core = rest.slice(lead.length, rest.length - trail.length);
  const frame = { pre: pre + lead, post: trail + post };
  if (/\$\$|```/.test(core)) return null;
  const ownLine = !pre || pre.endsWith('\n');
  let m;
  if ((m = /^<(p|h2|h3|h4)(\s[^<>]*)?>([\s\S]*)<\/\1>$/.exec(core)) && !/<\/?(p|h\d|div)\b/.test(m[3])) {
    return { ...frame, type: m[1], open: `<${m[1]}${m[2] || ''}>`, close: `</${m[1]}>`, inner: m[3] };
  }
  if (ownLine && (m = /^(#{2,4}) ([^\n]+)$/.exec(core))) return { ...frame, type: `h${m[1].length}`, open: `${m[1]} `, close: '', inner: m[2] };
  if (ownLine && /^- [^\n]*(\n- [^\n]*)*$/.test(core)) return { ...frame, type: 'ul', items: core.split('\n').map((l) => l.slice(2)) };
  if (ownLine && /^(#|[-*+] |\||!\[|>|\d+\. |<(?!(a|em|strong|b|i|code|sup|sub|u)\b))/.test(core)) return null;
  if (/!\[|<(?!\/?(a|em|strong|b|i|code|sup|sub|u)\b)[a-zA-Z\/!]/.test(core) || /\n(#{1,6} |[-*+] |\||> |\d+\. )/.test(core)) return null;
  return { ...frame, type: 'p', open: '', close: '', inner: core };
}

// The source for an edited block.
export function serialise(info, el) {
  if (info.type === 'ul') {
    const items = [...el.children].map((li) => htmlToInline(li).replace(/\n+/g, ' ').trim()).filter(Boolean);
    return items.length ? info.pre + items.map((i) => `- ${i}`).join('\n') + info.post : null;
  }
  let inner = htmlToInline(el);
  if (info.type !== 'p') inner = inner.replace(/\n+$/, '');
  if (!inner.trim()) return null;
  return info.pre + info.open + inner + info.close + info.post;
}

const make = (tag, className, html) => { const e = document.createElement(tag); if (className) e.className = className; if (html !== undefined) e.innerHTML = html; return e; };

function editableElement(info) {
  const el = make(info.type, 'vis-text', info.type === 'ul'
    ? info.items.map((i) => `<li>${inlineToHtml(i)}</li>`).join('')
    : inlineToHtml(info.inner));
  el.contentEditable = 'true';
  el.spellcheck = true;
  return el;
}

// host: an empty element. render(text) gives the look of a locked block.
export function createVisualEditor({ host, render, onChange }) {
  let parts = [];
  let current = null; // the block last worked in
  let value = '';
  let drawing = false;
  const emit = () => { value = join(parts); onChange(value); };

  function insertAfter(part, text, open) {
    const at = part ? parts.indexOf(part) : parts.length - 1;
    const prev = parts[at];
    const fresh = { text, sep: prev ? prev.sep : '' };
    if (prev && !/\n[ \t]*\n/.test(prev.sep)) prev.sep = '\n\n';
    parts.splice(at + 1, 0, fresh);
    current = fresh;
    draw();
    const card = host.querySelector(`[data-n="${at + 1}"]`);
    if (card) {
      if (open && card.openSource) card.openSource();
      else { const el = card.querySelector('[contenteditable]'); if (el) el.focus(); }
      card.scrollIntoView({ block: 'nearest' });
    }
    emit();
  }

  function remove(part) {
    const at = parts.indexOf(part);
    if (at < 0) return;
    if (at > 0) parts[at - 1].sep = part.sep;
    parts.splice(at, 1);
    current = parts[at - 1] || parts[0] || null;
    draw(); emit();
  }

  function textBlock(part, info, card) {
    const el = editableElement(info);
    const update = () => {
      const next = serialise(info, el);
      part.text = next === null ? info.pre + info.post : next;
      emit();
    };
    el.addEventListener('input', update);
    el.addEventListener('blur', () => {
      if (drawing || serialise(info, el) !== null || info.pre.trim() || info.post.trim()) return;
      const at = parts.indexOf(part);
      if (at < 0 || parts.length < 2) return;
      if (at > 0) parts[at - 1].sep = part.sep;
      parts.splice(at, 1);
      if (current === part) current = parts[at - 1] || parts[0];
      card.remove();
      emit();
    });
    el.addEventListener('paste', (e) => { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
    el.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      if (e.shiftKey) { e.preventDefault(); document.execCommand('insertText', false, '\n'); return; }
      if (info.type === 'ul') return;
      e.preventDefault();
      // Move whatever follows the cursor into a new paragraph.
      const sel = window.getSelection();
      const tail = document.createRange();
      tail.selectNodeContents(el);
      if (sel.rangeCount) tail.setStart(sel.getRangeAt(0).endContainer, sel.getRangeAt(0).endOffset);
      const holder = make('div'); holder.append(tail.extractContents());
      const rest = htmlToInline(holder).trim();
      const post = info.post;
      info.post = '';
      update();
      insertAfter(part, rest + post);
    });
    card.append(el);
  }

  function lockedBlock(part, card) {
    const view = make('div', 'vis-look', render(part.text));
    view.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
    const bar = make('div', 'vis-bar');
    const edit = make('button', '', 'Edit source'); edit.type = 'button';
    const drop = make('button', '', 'Remove'); drop.type = 'button';
    bar.append(edit, drop);
    card.classList.add('vis-locked');
    card.append(bar, view);
    card.openSource = () => {
      const box = make('textarea', 'vis-source');
      box.value = part.text;
      box.rows = Math.min(16, part.text.split('\n').length + 2);
      box.addEventListener('input', () => { part.text = box.value; emit(); });
      const done = make('button', '', 'Done'); done.type = 'button';
      done.addEventListener('click', () => { if (!part.text.trim()) remove(part); else draw(); });
      card.replaceChildren(box, done);
      box.focus();
    };
    edit.addEventListener('click', card.openSource);
    drop.addEventListener('click', () => { if (window.confirm('Remove this block?')) remove(part); });
  }

  function draw() {
    drawing = true;
    const scroll = host.scrollTop;
    host.replaceChildren();
    parts.forEach((part, n) => {
      if (!part.text.trim() && part !== current && parts.length > 1) return;
      let info = part.text.trim() ? analyse(part.text) : { type: 'p', pre: '', post: '', open: '', close: '', inner: '' };
      if (info && info.type === 'wrapper') return;
      // Only allow typing where the round trip is exact.
      if (info && part.text.trim() && serialise(info, editableElement(info)) !== part.text) info = null;
      const card = make('div', 'vis-block');
      card.dataset.n = n;
      card.addEventListener('focusin', () => { current = part; });
      card.addEventListener('mousedown', () => { current = part; });
      if (info) textBlock(part, info, card); else lockedBlock(part, card);
      host.append(card);
    });
    host.scrollTop = scroll;
    drawing = false;
  }

  function setType(type) {
    if (!current) return;
    const info = analyse(current.text);
    if (!info || info.type === 'wrapper') return;
    const inner = info.type === 'ul' ? info.items.join('\n') : info.inner;
    const open = { p: '', h2: '## ', h3: '### ' }[type];
    current.text = info.pre + (type === 'ul' ? inner.split('\n').map((l) => `- ${l}`).join('\n') : open + (type === 'p' ? inner : inner.replace(/\n/g, ' '))) + info.post;
    draw(); emit();
  }

  return {
    load(text) { value = String(text || ''); parts = split(value); current = null; draw(); },
    get value() { return value; },
    setType,
    insert(text, open = true) { insertAfter(current, text, open); },
    paragraph() { insertAfter(current, '', false); },
  };
}
