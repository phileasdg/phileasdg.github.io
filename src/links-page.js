// The "All links" page: a contents list whose dated sections carry a timeline of what is in them.
// Headings and links come from data/links-page.json; the dots come from the site's own data.
import fs from 'fs';

const read = (f, fallback) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : fallback);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const out = (url) => /^https?:/.test(url);
const link = (url, body, attrs = '') => `<a ${attrs} href="${esc(url)}"${out(url) ? ' target="_blank" rel="noopener"' : ''}>${body}</a>`;

// "2025", "2025-06-01" and "October 27–28, 2026" all occur
function day(s) {
  const text = String(s ?? '');
  if (/^\d{4}$/.test(text)) return { at: new Date(Number(text), 6, 1), yearOnly: true };
  let at = new Date(text);
  if (isNaN(at)) {
    const year = text.match(/\d{4}/)?.[0];
    at = new Date(`${text.match(/[A-Za-z]+ \d+/)?.[0] || 'July 1'}, ${year}`);
  }
  return isNaN(at) ? null : { at };
}

// the same name common.js gives each talk's row on the speaking page
const talkId = (t) => 'talk-' + `${t.date} ${t.title} ${t.host || ''}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function sources() {
  const dated = (list, date, title, url) => list.map((x) => ({ ...day(date(x)), title: title(x), url: url(x) }))
    .filter((x) => x.at).sort((a, b) => a.at - b.at);
  const talksPage = 'pages/guest-lectures-and-public-speaking-events/';
  return {
    posts: dated(read('data/posts.json', []), (p) => p.date, (p) => p.name, (p) => `posts/${p.slug}/`),
    talks: dated(read('data/speaking.json', []), (t) => t.date, (t) => t.title, (t) => `${talksPage}#${talkId(t)}`),
    publications: dated(read('data/publications.json', []).map((p, i) => ({ ...p, row: p.putCode || i })), (p) => p.publicationDate, (p) => p.title, (p) => `pages/publications/#pub-${p.row}`),
    playgrounds: dated(read('data/playgrounds.json', []), (p) => p.date, (p) => p.title, (p) => p.url),
  };
}

export function renderLinksPage() {
  const page = read('data/links-page.json', null);
  if (!page) return null;
  const work = sources();
  const all = Object.values(work).flat();
  const first = Math.min(...all.map((x) => x.at.getFullYear())), last = Math.max(...all.map((x) => x.at.getFullYear()));
  const t0 = new Date(first, 0, 1), t1 = new Date(last + 1, 0, 1);
  const pc = (t) => (100 * (t - t0)) / (t1 - t0);
  const when = (x) => (x.yearOnly ? x.at.getFullYear() : x.at.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }));

  const row = (r) => {
    const items = work[r.timeline] || [];
    const name = link(r.url, esc(r.label), 'class="k-name"');
    if (!items.length) return `<li class="k-row">${name}<span class="k-dots"></span><span class="k-fig"></span><span class="k-note">${esc(r.note)}</span></li>`;
    // dots that would overlap are stacked
    const placed = [];
    for (const item of items) {
      const at = pc(item.at);
      let level = 0;
      while (placed.some((p) => p.level === level && Math.abs(p.at - at) < 1.9)) level++;
      placed.push({ at, level, item });
    }
    const high = Math.max(...placed.map((p) => p.level)) + 1;
    const dots = placed.map((p) => link(p.item.url, '', `class="k-dot" style="left:${p.at.toFixed(2)}%;bottom:${p.level * 7}px" data-what="${esc(p.item.title)}" data-when="${when(p.item)}" aria-label="${esc(p.item.title)}"`)).join('');
    const note = r.note || `Latest: ${items[items.length - 1].title}`;
    return `<li class="k-row">${name}<span class="k-track" style="height:${Math.max(high * 7, 14)}px">${dots}</span><span class="k-fig">${items.length}</span><span class="k-note" data-rest="${esc(note)}">${esc(note)}</span></li>`;
  };

  const years = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const axis = `<span class="k-axis" aria-hidden="true">${years.map((y) => `<i style="left:${pc(new Date(y, 0, 1)).toFixed(2)}%">${y}</i>`).join('')}</span>`;
  const sections = (page.sections || []).map((s) => {
    const rows = s.rows || [];
    return `<section><h2><span class="k-part">${esc(s.heading)}</span>${rows.some((r) => work[r.timeline]?.length) ? axis : ''}</h2><ul>${rows.map(row).join('')}</ul></section>`;
  }).join('');
  const more = (page.more || []).map((l) => link(l.url, esc(l.label) + (out(l.url) ? ' <span>↗</span>' : ''))).join('');

  return `<div class="wrapper"><div class="k"><h1>${esc(page.title || 'All links')}</h1>${sections}${more ? `<section><h2><span class="k-part">${esc(page.more_heading)}</span></h2><p class="k-links">${more}</p></section>` : ''}</div></div>`;
}
