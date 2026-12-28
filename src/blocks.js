// Renders "block pages" (data/blockpages/*.json). Pure ES module: the build and
// the CMS preview both import it, so the preview matches the site.
import { parseMarkdown } from './parser.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const mediaPath = (p) => String(p || '').replace(/^\/(?=media\/)/, '');

// The rich-text editor adds backslash escapes and &#x20; which the site engine
// does not understand. Remove them outside fenced and inline code (so that
// Wolfram's \[Alpha] survives).
function cleanMarkdown(md) {
  return String(md || '')
    .split(/(^```[\s\S]*?^```|(?<!\\)`[^`\n]+`)/m)
    .map((part, i) => {
      if (i % 2) return part;
      return part
        .replace(/&#x20;/g, ' ')
        .replace(/\\([\\`*_{}\[\]()#+\-.!<>~|&])/g, '$1')
        .replace(/\\$/gm, '<br />')
        // The site engine treats "*" and "_" as italics even in bullets and link addresses.
        .replace(/^\* /gm, '- ')
        .replace(/\]\(([^)\s]+)/g, (m, url) => '](' + url.replace(/_/g, '%5F'))
        .replace(/^> ?(.*)$/gm, '<blockquote>$1</blockquote>');
    })
    .join('');
}

const md = (text) => parseMarkdown(cleanMarkdown(text));

const figure = (b, cls) => {
  if (!b.src) return '';
  const img = `<img src="${esc(mediaPath(b.src))}" alt="${esc(b.alt)}" loading="lazy" />`;
  const caption = b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : '';
  return `<figure class="${cls}">${img}${caption}</figure>`;
};

function renderBlock(b) {
  switch (b && b.type) {
    case 'text':
      return `<div class="block block-text">${md(b.body)}</div>`;
    case 'image':
      return `<div class="block block-image">${figure(b, `post__image post__image--${esc(b.size || 'center')}`)}</div>`;
    case 'gallery':
      return `<div class="block block-gallery" style="--block-cols:${Number(b.per_row) || 3}">${(b.images || []).map((i) => figure(i, 'block-gallery__item')).join('')}</div>`;
    case 'cards':
      return `<div class="block block-cards">${(b.cards || []).map((c) => {
        const inner = `${c.image ? `<img src="${esc(mediaPath(c.image))}" alt="" loading="lazy" />` : ''}<div class="block-card__body"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>`;
        return c.link ? `<a class="block-card" href="${esc(c.link)}">${inner}</a>` : `<div class="block-card">${inner}</div>`;
      }).join('')}</div>`;
    case 'columns':
      return `<div class="block block-columns">${(b.columns || []).map((col) => `<div class="block-column">${(col.blocks || []).map(renderBlock).join('')}</div>`).join('')}</div>`;
    case 'wolfram': {
      let out = '';
      if (b.code) out += md('```wl\n' + b.code + '\n```');
      if (b.cloud_url) out += `<iframe class="block-wolfram__embed" src="${esc(b.cloud_url)}${b.cloud_url.includes('?') ? '&' : '?'}_embed=iframe" height="${Number(b.height) || 500}" loading="lazy" title="Wolfram Cloud notebook"></iframe>`;
      return `<div class="block block-wolfram">${out}</div>`;
    }
    default:
      return '';
  }
}

export function renderBlockPage(page) {
  const width = ['narrow', 'normal', 'wide'].includes(page.layout) ? page.layout : 'normal';
  const header = page.hide_title ? '' : `<header class="content__header"><h1 class="content__title">${esc(page.title)}</h1></header>`;
  return `<div class="wrapper"><article class="content block-page block-page--${width}">${header}<div class="content__inner"><div class="content__entry">${(page.blocks || []).map(renderBlock).join('\n')}</div></div></article></div>`;
}
