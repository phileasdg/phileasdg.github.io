import fs from 'fs';
import path from 'path';
import { getResponsiveSrcsetAndSizes } from './images.js';
import { formatWolframBlock, indentWolfram } from './wl-format.js';
import { typeset } from './wl-typeset.js';

// Entities show as they do in a notebook, in code and in output alike: common name, then type.
// data/entity-names.json holds what Wolfram calls each one; anything missing is worked out from the expression.
const ENTITY = /Entity\s*\[\s*"([A-Za-z]+)"\s*,\s*(?:"([^"]*)"|\{\s*"([^"]*)"[^{}]*\})\s*\]/g;
let entityNames = null;
function entityChip(expr, type, name) {
  if (!entityNames) {
    try { entityNames = JSON.parse(fs.readFileSync('./data/entity-names.json', 'utf8')); } catch (err) { entityNames = {}; }
  }
  const words = (t) => t.replace(/::.*$/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
  const [label, kind] = entityNames[expr.replace(/\s+/g, '')] || [words(name), words(type).toLowerCase()];
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  return `<span class="wl-entity-container"><span class="wl-entity-pill" title="Click to copy: ${esc(expr)}"><span class="wl-entity-label">${esc(label)}</span><span class="wl-entity-type">${esc(kind)}</span></span><span class="wl-entity-text" style="display: none !important;">${esc(expr)}</span></span>`;
}

function processWolframCode(rawCode) {
  let code = rawCode;
  const widgets = [];
  
  // 0. Regions marked as iconized in the notebook: (*iconize:Label*) ... (*/iconize*)
  code = code.replace(/\(\*iconize:([^*]+)\*\)([\s\S]*?)\(\*\/iconize\*\)/g, (match, label, body, offset, whole) => {
    const content = indentWolfram(body);
    // how far in the chip's line sits, so an opened chip and the code after it keep that indent
    const lead = 2 * /^\t*/.exec(whole.slice(whole.lastIndexOf('\n', offset) + 1))[0].length;
    const id = `__WIDGET_ICON_${widgets.length}__`;
    const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    widgets.push({
      id,
      // A list shows as {\u2026} in a notebook, anything else as Head[\u2026]
      html: `<span class="wl-assoc-container" style="--lead:${lead}ch"><span class="wl-assoc-pill" role="button" tabindex="0" aria-expanded="false" title="Iconized in the notebook. Click to show or hide."><span class="wl-assoc-label">${label === 'String' ? '"\u2026"' : label === 'List' ? '{\u2026}' : `${safe(label)}[\u2026]`}</span><span class="wl-assoc-toggle">+</span></span><span class="wl-assoc-content wl-assoc-collapsed${content.includes('\n') ? ' is-block' : ''}" style="display:none;">${processWolframCode(content)}</span><span class="wl-assoc-text" style="display: none !important;">${safe(content)}</span></span>`
    });
    return id;
  });

  // 0.25 A picture that sits inside the code, as in "input = [picture];": (*picture:URL*)code(*/picture*)
  // shows the picture, and copying gives the code.
  code = code.replace(/\(\*picture:([^*\s]+)\*\)([\s\S]*?)\(\*\/picture\*\)/g, (match, url, body) => {
    const id = `__WIDGET_PICTURE_${widgets.length}__`;
    const safe = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    widgets.push({ id, html: `<span class="wl-form wl-picture" data-code="${safe(body)}"><img src="${safe(url)}" alt="picture used as input" width="120" height="120">&nbsp;</span>` }); // the space keeps the highlighter from moving the picture
    return id;
  });

  // 0.5 Subscripts, primes and reaction arrows, as the notebook draws them
  code = typeset(code, (html) => {
    const id = `__WIDGET_FORM_${widgets.length}__`;
    widgets.push({ id, html });
    return id;
  });

  // 1. Entities
  code = code.replace(ENTITY, (match, type, name, first) => {
    const id = `__WIDGET_ENTITY_${widgets.length}__`;
    widgets.push({ id, html: entityChip(match, type, name ?? first) });
    return id;
  });

  // 2. RGBColors
  code = code.replace(/RGBColor\s*\[\s*([0-9.eE\-+]+`?)\s*,\s*([0-9.eE\-+]+`?)\s*,\s*([0-9.eE\-+]+`?)\s*(?:,\s*([0-9.eE\-+]+`?)\s*)?\]/g, (match, r, g, b, a) => {
    const id = `__WIDGET_COLOR_${widgets.length}__`;
    const parseWLNumber = (str) => parseFloat(str.replace('`', ''));
    const r255 = Math.round(parseWLNumber(r) * 255);
    const g255 = Math.round(parseWLNumber(g) * 255);
    const b255 = Math.round(parseWLNumber(b) * 255);
    const alpha = a !== undefined ? parseWLNumber(a) : 1;
    widgets.push({
      id,
      html: `<span class="wl-color-container"><span class="wl-color-swatch" title="Click to copy code: ${match.replace(/"/g, '&quot;')}" style="background-color: rgba(${r255}, ${g255}, ${b255}, ${alpha})"></span><span class="wl-color-text" style="display: none !important;">${match}</span></span>`
    });
    return id;
  });

  // 3. Iconized (Associations, Lists & Objects) - Bracket-balanced matching
  let result = '';
  let i = 0;
  while (i < code.length) {
    const matchIndex = code.indexOf('Iconize[', i);
    if (matchIndex === -1) {
      result += code.slice(i);
      break;
    }
    result += code.slice(i, matchIndex);
    
    let depth = 1;
    let inString = false;
    let escape = false;
    let j = matchIndex + 8; // length of 'Iconize['
    
    while (j < code.length && depth > 0) {
      const char = code[j];
      if (escape) {
        escape = false;
      } else if (char === '\\') {
        escape = true;
      } else if (char === '"') {
        inString = !inString;
      } else if (!inString) {
        if (char === '[') depth++;
        else if (char === ']') depth--;
      }
      j++;
    }
    
    if (depth === 0) {
      const fullMatch = code.slice(matchIndex, j);
      const argsString = code.slice(matchIndex + 8, j - 1).trim();
      
      let content = argsString;
      let label = null;
      
      const labelMatch = argsString.match(/,\s*"([^"]+)"\s*$/);
      if (labelMatch) {
        label = labelMatch[1];
        content = argsString.slice(0, labelMatch.index).trim();
      }
      
      const isList = content.startsWith('{');
      const lbl = label || (isList ? "List" : "Association");
      const openB = isList ? "{" : "&lt;|";
      const closeB = isList ? "}" : "|&gt;";
      
      const id = `__WIDGET_ASSOC_${widgets.length}__`;
      widgets.push({
        id,
        html: `<span class="wl-assoc-container"><span class="wl-assoc-pill" title="Click to toggle expand/collapse. Alt/Option-click to copy code."><span class="wl-assoc-bracket">${openB}</span><span class="wl-assoc-label">${lbl}</span><span class="wl-assoc-bracket">${closeB}</span><span class="wl-assoc-divider"></span><span class="wl-assoc-toggle">+</span></span><span class="wl-assoc-content wl-assoc-collapsed" style="display:none;">${content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span><span class="wl-assoc-text" style="display: none !important;">${fullMatch.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span></span>`
      });
      
      result += id;
      i = j;
    } else {
      result += 'Iconize[';
      i = matchIndex + 8;
    }
  }
  code = result;

  // A list of chips on its own line flows like text, with every wrapped line indented to the
  // list's starting column. No line breaks are typed into it, so it fits any screen width.
  code = code.replace(/^([ \t]*)(\{(?:__WIDGET_(?:ENTITY|ICON|COLOR)_\d+__(?:, )?){4,}\}.*)$/gm, (match, indent, rest) => {
    const open = `__WIDGET_FLOW_${widgets.length}__`;
    widgets.push({ id: open, html: `<span class="wl-flow" style="width:calc(100% - ${indent.replace(/\t/g, '  ').length}ch)">` });
    const close = `__WIDGET_FLOW_${widgets.length}__`;
    widgets.push({ id: close, html: '</span>' });
    return `${indent}${open}${rest}${close}`;
  });

  // A comma or closing bracket never drops to the next line away from its chip
  code = code.replace(/(__WIDGET_(?:ENTITY|ICON|COLOR)_\d+__)([,;\]})]+)/g, (match, chip, punctuation) => {
    const open = `__WIDGET_KEEP_${widgets.length}__`;
    widgets.push({ id: open, html: '<span class="wl-keep">' });
    const close = `__WIDGET_KEEP_${widgets.length}__`;
    widgets.push({ id: close, html: '</span>' });
    return `${open}${chip}${punctuation}${close}`;
  });

  // Escape the rest of the string to avoid HTML injection
  code = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Re-inject the HTML widgets in reverse order to handle nested widgets
  for (let idx = widgets.length - 1; idx >= 0; idx--) {
    const widget = widgets[idx];
    code = code.replaceAll(widget.id, widget.html);
  }

  return code;
}


