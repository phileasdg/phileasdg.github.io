// The tags page: several views of how tags connect, and what is filed under the chosen one.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function analyse(items, tags) {
  const count = {}, pair = {};
  for (const { tags: ts } of items) for (const a of ts) {
    count[a] = (count[a] || 0) + 1;
    for (const b of ts) if (a < b) pair[a + '|' + b] = (pair[a + '|' + b] || 0) + 1;
  }
  const names = Object.keys(count).sort((a, b) => count[b] - count[a] || a.localeCompare(b));
  const at = (n) => names.indexOf(n);
  const links = Object.entries(pair).map(([k, w]) => { const [a, b] = k.split('|').map(at); return { a, b, w }; }).sort((x, y) => y.w - x.w);
  const near = names.map((_, i) => links.filter((l) => l.a === i || l.b === i).map((l) => [l.a === i ? l.b : l.a, l.w]));
  return {
    names, links, near,
    n: names.map((n) => count[n]),
    slugs: names.map((n) => tags.find((t) => t.name === n).slug),
    weight: (i, j) => pair[[names[i], names[j]].sort().join('|')] || 0,
    items: items.map((i) => ({ ...i, t: i.tags.map(at) })),
  };
}

const svg = (box, cls, label, body) => `<svg class="tg-net ${cls}" viewBox="${box}" role="group" aria-label="${label}">${body}</svg>`;
const node = (d, i, body) => `<g class="tg-n" data-i="${i}" tabindex="0" role="button" aria-label="${esc(d.names[i])}, ${d.n[i]}">${body}</g>`;
const edge = (l, path, width, extra = '') => `<path class="tg-e ${extra}" data-a="${l.a}" data-b="${l.b}" d="${path}" stroke-width="${width.toFixed(2)}"/>`;

// Map: the names are the network. Only each tag's closest ties are drawn until one is chosen.
function map(d, narrow, aspect) {
  const { names, n, links } = d, N = names.length;
  // laid out in the shape of the space it will fill
  const W = narrow ? 390 : 900, H = narrow ? 640 : Math.round(900 / aspect), base = narrow ? 13 : 15, grow = narrow ? 11 : 19;
  const strength = (l) => l.w / Math.sqrt(n[l.a] * n[l.b]);
  const bySt = [...links].sort((x, y) => strength(y) - strength(x));
  const root = names.map((_, i) => i);
  const find = (i) => (root[i] === i ? i : (root[i] = find(root[i])));
  const bone = new Set();
  for (const l of bySt) if (find(l.a) !== find(l.b)) { root[find(l.a)] = find(l.b); bone.add(l); }
  for (let i = 0; i < N; i++) { const l = bySt.filter((x) => x.a === i || x.b === i)[1]; if (l) bone.add(l); }

  const size = (i) => base + grow * Math.sqrt(n[i] / n[0]);
  const ruler = document.createElement('canvas').getContext('2d');
  const box = names.map((name, i) => {
    ruler.font = `${size(i)}px "Source Serif 4", Georgia, serif`;
    return { w: ruler.measureText(name).width + (narrow ? 14 : 28), h: size(i) * 1.5 + (narrow ? 8 : 14) };
  });
  const p = names.map((_, i) => ({ x: W / 2 + Math.cos(i * 2.4) * (30 + i * (narrow ? 8 : 20)), y: H / 2 + Math.sin(i * 2.4) * (30 + i * (narrow ? 18 : 12)) }));
  for (let t = 0; t < 1500; t++) {
    const cool = 1 - t / 1500;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const dx = p[j].x - p[i].x || 0.1, dy = p[j].y - p[i].y || 0.1;
      const f = 420 / Math.max((dx / 1.7) ** 2 + dy * dy, 900) * cool;
      p[i].x -= dx * f * 0.5; p[i].y -= dy * f; p[j].x += dx * f * 0.5; p[j].y += dy * f;
    }
    for (const l of bone) {
      const dx = p[l.b].x - p[l.a].x, dy = p[l.b].y - p[l.a].y, k = 0.01 * cool * (0.4 + strength(l));
      p[l.a].x += dx * k; p[l.a].y += dy * k; p[l.b].x -= dx * k; p[l.b].y -= dy * k;
    }
    for (let i = 0; i < N; i++) { p[i].x += (W / 2 - p[i].x) * 0.006; p[i].y += (H / 2 - p[i].y) * (narrow ? 0.003 : 0.01); }
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const ox = (box[i].w + box[j].w) / 2 - Math.abs(p[j].x - p[i].x), oy = (box[i].h + box[j].h) / 2 - Math.abs(p[j].y - p[i].y);
      if (ox > 0 && oy > 0) {
        if (ox / 3 < oy) { const s = (p[j].x > p[i].x ? 1 : -1) * ox / 2; p[i].x -= s; p[j].x += s; }
        else { const s = (p[j].y > p[i].y ? 1 : -1) * oy / 2; p[i].y -= s; p[j].y += s; }
      }
    }
    for (let i = 0; i < N; i++) {
      p[i].x = Math.min(W - box[i].w / 2, Math.max(box[i].w / 2, p[i].x));
      p[i].y = Math.min(H - box[i].h / 2, Math.max(box[i].h / 2, p[i].y));
    }
  }
  const x0 = Math.min(...p.map((q, i) => q.x - box[i].w / 2)), x1 = Math.max(...p.map((q, i) => q.x + box[i].w / 2));
  const y0 = Math.min(...p.map((q, i) => q.y - box[i].h / 2)), y1 = Math.max(...p.map((q, i) => q.y + box[i].h / 2));
  return svg(`${x0} ${y0} ${x1 - x0} ${y1 - y0}`, 'tg-map', 'Tag map',
    links.map((l) => edge(l, `M${p[l.a].x} ${p[l.a].y}L${p[l.b].x} ${p[l.b].y}`, 0.8 + 2 * l.w / links[0].w, bone.has(l) ? '' : 'tg-quiet')).join('')
    + names.map((name, i) => node(d, i, `<text class="tg-word" x="${p[i].x}" y="${p[i].y + size(i) * 0.32}" text-anchor="middle" font-size="${size(i)}">${esc(name)}</text>`)).join(''));
}

