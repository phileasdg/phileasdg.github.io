// The Wolfram contributions page, laid out in chapters by year. It reads the page's ordinary
// Markdown (headings, "- " lists and the mentee and Instagram cards), so it is edited as before.
const between = (md, a, b) => { const x = md.split(a)[1] || ''; return b ? x.split(b)[0] : x; };
const inline = (t) => t.replace(/\[([^\]]+)\]\((\S+?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
const small = (t) => (t ? `<small>${t}</small>` : '');

function readEvents(md) {
  return between(md, '## Wolfram Events:', '## Wolfram Summer Research Institute').split('\n').filter((l) => l.startsWith('- ')).map((line) => {
    const link = line.match(/^- \[(.*)\]\((\S+)\)\s*$/);
    const [kind, name, ...rest] = (link ? link[1] : line.slice(2)).split(' - ').map((s) => s.replace(/\*/g, '').trim());
    const year = ((link ? link[1] : line).match(/20\d\d/g) || ['Any time']).pop();
    return { year, kind, title: name, url: link ? link[2] : '', detail: rest.join(', ') };
  });
}

// One "## <Programme> Mentee Projects:" section per programme, with a "### <year>" list in each.
// "### 2025 (Another name)" gives the programme its name for that year.
function readMentees(md) {
  const sections = [...md.matchAll(/^## (.+?) Mentee Projects:\s*$([\s\S]*?)(?=^## |(?![\s\S]))/gm)];
  return sections.flatMap(([, programme, block]) => block.split('\n### ').slice(1).flatMap((part) => {
    const year = part.slice(0, 4);
    const name = part.split('\n')[0].match(/\((.+)\)/)?.[1] || programme;
    return part.split(/(?=<a href=)/).map((card) => {
      const m = card.match(/<a href="([^"]+)"[\s\S]*?<img src="([^"]+)"[\s\S]*?wf-title">([\s\S]*?)<\/h4>[\s\S]*?wf-author">([\s\S]*?)<\/span>/);
      const place = card.match(/wf-institution">([\s\S]*?)<\/span>/);
      return m && { year, programme: name, url: m[1], image: m[2], title: m[3], author: m[4], place: place ? place[1] : '' };
    }).filter(Boolean);
  }));
}

export function renderWolframPage(md, title, slug) {
  const writing = inline(between(md, '## Writing:', '## Software').trim().replace(/^- /, ''));
  const groups = [];
  for (const line of between(md, '## Software & Resources:', '## Wolfram Events:').split('\n')) {
    if (line.startsWith('- ')) groups[groups.length - 1]?.items.push(inline(line.slice(2)));
    else if (line.trim()) groups.push({ name: line.trim().replace(/:$/, ''), items: [] });
  }
  const events = readEvents(md);
  const mentees = readMentees(md);
  const insta = [...md.matchAll(/<a href="([^"]+)" class="instagram-card[^"]*"[^>]*><img src="([^"]+)" alt="([^"]*)"/g)];
  const years = [...new Set([...events, ...mentees].map((x) => x.year).filter((y) => /^\d/.test(y)))].sort().reverse();

  const eventList = (y) => `<ul class="wy-events">${events.filter((e) => e.year === y).map((e) => `<li><span>${e.kind}</span><div>${e.url ? `<a class="wy-title" href="${e.url}" target="_blank" rel="noopener">${e.title}</a>` : e.title}${small(e.detail)}</div>${e.url ? `<a class="wy-view" href="${e.url}" target="_blank" rel="noopener" aria-label="View: ${e.title}">View ↗</a>` : ''}</li>`).join('')}</ul>`;
  const chapter = (label, inner, id, cls = '') => `<section class="wy-chapter" id="${id}"><h2 class="wy-year${cls}">${label}</h2><div>${inner}</div></section>`;
  const jumps = [...years.map((y) => [`y${y}`, y]), ['more', 'More'], ['instagram', 'Instagram']]
    .map(([id, name]) => `<a class="c-tag-pill" href="pages/${slug}/#${id}" data-jump="${id}" onclick="event.preventDefault();event.stopPropagation();document.getElementById(this.dataset.jump).scrollIntoView({behavior:'smooth'})"><span class="c-tag-pill__name">${name}</span></a>`).join('');

  const chapters = years.map((y) => {
    const ofYear = mentees.filter((m) => m.year === y);
    const projects = [...new Set(ofYear.map((m) => m.programme))].map((programme) => {
      const cards = ofYear.filter((m) => m.programme === programme).map((m) => `<a class="wy-card" href="${m.url}" target="_blank" rel="noopener"><span class="wy-pic"><img src="${m.image}" alt="" loading="lazy"></span><b>${m.title}</b><small>${m.author}${m.place ? ` · ${m.place}` : ''}</small></a>`).join('');
      return `<h3>Mentee projects · ${programme}</h3><div class="wy-grid">${cards}</div>`;
    }).join('');
    return chapter(y, eventList(y) + projects, `y${y}`);
  }).join('');
  const more = eventList('Any time')
    + `<div class="wy-groups">${groups.map((g) => `<div><h3>${g.name}</h3><ul class="wy-links">${g.items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>`;
  const reel = insta.map(([, url, image, alt]) => `<a class="wy-card" href="${url}" target="_blank" rel="noopener"><img src="${image}" alt="${alt}" loading="lazy"><small>${alt}</small></a>`).join('');

  return `<link rel="stylesheet" href="assets/css/wolfram-page.css"><div class="wrapper"><header class="content__header"><h1 class="content__title">${title}</h1></header><p class="wy-lead">${writing}</p><nav class="wy-nav">${jumps}</nav>${chapters}${chapter('More', more, 'more')}<section class="wy-insta" id="instagram"><h2>Instagram Posts @WolframResearch</h2><div class="wy-posts">${reel}</div></section></div>`;
}