// An output that is data, not a picture: "```wolfram-output [file]" shows text, and
// "```wolfram-objects file [list]" shows one summary box per line ("Head | detail | detail | thumbnail").
// The copy button fetches the file, which holds the whole expression; without a file it copies the text.
function renderResult(lang, file, flag, lines) {
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let body;
  if (lang === 'wolfram-entities') {
    const chips = lines.filter((l) => l.trim()).map((l) => l.trim().replace(ENTITY, (m, type, name, first) => entityChip(m, type, name ?? first))).join('');
    body = `<div class="wl-objects wl-entities${flag === 'list' ? ' is-list' : ''}">${chips}</div>`;
  } else if (lang === 'wolfram-objects') {
    const boxes = lines.filter((l) => l.trim()).map((l) => {
      const parts = l.split('|').map((p) => p.trim());
      if (parts.length < 2) return `<span class="wl-more">\u2026 ${esc(parts[0])}</span>`;
      const thumb = /\.(png|jpg|gif|webp)$/i.test(parts[parts.length - 1]) ? parts.pop() : '';
      return `<span class="wl-object">${thumb ? `<img src="${esc(thumb)}" alt="" width="40" height="40" loading="lazy">` : ''}<span><b>${esc(parts[0])}</b>${parts.slice(1).map((p) => `<small>${esc(p)}</small>`).join('')}</span></span>`;
    }).join('');
    body = `<div class="wl-objects${flag === 'list' ? ' is-list' : ''}">${boxes}</div>`;
  } else {
    body = `<div class="wl-result-text">${esc(lines.join('\n'))}</div>`;
  }
  return `<div class="wl-result">${body}<button type="button" class="wl-result-copy" title="Copy this output as code" aria-label="Copy this output as code"${file ? ` data-copy-src="${esc(file)}"` : ''}></button></div>`;
}

