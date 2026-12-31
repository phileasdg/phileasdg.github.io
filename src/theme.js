// Turns data/theme.json and data/site.json into assets/css/theme.css and index.html.
import fs from 'fs';

const FONTS = {
  system: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
  serif: 'Iowan Old Style,Palatino,Georgia,serif',
  classic: '"Times New Roman",Times,serif',
  rounded: 'ui-rounded,"SF Pro Rounded",-apple-system,sans-serif',
  humanist: 'Avenir Next,Avenir,"Gill Sans",sans-serif',
  mono: 'ui-monospace,Menlo,Consolas,monospace',
  'source-serif': '"Source Serif 4",Georgia,serif',
  'source-sans': '"Source Sans 3",system-ui,sans-serif'
};

// Fonts that have to be fetched; the others are already on the reader's device.
const WEB_FONTS = {
  'source-sans': 'family=Source+Sans+3:wght@400;500;600;700',
  'source-serif': 'family=Source+Serif+4:opsz,wght@8..60,400;8..60,500;8..60,600'
};

const safe = (v) => String(v ?? '').replace(/[;{}<>]/g, '').trim();

export function themeCss(t) {
  const vars = [];
  const add = (name, value) => { if (safe(value)) vars.push(`--${name}:${safe(value)}`); };
  add('color', t.accent_color);
  const hex = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(safe(t.accent_color));
  if (hex) add('color-rgb', hex.slice(1).map((h) => parseInt(h, 16)).join(','));
  add('text-color', t.text_color);
  add('headings-color', t.headings_color);
  add('link-color', t.link_color);
  add('link-color-hover', t.link_hover_color);
  add('body-font', FONTS[t.body_font] || '');
  add('heading-font', FONTS[t.heading_font] || '');
  add('logo-font', FONTS[t.logo_font] || '');
  add('headings-weight', t.heading_weight);
  if (t.heading_font === 'source-serif') add('headings-letter-spacing', '-.012em');
  add('page-width', t.page_width);
  add('entry-width', t.text_width);
  add('border-radius', t.corner_radius);
  let css = `/* Generated from data/theme.json. Edit in the CMS: Site > Look. */\n:root{${vars.join(';')}}\n`;
  const name = parseInt(t.name_weight, 10);
  if (name) css += `.header .logo{font-weight:${name};font-variation-settings:"wght" ${name}}\n`;
  if (t.header_line) css += '.header{border-bottom:1px solid #e8e8ec}\n.navbar .navbar__menu>li.active>a{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.5em}\n';
  if (t.card_style === 'outline') css += 'main article.c-card{box-shadow:none!important;border:1px solid #e8e8ec}\n';
  const fetched = [...new Set([t.body_font, t.heading_font, t.logo_font])].map((f) => WEB_FONTS[f]).filter(Boolean);
  // an @import only counts if it comes before every other rule
  if (fetched.length) css = `@import url("https://fonts.googleapis.com/css2?${fetched.join('&')}&display=swap");\n${css}`;
  if (safe(t.article_text_size)) css += `main.post[data-rendered-route^="posts/"] .content__entry{font-size:${safe(t.article_text_size)}}\n`;
  if (safe(t.background_color)) css += `body{background:${safe(t.background_color)}}\n`;
  if (t.custom_css) css += String(t.custom_css).replace(/<\//g, '<\\/') + '\n';
  return css;
}

const escape = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// The introduction above the posts. No <div> inside: index.html is updated up to the hero's first </div>.
export function renderIntro(intro, portrait = intro?.portrait) {
  if (!intro) return '';
  const links = (intro.links || []).filter((l) => l.label && l.url).map((l) => `<a href="${escape(l.url)}">${escape(l.label)}</a>`).join(' · ');
  // each line of the introduction sits on its own line, with a little space between
  const lines = String(intro.text || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const text = lines.map((l) => `<span class="intro-text">${escape(l)}</span>`).join('') + (links ? `<span class="intro-links">${links}</span>` : '');
  const img = portrait ? `<img class="intro-portrait" src="${escape(portrait)}" alt="">` : '';
  // the portrait can be a link too
  const picture = img && intro.portrait_link ? `<a class="intro-photo" href="${escape(intro.portrait_link)}" aria-label="${escape(intro.portrait_label || 'About me')}">${img}${intro.portrait_label ? `<span class="intro-tip" aria-hidden="true">${escape(intro.portrait_label)}</span>` : ''}</a>` : img;
  return `<section class="intro">${picture}${text ? `<p>${text}</p>` : ''}</section>`;
}

// The portrait is shown small, so use the smallest resized copy when there is one
const smallCopy = (src) => {
  const small = String(src || '').replace(/([^/]+)(\.\w+)$/, 'responsive/$1-xs$2');
  return small && fs.existsSync('.' + (small.startsWith('/') ? '' : '/') + small) ? small : src;
};

const readJson = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null);

export function applyThemeAndSite() {
  const theme = readJson('./data/theme.json');
  if (theme) fs.writeFileSync('./assets/css/theme.css', themeCss(theme), 'utf8');

  const site = readJson('./data/site.json');
  if (!site) return;
  const html = fs.readFileSync('./index.html', 'utf8');
  const hero = renderIntro(site.home_intro, smallCopy(site.home_intro?.portrait));
  const json = JSON.stringify({ title: site.title, footer: site.footer_text, hero }).replace(/</g, '\\u003c');
  const next = html
    .replace(/<script id="site-data">[\s\S]*?<\/script>/, () => `<script id="site-data">window.SITE=${json};</script>`)
    .replace(/<div class="hero">[\s\S]*?<\/div>/, () => `<div class="hero">${hero}</div>`);
  if (next !== html) fs.writeFileSync('./index.html', next, 'utf8');
}
