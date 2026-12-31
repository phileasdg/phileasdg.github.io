import { parseMarkdown } from '/src/parser.js';
import { renderBlockPage, mediaPath } from '/src/blocks.js';
import { renderResumeHTML } from '/src/renderers.js';
import { themeCss, renderIntro } from '/src/theme.js';
import { createVisualEditor } from '/admin/visual.js';
import '/admin/fields.js';
import '/admin/layout.js';

const { CMS, h, createClass } = window;
const readJson = (url) => fetch(url, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({}));
const editor = await readJson('/data/editor.json');
if (/^#[0-9a-f]{3,8}$/i.test(editor.accent_color || '')) document.documentElement.style.setProperty('--editor-accent', editor.accent_color);
if (editor.editor_font_size) document.documentElement.style.setProperty('--editor-font-size', `${Number(editor.editor_font_size)}px`);

/* ---------- File formats ---------- */
// Data files that are a plain list: wrap as { items } for the editor, write back unchanged in shape.
CMS.registerCustomFormat('json-list', 'json', {
  fromFile: (text) => ({ items: JSON.parse(text) }),
  toFile: (data) => JSON.stringify(data.items || [], null, 2),
});
// Hand-written HTML pages: the whole file is the body, byte for byte.
CMS.registerCustomFormat('source-html', 'html', {
  fromFile: (text) => ({ body: text }),
  toFile: (data) => data.body || '',
});

/* ---------- Source editor: keeps raw HTML and ![](url =WxH) exactly ---------- */
const enc = (p) => String(p).replace(/ /g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29');

const readMode = () => { try { return localStorage.getItem('editor-mode') || 'visual'; } catch (e) { return 'visual'; } };
const SourceControl = createClass({
  getInitialState() { return { mode: this.props.field.get('language') === 'html' ? 'markdown' : readMode() }; },
  componentDidMount() { this.mediaId = `source-${Math.random().toString(36).slice(2)}`; this.syncVisual(); },
  componentWillUnmount() { this.props.onRemoveMediaControl && this.props.onRemoveMediaControl(this.mediaId); },
  setMode(mode) { try { localStorage.setItem('editor-mode', mode); } catch (e) { /* private window */ } this.setState({ mode }); },
  // The visual editor manages its own contents; reload it only when the text changed elsewhere.
  syncVisual() {
    if (this.state.mode !== 'visual') { this.visual = null; return; }
    if (!this.host) return;
    if (!this.visual || this.visualHost !== this.host) {
      this.visualHost = this.host;
      this.visual = createVisualEditor({ host: this.host, render: (t) => local(parseMarkdown(t)), onChange: (v) => this.props.onChange(v), pickOutput: (use) => { this.useOutput = use; this.picture('output'); } });
      this.visual.load(this.props.value || '');
    } else if ((this.props.value || '') !== this.visual.value) this.visual.load(this.props.value || '');
  },
  shouldComponentUpdate() { return true; },
  componentDidUpdate() {
    this.syncVisual();
    const picked = this.props.mediaPaths && this.props.mediaPaths.get(this.mediaId);
    if (!picked) return;
    this.props.onRemoveInsertedMedia(this.mediaId);
    const paths = typeof picked === 'string' ? [picked] : picked.toJS ? picked.toJS() : picked;
    const kind = this.pending;
    if (kind === 'output') { this.useOutput(paths.map((p) => `![](../../${enc(mediaPath(p))})`).join('\n\n')); return; }
    const text = paths.map((p) => {
      const src = `../../${enc(mediaPath(p))}`;
      return kind === 'figure'
        ? `<figure class="post__image post__image--center">\n<img src="${src}" alt="">\n<figcaption>Caption</figcaption>\n</figure>`
        : `![](${src})`;
    }).join('\n\n');
    this.insert(`\n${text}\n`, '');
  },
  insert(before, after = '') {
    if (this.visual) { this.visual.insert(`${before}${after}`.trim()); return; }
    const box = this.box;
    const value = this.props.value || '';
    const start = box.selectionStart;
    const end = box.selectionEnd;
    const selected = value.slice(start, end);
    const scroll = box.scrollTop;
    this.props.onChange(value.slice(0, start) + before + selected + after + value.slice(end));
    setTimeout(() => { box.focus(); box.selectionStart = start + before.length; box.selectionEnd = start + before.length + selected.length; box.scrollTop = scroll; }, 30);
  },
  picture(kind) {
    this.pending = kind;
    this.props.onOpenMediaLibrary({ controlID: this.mediaId, forImage: true, field: this.props.field });
  },
  size() {
    // Adds or changes the =WIDTHx size of the image the cursor is on.
    const value = this.props.value || '';
    const at = this.box.selectionStart;
    const re = /!\[[^\]]*\]\([^)]*\)/g;
    let m;
    while ((m = re.exec(value))) if (at >= m.index && at <= m.index + m[0].length) break;
    if (!m) return window.alert('Click inside an image first: ![description](address)');
    const size = window.prompt('Size as WIDTHxHEIGHT (for example 560x178, or 560x). Leave empty to remove.', '560x');
    if (size === null) return;
    if (size && !/^\d*x\d*$/.test(size)) return window.alert('Use numbers like 560x178 or 560x');
    let next = m[0].replace(/\s+=\d*x\d*/, '');
    if (size) next = next.replace(/^(!\[[^\]]*\]\(\s*[^\s)]+)/, `$1 =${size}`);
    this.props.onChange(value.slice(0, m.index) + next + value.slice(m.index + m[0].length));
  },
  render() {
    const html = this.props.field.get('language') === 'html';
    const visual = this.state.mode === 'visual';
    // mousedown is cancelled so the text keeps its selection while a button is pressed
    let n = 0;
    const button = (label, fn) => h('button', { type: 'button', key: n++, onMouseDown: (e) => e.preventDefault(), onClick: fn }, label);
    const link = () => {
      if (!visual) return this.insert(...(html ? ['<a href="https://">', '</a>'] : ['[', '](https://)']));
      const sel = window.getSelection();
      const range = sel.rangeCount && sel.getRangeAt(0).cloneRange();
      if (!range || range.collapsed) return window.alert('Select the words to link first.');
      const url = window.prompt('Link address', 'https://');
      if (url) { sel.removeAllRanges(); sel.addRange(range); document.execCommand('createLink', false, url.replace(/ /g, '%20')); }
      return null;
    };
    const emphasis = (label, command, mark, tag) => button(label, () => {
      if (visual) document.execCommand(command);
      else this.insert(html ? `<${tag}>` : mark, html ? `</${tag}>` : mark);
    });
    // A menu that always snaps back to its title
    const menu = (title, items) => h('select', {
      key: title, className: 'ui-menu', value: '', 'aria-label': title,
      onChange: (e) => { const item = items[Number(e.target.value)]; if (item) item[1](); },
    }, h('option', { value: '', disabled: true }, title), items.map(([label], i) => h('option', { key: label, value: i }, label)));
    const block = (before, after) => () => this.insert(before, after);
    const style = visual
      ? [['Paragraph', () => this.visual.setType('p')], ['Code text', () => this.visual.setType('codetext')], ['Heading', () => this.visual.setType('h2')], ['Subheading', () => this.visual.setType('h3')], ['Bulleted list', () => this.visual.setType('ul')]]
      : [['Code text', block('', ' {codetext}')], ['Heading', block('\n## ', '')], ['Subheading', block('\n### ', '')]];
    const inserts = [
      visual && ['New paragraph', () => this.visual.paragraph()],
      ['Picture', () => this.picture('markdown')],
      ['Picture with caption', () => this.picture('figure')],
      !html && ['Wolfram code cell', block('\n:::cell\n```wolfram\n', '\n```\n:::\n')],
      ['Wolfram Cloud notebook', block('\n<iframe src="https://www.wolframcloud.com/obj/', '?_embed=iframe" width="100%" height="600" loading="lazy"></iframe>\n')],
      ...(editor.snippets || []).map((s) => [s.label, block(s.before || '', s.after || '')]),
    ].filter(Boolean);
    const tools = [
      !html && menu('Style', style),
      emphasis(h('b', null, 'B'), 'bold', '**', 'strong'),
      emphasis(h('i', null, 'I'), 'italic', '*', 'em'),
      button('Link', link),
      menu('Insert', inserts),
      !visual && !html && button('Picture size', () => this.size()),
    ].filter(Boolean);
    const tab = (mode, label) => h('button', { type: 'button', key: mode, className: this.state.mode === mode ? 'on' : '', onClick: () => this.setMode(mode) }, label);
    return h('div', { id: this.props.forID },
      h('div', { className: 'src-head' },
        html ? null : h('div', { className: 'src-modes' }, tab('visual', 'Visual'), tab('markdown', 'Markdown')),
        h('div', { className: 'src-toolbar' }, tools)),
      visual
        ? h('div', { key: 'visual', className: 'vis content__entry', ref: (el) => { this.host = el; } })
        : h('textarea', {
          key: 'markdown', className: 'src-text', ref: (el) => { this.box = el; }, value: this.props.value || '', spellCheck: true,
          onChange: (e) => this.props.onChange(e.target.value),
          onFocus: this.props.setActiveStyle, onBlur: this.props.setInactiveStyle,
        }));
  },
});