// Arcs and grid: one column of names. Arcs on the left join tags that share posts; dots on the right count them.
// Unless the window is wide, the two halves go one above the other, each drawn about as wide as a phone.
const stacked = window.matchMedia('(max-width: 70em)');
function arcs(d) {
  const narrow = stacked.matches;
  const { names, n, links } = d, N = names.length;
  const A = narrow ? 130 : 250, G = narrow ? 138 : A + 190, T = narrow ? 134 : 132, S = 26;
  const C = narrow ? (360 - G) / N : S; // a grid cell: square, and smaller when there is little room
  const y = (i) => (narrow ? 8 : T) + i * S + S / 2, x = (j) => G + j * C + C / 2, gy = (i) => T + i * C + C / 2;
  const curves = [...links].reverse().map((l) => {
    const [i, j] = l.a < l.b ? [l.a, l.b] : [l.b, l.a];
    const ry = (y(j) - y(i)) / 2, rx = ry * (A - 12) / ((S * (N - 1)) / 2);
    return `<path class="tg-e tg-arc" data-a="${i}" data-b="${j}" d="M${A} ${y(i)}A${rx} ${ry} 0 0 0 ${A} ${y(j)}" stroke-width="${(0.6 + 4 * l.w / links[0].w).toFixed(2)}"/>`;
  }).join('');
  let grid = '', rows = '', heads = '';
  names.forEach((name, i) => {
    const foot = narrow ? gy(i) + C / 2 : y(i) + S / 2;
    grid += `<line class="tg-rule" x1="${G}" x2="${G + C * N}" y1="${foot}" y2="${foot}"/>`;
    rows += node(d, i, `<rect class="tg-hit" x="${A - 8}" y="${y(i) - S / 2}" width="${G - A + 8}" height="${S}"/><circle class="tg-end" cx="${A}" cy="${y(i)}" r="${2 + 5 * Math.sqrt(n[i] / n[0])}"/><text class="tg-label" x="${A + 14}" y="${y(i) + 5}">${esc(name)} <tspan class="tg-c">${n[i]}</tspan></text>`);
    // the other names repeat the row names, so keyboard users only meet the rows
    const again = (body) => `<g class="tg-n" data-i="${i}" aria-hidden="true">${body}</g>`;
    heads += again(`<text class="tg-label" transform="translate(${x(i) + (narrow ? 4 : 0)} ${T - 8}) rotate(${narrow ? -90 : -50})">${esc(name)}</text>`);
    if (narrow) heads += again(`<rect class="tg-hit" x="0" y="${gy(i) - C / 2}" width="${G}" height="${C}"/><text class="tg-label" x="${G - 6}" y="${gy(i) + 3.5}" text-anchor="end">${esc(name)}</text>`);
  });
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const w = i === j ? n[i] : d.weight(i, j);
    const r = narrow ? C * (0.18 + 0.32 * Math.sqrt(w / n[0])) : 2 + 9 * Math.sqrt(w / n[0]);
    if (w) grid += `<circle class="${i === j ? 'tg-own' : 'tg-e tg-dot'}" data-a="${i}" data-b="${j}" cx="${x(j)}" cy="${narrow ? gy(i) : y(i)}" r="${r.toFixed(1)}"><title>${esc(names[i])}${i === j ? '' : ' + ' + esc(names[j])}: ${w}</title></circle>`;
  }
  const label = 'Tags as arcs and a grid';
  if (narrow) return svg(`0 0 360 ${N * S + 16}`, 'tg-arcs', label, curves + rows) + svg(`0 0 360 ${T + C * N + 4}`, 'tg-arcs tg-small', label, grid + heads);
  return svg(`0 0 ${G + S * N + 90} ${T + S * N + 4}`, 'tg-arcs', label, curves + grid + rows + heads);
}

