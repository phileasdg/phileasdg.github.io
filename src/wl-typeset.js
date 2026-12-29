// Draws the parts of Wolfram code that a notebook shows in two dimensions: subscripts, primes,
// powers of ten, quantities, named symbols and labelled reaction arrows. Only the page changes; copying still gives the code.

// Named characters a notebook shows as a single symbol
const NAMED = { CenterDot: '·', DirectedEdge: '→', UndirectedEdge: '↔', Infinity: '∞', Gamma: 'γ' };

// Units a notebook writes short after a number, as in "100 km"
const UNITS = { Kilometers: 'km', Weeks: 'wk' };

// The arguments of the bracket that opens at `open`, and where it closes
function args(code, open) {
  const out = [];
  let depth = 0;
  let last = open + 1;
  for (let i = open; i < code.length; i++) {
    if ('[({'.includes(code[i])) depth++;
    else if ('])}'.includes(code[i])) {
      if (--depth === 0) { out.push(code.slice(last, i)); return { out, end: i + 1 }; }
    } else if (code[i] === ',' && depth === 1) { out.push(code.slice(last, i)); last = i + 1; }
  }
  return null;
}

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const draw = (code) => typeset(code.trim(), (html) => html, escape);
const arrow = (glyph, over, under = '') =>
  `<span class="wl-arrow"><span>${over}</span><span>${glyph}</span><span>${under}</span></span>`;

// {Transition[a, k, b], Transition[b, k', a]} is a reversible reaction
function reversible(code, at) {
  const pair = args(code, at);
  if (!pair || pair.out.length !== 2) return null;
  const [one, two] = pair.out.map((part) => {
    const text = part.trim();
    const t = text.startsWith('Transition[') && args(text, 10);
    return t && t.end === text.length && t.out.map((a) => a.trim());
  });
  if (!one || !two || one[0] !== two[2] || one[2] !== two[0]) return null;
  return { html: `${draw(one[0])} ${arrow('⇌', draw(one[1]), draw(two[1]))} ${draw(one[2])}`, end: pair.end };
}

function form(code, i) {
  if (code[i] === '{') return reversible(code, i);
  const head = /^(Subscript|CenterDot|Transition)\[/.exec(code.slice(i, i + 11));
  if (head && !/[A-Za-z0-9$`]/.test(code[i - 1] || '')) {
    const a = args(code, i + head[1].length);
    if (!a) return null;
    const [x, y, z] = a.out.map(draw);
    if (head[1] === 'CenterDot' && a.out.length === 2) return { html: `${x}·${y}`, end: a.end };
    if (head[1] === 'Transition' && a.out.length === 3) return { html: `${x} ${arrow('→', y)} ${z}`, end: a.end };
    if (head[1] === 'Subscript' && a.out.length === 2) {
      const prime = code[a.end] === "'" ? '′' : '';
      return { html: `${x}<sub>${y.replace('-', '−')}</sub>${prime}`, end: a.end + prime.length };
    }
    return null;
  }
  const quantity = !/[A-Za-z0-9$`]/.test(code[i - 1] || '') && /^Quantity\[\s*(-?\d+(?:\.\d+)?)\s*,\s*"([A-Za-z]+)"\s*\]/.exec(code.slice(i, i + 40));
  if (quantity && UNITS[quantity[2]]) return { html: `${quantity[1].replace('-', '−')} <span class="wl-unit">${UNITS[quantity[2]]}</span>`, end: i + quantity[0].length };
  const power = !/[\w.]/.test(code[i - 1] || '') && /^10\^(-?\d+)(?![\d.])/.exec(code.slice(i, i + 12));
  if (power) return { html: `10<sup>${power[1]}</sup>`, end: i + power[0].length };
  const named = /^\\\[([A-Za-z]+)\]/.exec(code.slice(i, i + 20));
  if (named && NAMED[named[1]] && code[i - 1] !== '\\') return { html: NAMED[named[1]], end: i + named[0].length };
  return null;
}

// Passes each drawn form to `keep`, which returns what to leave in its place
export function typeset(code, keep, plain = (s) => s) {
  let out = '';
  let last = 0;
  let inString = false;
  for (let i = 0; i < code.length; i++) {
    if (code[i] === '"' && code[i - 1] !== '\\') inString = !inString;
    if (inString) continue;
    const found = form(code, i);
    if (!found) continue;
    // each drawn form carries the code it stands for, so that a hand selection copies the code
    const source = escape(code.slice(i, found.end)).replace(/"/g, '&quot;');
    out += plain(code.slice(last, i)) + keep(`<span class="wl-form" data-code="${source}">${found.html}</span>`);
    last = found.end;
    i = found.end - 1;
  }
  return out + plain(code.slice(last));
}