// Helper to split cells by pipe, ignoring escaped pipes
export function splitCells(row) {
  const cells = [];
  let current = '';
  for (let j = 0; j < row.length; j++) {
    if (row[j] === '|' && (j === 0 || row[j - 1] !== '\\')) {
      cells.push(current);
      current = '';
    } else {
      current += row[j];
    }
  }
  cells.push(current);

  let result = cells.map(c => c.trim().replace(/\\\|/g, '|'));
  if (row.trim().startsWith('|')) {
    result.shift();
  }
  if (row.trim().endsWith('|') && result.length > 0) {
    result.pop();
  }
  return result;
}

// Helper to parse alignments from separator row
export function parseAlignments(separatorRow) {
  const cells = splitCells(separatorRow);
  return cells.map(cell => {
    const trimmed = cell.trim();
    const alignLeft = trimmed.startsWith(':');
    const alignRight = trimmed.endsWith(':');
    if (alignLeft && alignRight) return 'center';
    if (alignRight) return 'right';
    if (alignLeft) return 'left';
    return '';
  });
}

// Underscores and asterisks written inside <code> tags are code, not emphasis
const keepCodeLiteral = (text) => text.replace(/(<code>)([^<]*)(<\/code>)/g, (m, a, code, b) => a + code.replace(/_/g, '&#95;').replace(/\*/g, '&#42;') + b);