const pill = (d, i, num) => `<button type="button" class="tg-pill" data-pick="${i}">${esc(d.names[i])}<i>${num}</i></button>`;

function list(d) {
  const alpha = d.names.map((_, i) => i).sort((a, b) => d.names[a].localeCompare(d.names[b]));
  const letter = (i) => d.names[i][0].toUpperCase();
  return `<div class="tg-az">${[...new Set(alpha.map(letter))].map((L) => `<div><b>${L}</b><span>${alpha.filter((i) => letter(i) === L).map((i) => pill(d, i, d.n[i])).join('')}</span></div>`).join('')}</div>`;
}

const VIEWS = { map: ['Map', map], arcs: ['Arcs and grid', arcs], list: ['List', list] };

export function renderTagsPage(mainEl, { items, tags, basePath, focus, view }) {
  const d = analyse(items, tags);
  const narrow = window.matchMedia('(max-width: 48em)').matches;
  const offered = ['map', 'arcs', 'list'];
  // older links asked for the ring or the grid, which are now one view
  const asked = view === 'ring' || view === 'grid' ? 'arcs' : view;
  let shown = offered.includes(asked) ? asked : offered[0];
  let picked = d.slugs.indexOf(focus);

  mainEl.innerHTML = `<div class="wrapper"><div class="tg">
    <header class="tg-head">
      <h1>Tags</h1>
      <nav class="tg-tabs" aria-label="View">${offered.map((k) => `<button type="button" data-view="${k}">${VIEWS[k][0]}</button>`).join('')}</nav>
      <input class="tg-find" type="search" placeholder="Find a tag" aria-label="Find a tag" autocomplete="off">
    </header>
    <div class="tg-stage"></div>
    <section class="tg-about" aria-live="polite"></section>
  </div></div>`;
  const root = mainEl.querySelector('.tg'), stage = root.querySelector('.tg-stage'), about = root.querySelector('.tg-about');

  const light = (i, other) => {
    const pair = other !== undefined && other !== i;
    const set = new Set(pair ? [i, other] : [i, ...(i < 0 ? [] : d.near[i].map((x) => x[0]))]);
    stage.querySelectorAll('.tg-net').forEach((net) => {
      net.classList.toggle('on', i >= 0);
      net.querySelectorAll('.tg-n').forEach((g) => g.classList.toggle('lit', set.has(+g.dataset.i)));
      net.querySelectorAll('[data-a]').forEach((x) => {
        const a = +x.dataset.a, b = +x.dataset.b;
        x.classList.toggle('lit', pair ? (a === i && b === other) || (a === other && b === i) : a === i || b === i);
      });
    });
    stage.querySelectorAll('[data-pick]').forEach((b) => b.classList.toggle('picked', +b.dataset.pick === i));
  };

  const remember = () => {
    const q = new URLSearchParams();
    if (picked >= 0) q.set('focus', d.slugs[picked]);
    if (shown !== offered[0]) q.set('view', shown);
    history.replaceState(null, '', window.location.pathname + (q.size ? '?' + q : ''));
  };

  const pick = (i) => {
    picked = i;
    light(i);
    about.hidden = i < 0;
    if (i < 0) { about.innerHTML = ''; return; }
    const under = d.items.filter((t) => i < 0 || t.t.includes(i)).sort((a, b) => new Date(b.date) - new Date(a.date));
    about.innerHTML = `<div class="tg-about-head">
        <h2><a href="${basePath}/tags/${d.slugs[i]}/">${esc(d.names[i])}</a></h2>
        <p>${under.length} ${under.length === 1 ? 'item' : 'items'}</p>
      </div>
      ${!d.near[i].length ? '' : `<div class="tg-near"><span>Often alongside</span>${d.near[i].slice(0, 6).map(([j, w]) => pill(d, j, w)).join('')}</div>`}
      <ul>${under.map((t) => `<li><a href="${esc(t.url)}">${esc(t.title)}</a><small>${t.kind}, ${new Date(t.date).getFullYear() || ''}</small></li>`).join('')}</ul>`;
  };

  const show = (name) => {
    shown = name;
    root.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === name));
    stage.className = `tg-stage is-${name}`;
    stage.innerHTML = VIEWS[name][1](d, narrow, (stage.clientWidth || 9) / (stage.clientHeight || 5));
    stage.querySelectorAll('.tg-n').forEach((g) => {
      g.addEventListener('mouseenter', () => light(+g.dataset.i));
      g.addEventListener('mouseleave', () => light(picked));
    });
    stage.querySelectorAll('.tg-arcs [data-a]').forEach((x) => {
      x.addEventListener('mouseenter', () => light(+x.dataset.a, +x.dataset.b));
      x.addEventListener('mouseleave', () => light(picked));
    });
    light(picked);
  };

  root.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]'), n = e.target.closest('.tg-n'), p = e.target.closest('[data-pick]');
    if (v) show(v.dataset.view);
    else if (n) pick(+n.dataset.i);
    else if (p) pick(+p.dataset.pick);
    else if (e.target.closest('.tg-arcs [data-a]')) pick(+e.target.closest('[data-a]').dataset.a);
    else if (e.target.closest('.tg-net')) pick(-1);
    else return;
    remember();
  });
  root.addEventListener('keydown', (e) => {
    const n = e.target.closest('.tg-n');
    if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+n.dataset.i); remember(); }
  });
  const find = root.querySelector('.tg-find');
  find.addEventListener('input', () => {
    const q = find.value.trim().toLowerCase();
    // a name that starts with what was typed beats one that only contains it
    const names = d.names.map((x) => x.toLowerCase());
    let i = names.findIndex((x) => x.startsWith(q));
    if (i < 0) i = names.findIndex((x) => x.includes(q));
    if (!q) i = -1;
    pick(i);
    remember();
  });

  stacked.addEventListener('change', () => { if (shown === 'arcs' && stage.isConnected) show(shown); });

  pick(picked);
  // the map measures its words, so it is drawn once the fonts are in
  return (document.fonts?.load('20px "Source Serif 4"') || Promise.resolve()).catch(() => {}).then(() => show(shown));
}