/* ---------- Previews ---------- */
// Point site-relative media addresses at the local site.
const local = (html) => String(html)
  .replace(/https:\/\/phileasdg\.github\.io\/(media\/)/g, '/$1')
  .replace(/(src|srcset)="(?:\.\.\/)*\/?(media\/)/g, '$1="/$2');
const raw = (html, props = {}) => h('div', { ...props, dangerouslySetInnerHTML: { __html: local(html) } });
const data = (entry) => { const d = entry.get('data'); return d && d.toJS ? d.toJS() : {}; };
const article = (title, inner, extra) => `<div class="wrapper"><article class="content"><header class="content__header"><h1 class="content__title">${title || ''}</h1>${extra || ''}</header><div class="content__inner"><div class="content__entry">${inner}</div></div></article></div>`;

const PostPreview = createClass({
  render() {
    const d = data(this.props.entry);
    const thumb = d.thumbnail ? `<figure class="content__featured-image"><img src="/${mediaPath(d.thumbnail).replace(/^\//, '')}" alt=""></figure>` : '';
    const date = d.date ? `<div class="content__meta"><time>${String(d.date).slice(0, 10)}</time></div>` : '';
    return h('main', { className: 'post' }, raw(article(d.title, parseMarkdown(d.body || ''), date).replace('</header>', `</header>${thumb}`)));
  },
});
const BlockPreview = createClass({
  render() {
    let html;
    try { html = renderBlockPage(data(this.props.entry)); } catch (e) { html = `<p class="pv-note">Preview not ready: ${e.message}</p>`; }
    return h('main', { className: 'post' }, raw(html));
  },
});
const HtmlPreview = createClass({
  render() {
    return h('div', null,
      h('p', { className: 'pv-note' }, 'Lists marked "Rendered dynamically" are filled in on the real site.'),
      raw((data(this.props.entry).body || '').replace(/^<!--[\s\S]*?-->\s*/, '')));
  },
});
const ResumePreview = createClass({
  render() {
    let html;
    try { html = renderResumeHTML(data(this.props.entry)); } catch (e) { html = `<p class="pv-note">Preview not ready: ${e.message}</p>`; }
    return h('main', { className: 'resume-main' }, raw(html));
  },
});
const ListPreview = createClass({
  render() {
    const items = data(this.props.entry).items || [];
    return h('div', { className: 'wrapper' },
      h('p', { className: 'pv-note' }, `${items.length} entries. Save, then use "View site" for the real layout.`),
      h('table', { className: 'pv-table' }, h('tbody', null, items.map((it, i) => {
        const img = it.thumbnail || it.image;
        return h('tr', { key: i },
          h('td', null, img ? h('img', { className: 'pv-thumb', src: `/${mediaPath(img).replace(/^\//, '')}` }) : String(i + 1)),
          h('td', null, h('strong', null, it.title || ''), h('br'), [it.host, it.date, it.category, it.url, it.journalTitle].filter(Boolean).join(' · ')));
      }))));
  },
});
const sample = article('Sample heading', '<p>Body text with a <a href="#">link</a>. Change colours and fonts on the left.</p><h2>A subheading</h2><p>More text to judge spacing and width.</p><pre><code>Plot[Sin[x], {x, 0, 2 Pi}]</code></pre>');
const ThemePreview = createClass({
  render() {
    return h('div', null, h('style', null, themeCss(data(this.props.entry))), h('main', { className: 'post' }, raw(sample)));
  },
});
const SitePreview = createClass({
  render() {
    const d = data(this.props.entry);
    return h('div', null,
      h('header', { className: 'header', style: { position: 'static' } }, h('span', { className: 'logo' }, d.title)),
      raw(`<div class="wrapper"><div class="hero">${renderIntro(d.home_intro, d.home_intro?.portrait && mediaPath(d.home_intro.portrait))}</div></div>`),
      h('footer', { className: 'footer' }, h('div', { className: 'footer__copyright' }, d.footer_text)));
  },
});

['/assets/css/style.css', '/assets/css/wl-customizations.css', '/assets/css/post.css', '/assets/css/blocks.css', '/assets/css/theme.css', '/admin/preview.css']
  .forEach((url) => CMS.registerPreviewStyle(url));
['speaking.css', 'publications.css', 'playgrounds.css', 'art.css'].forEach((f) => CMS.registerPreviewStyle(`/assets/css/${f}`));

// Decap calls saving to this Mac "Publish". Say "Save", so only "Put site online" means public.
const en = CMS.getLocale('en');
if (en) {
  CMS.registerLocale('en', {
    ...en,
    editor: {
      ...en.editor,
      editorToolbar: {
        ...en.editor.editorToolbar,
        publish: 'Save', publishing: 'Saving…', published: 'Saved', publishNow: 'Save now',
        publishAndCreateNew: 'Save and create new', publishAndDuplicate: 'Save and duplicate',
      },
    },
  });
}

CMS.registerWidget('source', SourceControl);
CMS.registerPreviewTemplate('posts', PostPreview);
CMS.registerPreviewTemplate('pages', PostPreview);
CMS.registerPreviewTemplate('blockpages', BlockPreview);
['art_page', 'playgrounds_page'].forEach((n) => CMS.registerPreviewTemplate(n, HtmlPreview));
['resume_en', 'resume_fr'].forEach((n) => CMS.registerPreviewTemplate(n, ResumePreview));
['speaking', 'playgrounds', 'art', 'publications'].forEach((n) => CMS.registerPreviewTemplate(n, ListPreview));
CMS.registerPreviewTemplate('theme', ThemePreview);
CMS.registerPreviewTemplate('site', SitePreview);

/* ---------- Wolfram blocks for the rich-text editor (block pages) ---------- */
CMS.registerEditorComponent({
  id: 'wolfram-code',
  label: 'Wolfram code',
  fields: [{ name: 'code', label: 'Wolfram Language code', widget: 'text' }],
  pattern: /^```(?:wl|wolfram)\n([\s\S]*?)\n```/,
  fromBlock: (match) => ({ code: match[1] }),
  toBlock: (d) => '```wl\n' + (d.code || '') + '\n```',
  toPreview: (d) => local(parseMarkdown('```wl\n' + (d.code || '') + '\n```')),
});
CMS.registerEditorComponent({
  id: 'wolfram-embed',
  label: 'Wolfram Cloud notebook',
  fields: [
    { name: 'url', label: 'Cloud object address (https://www.wolframcloud.com/obj/...)', widget: 'string' },
    { name: 'height', label: 'Height in pixels', widget: 'number', value_type: 'int', default: 600 },
  ],
  pattern: /^<iframe class="wolfram-embed" src="([^"]*?)\?_embed=iframe" width="100%" height="(\d+)" loading="lazy"><\/iframe>/,
  fromBlock: (match) => ({ url: match[1], height: Number(match[2]) }),
  toBlock: (d) => `<iframe class="wolfram-embed" src="${String(d.url || '').split('?')[0].replace(/"/g, '')}?_embed=iframe" width="100%" height="${Number(d.height) || 600}" loading="lazy"></iframe>`,
  toPreview: (d) => `<iframe src="${String(d.url || '').split('?')[0].replace(/"/g, '')}?_embed=iframe" width="100%" height="${Number(d.height) || 600}"></iframe>`,
});

CMS.init();