// Underscores and asterisks in a web address belong to it, not to emphasis
const literal = (s) => s.replace(/_/g, '&#95;').replace(/\*/g, '&#42;');
// A link's address may itself hold one level of brackets, as DOIs often do
const LINK = /\[([^\]]+)\]\(((?:[^()]|\([^()]*\))+)\)/g;
const toLink = (m, text, url) => `<a href="${literal(url)}">${/^https?:\/\//.test(text) ? literal(text) : text}</a>`;
const keepAddressesLiteral = (text) => text.replace(/https?:\/\/[^\s<>"`)\]]+/g, literal);

// Helper to parse inline markdown elements
export function parseInlineMarkdown(text) {
  let processed = keepCodeLiteral(text);

  // 1. Links
  processed = processed.replace(LINK, toLink);

  // 2. Temporarily extract HTML tags
  const htmlTags = [];
  processed = processed.replace(/<[^>]+>/g, (match) => {
    htmlTags.push(match);
    return `%%HTMLTAGPLACEHOLDER${htmlTags.length - 1}%%`;
  });

  // 3. Temporarily extract inline code
  const codeBlocks = [];
  processed = processed.replace(/`([^`]+)`/g, (match, code) => {
    codeBlocks.push(code);
    return `%%CODEPLACEHOLDER${codeBlocks.length - 1}%%`;
  });

  processed = keepAddressesLiteral(processed);

  // 4. Bold
  processed = processed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // 5. Italic
  processed = processed.replace(/\*(.*?)\*/g, '<em>$1</em>');
  processed = processed.replace(/_(.*?)_/g, '<em>$1</em>');

  // 6. Restore inline code
  processed = processed.replace(/%%CODEPLACEHOLDER(\d+)%%/g, (match, index) => {
    const escapedCode = codeBlocks[Number(index)]
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return `<code>${escapedCode}</code>`;
  });

  // 7. Restore HTML tags
  processed = processed.replace(/%%HTMLTAGPLACEHOLDER(\d+)%%/g, (match, index) => {
    return htmlTags[Number(index)];
  });

  return processed;
}

// Helper to format table in HTML
export function renderTableHTML(headers, alignments, rows) {
  let html = [];
  html.push('<div class="post__table-wrapper">');
  html.push('<table>');

  if (headers && headers.length > 0) {
    html.push('<thead>');
    html.push('<tr>');
    headers.forEach((h, index) => {
      const align = alignments[index] || '';
      const style = align ? ` style="text-align: ${align};"` : '';
      html.push(`<th${style}>${parseInlineMarkdown(h)}</th>`);
    });
    html.push('</tr>');
    html.push('</thead>');
  }

  if (rows && rows.length > 0) {
    html.push('<tbody>');
    rows.forEach(row => {
      html.push('<tr>');
      const colCount = Math.max(headers.length, row.length);
      for (let index = 0; index < colCount; index++) {
        const cell = row[index] || '';
        const align = alignments[index] || '';
        const style = align ? ` style="text-align: ${align};"` : '';
        html.push(`<td${style}>${parseInlineMarkdown(cell)}</td>`);
      }
      html.push('</tr>');
    });
    html.push('</tbody>');
  }

  html.push('</table>');
  html.push('</div>');
  return html.join('\n');
}

export function parseMarkdown(md, { foldSections = false } = {}) {
  let html = md.replace(/\r\n/g, '\n');

  const lines = html.split('\n');
  // In every post each section folds, as in a notebook
  const foldAll = foldSections;
  let inList = false;
  let inCodeBlock = false;
  let codeBlockLines = [];
  let unescapedCodeBlockLines = [];
  let codeBlockLang = '';
  let cell = null; // inside a :::cell block: { output: false }
  let inTable = false;
  let tableHeaders = [];
  let tableAlignments = [];
  let tableRows = [];
  let result = [];
  let paragraphLines = [];
  // Sections marked {open} or {closed} fold like notebook cell groups
  const folds = [];
  function closeFolds(level) {
    while (folds.length && folds[folds.length - 1] >= level) {
      result.push('</details>');
      folds.pop();
    }
  }
  function flushParagraph() {
    if (paragraphLines.length > 0) {
      // "{codetext}" marks a code caption, like a notebook's Code Text style
      const text = paragraphLines.join('\n');
      const isCodeText = /\s*\{codetext\}$/.test(text);
      result.push(isCodeText ? `<p class="codetext">${text.replace(/\s*\{codetext\}$/, '')}</p>` : `<p>${text}</p>`);
      paragraphLines = [];
    }
  }

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    // A code cell: ":::cell [init] [hide=input|output]", the code, then its output, then ":::"
    const opening = !inCodeBlock && line.trim().match(/^:::cell\b(.*)$/);
    if (opening) {
      flushParagraph();
      const hide = /hide=(input|output)/.exec(opening[1]);
      cell = { output: false };
      result.push(`<div class="wl-cell${/\binit\b/.test(opening[1]) ? ' is-init' : ''}" data-hide="${hide ? hide[1] : 'none'}">`);
      continue;
    }
    if (!inCodeBlock && cell && line.trim() === ':::') {
      flushParagraph();
      if (cell.output) result.push('</div>');
      result.push('</div>');
      cell = null;
      continue;
    }

    // Check for code blocks
    if (line.trim().startsWith('```')) {
      flushParagraph();
      if (inCodeBlock && /^wolfram-(output|objects|entities)\b/.test(codeBlockLang)) {
        const [lang, file, flag] = codeBlockLang.split(/\s+/);
        if (cell && !cell.output) { // a data output is a cell's output like any picture
          result.push('<div class="wl-out">');
          cell.output = true;
        }
        result.push(renderResult(lang, file, flag, unescapedCodeBlockLines));
        inCodeBlock = false;
        codeBlockLines = [];
        unescapedCodeBlockLines = [];
      } else if (inCodeBlock) {
        let rawCode = unescapedCodeBlockLines.join('\n');
        const isWolfram = codeBlockLang === 'wl' || codeBlockLang === 'wolfram';
        const laidOut = isWolfram ? formatWolframBlock(rawCode) : rawCode;
        if (isWolfram) rawCode = laidOut;
        rawCode = rawCode.replace(/\(\*iconize:[^*]+\*\)|\(\*\/iconize\*\)|\(\*picture:[^*]+\*\)|\(\*\/picture\*\)/g, '');
        const rawCodeStr = rawCode.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        
        let innerHtml = codeBlockLines.join('\n');
        if (isWolfram) {
           innerHtml = processWolframCode(laidOut);
        }
        
        result.push(`<pre><code class="language-${codeBlockLang}" data-raw-code="${rawCodeStr}">${innerHtml}</code></pre>`);
        inCodeBlock = false;
        codeBlockLines = [];
        unescapedCodeBlockLines = [];
      } else {
        codeBlockLang = line.trim().slice(3).trim() || 'plaintext';
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      // Escape HTML tags inside code blocks
      const escaped = line
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      codeBlockLines.push(escaped);
      unescapedCodeBlockLines.push(line);
      continue;
    }

    // Check if table row
    if (inTable) {
      if (line.trim().startsWith('|') || line.includes('|')) {
        const cells = splitCells(line);
        tableRows.push(cells);
        continue;
      } else {
        result.push(renderTableHTML(tableHeaders, tableAlignments, tableRows));
        inTable = false;
        tableHeaders = [];
        tableAlignments = [];
        tableRows = [];
        // fall through to parse the current line normally
      }
    }

    // Check if table starts
    if (!inTable && line.includes('|') && i + 1 < lines.length) {
      const nextLine = lines[i + 1];
      const separatorRegex = /^\s*\|?\s*(?:\s*:?-+:?\s*\|)+\s*(?:\s*:?-+:?\s*)?\|?\s*$/;
      if (separatorRegex.test(nextLine)) {
        flushParagraph();
        inTable = true;
        tableHeaders = splitCells(line);
        tableAlignments = parseAlignments(nextLine);
        tableRows = [];
        i++; // skip the separator row
        continue;
      }
    }

    // A heading closes any folded section at its level or below
    const heading = line.trim().match(/^(?:(#{1,6})\s+|<h([1-6])\b)/i);
    if (heading) {
      const level = heading[1] ? heading[1].length : Number(heading[2]);
      flushParagraph();
      if (inList) {
        result.push(`</${inList}>`);
        inList = false;
      }
      closeFolds(level);
      const fold = line.trim().match(/^#{2,4}\s+(.*?)(?:\s*\{(open|closed)\})?$/);
      if (fold && (fold[2] || foldAll)) {
        result.push(`<details class="post__fold post__fold--${level}"${fold[2] === 'closed' ? '' : ' open'}><summary><span class="fold-handle" title="Open or close this section"></span><h${level}>${parseInlineMarkdown(fold[1])}</h${level}></summary>`);
        folds.push(level);
        continue;
      }
    }

    // Whatever follows the code inside a cell is its output
    if (cell && !cell.output && line.trim()) {
      result.push('<div class="wl-out">');
      cell.output = true;
    }

    // Process inline markdown for non-code block lines
    let processedLine = line.trim();

    // Horizontal rule / separator delimiter
    if (processedLine === '---' || processedLine === '***' || processedLine === '___') {
      flushParagraph();
      result.push('<hr class="separator" />');
      continue;
    }

    // 1. Images (must be BEFORE links and BEFORE extracting HTML tags)
    processedLine = processedLine.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, imgTarget) => {
      const parts = imgTarget.trim().split(/\s+/);
      const imgPath = parts[0];
      let widthAttr = '';
      let heightAttr = '';
      let alignment = 'center';

      if (!alt || alt.trim() === '') {
        const base = path.basename(imgPath, path.extname(imgPath));
        alt = base.replace(/[-_]/g, ' ');
      }

      for (let i = 1; i < parts.length; i++) {
        const part = parts[i].trim();
        const sizeMatch = part.match(/^=(\d*)x(\d*)$/);
        if (sizeMatch) {
          if (sizeMatch[1]) widthAttr = ` width="${sizeMatch[1]}"`;
          if (sizeMatch[2]) heightAttr = ` height="${sizeMatch[2]}"`;
        } else if (part === 'left' || part === 'right' || part === 'center') {
          alignment = part;
        }
      }

      const { srcset, sizes } = getResponsiveSrcsetAndSizes(imgPath);
      const srcsetAttr = srcset ? ' ' + srcset : '';
      const sizesAttr = sizes ? ' ' + sizes : '';
      return `<figure class="post__image post__image--${alignment}"><img src="${imgPath}" alt="${alt}"${widthAttr}${heightAttr}${srcsetAttr}${sizesAttr} loading="lazy" /></figure>`;
    });

    // Replace Markdown-style HTML comments: <!-- comment -->
    processedLine = processedLine.replace(/<!--[\s\S]*?-->/g, (match) => match);

    // 1. Math formulas (Inline $...$ and Display $$...$$)
    processedLine = processedLine.replace(/\$\$([\s\S]*?)\$\$/g, (match, formula) => {
      return `<span class="katex-display">${formula.replace(/&lt;/g, '<').replace(/&gt;/g, '>')}</span>`;
    });
    processedLine = processedLine.replace(/\$([^\$\n]+?)\$/g, (match, formula) => {
      return `<span class="katex-inline">${formula.replace(/&lt;/g, '<').replace(/&gt;/g, '>')}</span>`;
    });

    processedLine = keepCodeLiteral(processedLine);

    // 2. Temporarily extract inline code to prevent formatting inside backticks
    const codeBlocks = [];
    processedLine = processedLine.replace(/`([^`]+)`/g, (match, code) => {
      codeBlocks.push(code);
      return `%%CODEPLACEHOLDER${codeBlocks.length - 1}%%`;
    });

    // 3. Temporarily extract existing HTML tags to prevent modifying them
    const htmlTags = [];
    processedLine = processedLine.replace(/<[^>]+>/g, (match) => {
      htmlTags.push(match);
      return `%%HTMLTAGPLACEHOLDER${htmlTags.length - 1}%%`;
    });

    // 4. Escape any remaining raw < and > in text
    processedLine = processedLine.replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // 5. Links
    processedLine = keepAddressesLiteral(processedLine.replace(LINK, toLink));

    // 6. Headers
    processedLine = processedLine.replace(/(^|>)\s*### (.*$)/gim, '$1<h3>$2</h3>');
    processedLine = processedLine.replace(/(^|>)\s*## (.*$)/gim, '$1<h2>$2</h2>');
    processedLine = processedLine.replace(/(^|>)\s*# (.*$)/gim, '$1<h1>$2</h1>');

    // 7. Bold
    processedLine = processedLine.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // 8. Italic
    processedLine = processedLine.replace(/\*(.*?)\*/g, '<em>$1</em>');
    processedLine = processedLine.replace(/_(.*?)_/g, '<em>$1</em>');

    // 9. Restore inline code
    processedLine = processedLine.replace(/%%CODEPLACEHOLDER(\d+)%%/g, (match, index) => {
      const escapedCode = codeBlocks[Number(index)]
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return `<code>${escapedCode}</code>`;
    });

    // 10. Restore HTML tags
    processedLine = processedLine.replace(/%%HTMLTAGPLACEHOLDER(\d+)%%/g, (match, index) => {
      return htmlTags[Number(index)];
    });

    // Check if line is list item
    const listMatch = processedLine.match(/^[\-\*\+]\s+(.*)$/);
    const numberMatch = processedLine.match(/^(\d{1,2})\.\s+(.*)$/);
    if (listMatch || numberMatch) {
      flushParagraph();
      const tag = numberMatch ? 'ol' : 'ul';
      if (inList && inList !== tag) {
        result.push(`</${inList}>`);
        inList = false;
      }
      if (!inList) {
        // a list interrupted by a blank line or a picture carries on from its own number
        const start = numberMatch && numberMatch[1] !== '1' ? ` start="${numberMatch[1]}"` : '';
        result.push(`<${tag}${start}>`);
        inList = tag;
      }
      result.push(`<li>${numberMatch ? numberMatch[2] : listMatch[1]}</li>`);
    } else {
      if (inList) {
        result.push(`</${inList}>`);
        inList = false;
      }

      if (processedLine === '') {
        flushParagraph();
        continue;
      }

      // If it's already an HTML block tag, don't wrap it in <p>
      const isHtmlBlock = /^\s*<\/?(a|table|thead|tbody|tr|th|td|h[1-6]|ul|ol|li|div|p|figure|figcaption|iframe|pre|img|blockquote|hr|aside|section|script|style|details|summary|form|input|button|label)\b/i.test(processedLine) || processedLine.startsWith('<!--');
      if (isHtmlBlock) {
        flushParagraph();
        if (/^\s*<table\b/i.test(processedLine)) {
          result.push('<div class="post__table-wrapper">');
        }
        result.push(processedLine);
        if (/<\/table>\s*$/i.test(processedLine)) {
          result.push('</div>');
        }
      } else {
        paragraphLines.push(processedLine);
      }
    }
  }

  flushParagraph();

  if (inList) {
    result.push(`</${inList}>`);
  }
  if (inTable) {
    result.push(renderTableHTML(tableHeaders, tableAlignments, tableRows));
  }
  if (inCodeBlock) {
    const rawCodeStr = codeBlockLines.join('\n').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    result.push(`<pre><code class="language-${codeBlockLang}" data-raw-code="${rawCodeStr}">${codeBlockLines.join('\n')}</code></pre>`);
  }

  if (cell) result.push(cell.output ? '</div></div>' : '</div>'); // a cell left open
  closeFolds(1);
  return result.join('\n');
}
