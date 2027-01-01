// Lays out Wolfram code for the page the way a notebook does: the author's line breaks are kept,
// and each line is indented one tab per level of nesting. Only whitespace ever changes.

// Marks each character as code (0), string (1) or comment (2)
function kinds(code) {
  const k = new Uint8Array(code.length);
  let str = false;
  let depth = 0;
  for (let i = 0; i < code.length; i++) {
    const two = code.substr(i, 2);
    if (str) {
      k[i] = 1;
      if (code[i] === '\\') k[++i] = 1;
      else if (code[i] === '"') str = false;
    } else if (two === '(*') { depth++; k[i] = k[++i] = 2; }
    else if (depth && two === '*)') { depth--; k[i] = k[++i] = 2; }
    else if (depth) k[i] = 2;
    else if (code[i] === '"') { str = true; k[i] = 1; }
  }
  return k;
}

const opens = (s, i) => '[({'.includes(s[i]) || s.startsWith('<|', i);
const closes = (s, i) => '])}'.includes(s[i]) || s.startsWith('|>', i);

export function indentWolfram(code) {
  const k = kinds(code);
  const stack = []; // the line on which each open bracket was opened
  const out = [];
  let start = 0;
  let previous = '';
  code.split('\n').forEach((line, n) => {
    const inString = start > 0 && k[start - 1] === 1 && k[start] === 1;
    const text = line.trim();
    let level = new Set(stack).size;
    // a line carried on from an operator goes one level further in
    if (/(\/\/|:=|->|:>|=|&&|\|\||\+|-|\*|@|<>|\/\.|\/;)$/.test(previous) && !/[[({]$/.test(previous)) level++;
    else if (/^(\/\/|\/\.|\/;|&&|\|\|)/.test(text)) level++;
    out.push(inString ? line : text && '\t'.repeat(level) + text);
    let bare = '';
    for (let i = start; i < start + line.length; i++) {
      if (k[i] !== 2) bare += code[i];
      if (k[i]) continue;
      if (opens(code, i)) stack.push(n);
      else if (closes(code, i)) stack.pop();
    }
    if (bare.trim()) previous = bare.trim();
    start += line.length + 1;
  });
  return out.join('\n');
}

// An iconized expression was never laid out by hand, so its line breaks are chosen afresh:
// it stays on one line if it fits, and otherwise breaks at the arguments of the outer calls.
export function layoutIconized(source, width = 72) {
  let k = kinds(source);
  let flat = '';
  for (let i = 0; i < source.length; i++) {
    if (k[i] || !/\s/.test(source[i])) { flat += source[i]; continue; }
    while (i + 1 < source.length && !k[i + 1] && /\s/.test(source[i + 1])) i++;
    if (flat.endsWith('*)')) flat += '\n';
    else if (flat && !/([[({]|<\|)$/.test(flat) && !/^([\])},]|\|>)/.test(source.slice(i + 1))) flat += ' ';
  }
  return indentWolfram(breakLong(flat.trim(), width));
}

function breakLong(code, width) {
  if (code.length <= width) return code;
  const k = kinds(code);
  const size = (i) => (code.startsWith('<|', i) || code.startsWith('|>', i) ? 2 : 1);
  let depth = 0;
  let open = -1;
  let best = null; // the longest outermost bracket pair
  let commas = [];
  for (let i = 0; i < code.length; i++) {
    if (k[i]) continue;
    if (opens(code, i)) {
      if (depth++ === 0) { open = i; commas = []; }
      i += size(i) - 1;
    } else if (closes(code, i)) {
      if (--depth === 0 && (!best || i - open > best.end - best.open)) best = { open, end: i, commas };
      i += size(i) - 1;
    } else if (depth === 1 && (code[i] === ',' || code[i] === ';')) commas.push(i);
  }
  if (!best || best.end - best.open < 20) return code;
  const start = best.open + size(best.open);
  const closer = code.substr(best.end, size(best.end));
  const cuts = [start - 1, ...best.commas, best.end];
  const parts = cuts.slice(1).map((end, n) => breakLong(code.slice(cuts[n] + 1, end).trim(), width) + (end === best.end ? '' : code[end]));
  // colours show as small swatches, so a list of them stays flat and wraps like text
  const flat = parts.every((p) => /^(RGBColor|Hue|GrayLevel|CMYKColor)\[[^[\]]*\],?$/.test(p));
  return `${code.slice(0, start)}${flat ? parts.join(' ') : `\n${parts.join('\n')}`}${closer}${breakLong(code.slice(best.end + closer.length), width)}`;
}

// A whole code block, "(*iconize:Label*)" markers included
export function formatWolframBlock(code) {
  const laidOut = code.replace(/(\(\*iconize:[^*]+\*\))([\s\S]*?)(\(\*\/iconize\*\))/g,
    (m, a, body, b) => a + layoutIconized(body).replace(/^\t+/gm, '') + b);
  return indentWolfram(laidOut);
}
