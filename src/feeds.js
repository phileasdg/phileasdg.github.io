// Writes feed.xml (Atom), feed.json (JSON Feed) and sitemap.xml from the built posts and pages.
import fs from 'fs';

const SITE = 'https://phileasdg.github.io/';
const FEED_LENGTH = 10;

const readJson = (file, fallback) => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback;
const xml = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const iso = d => new Date(d).toISOString();
const isLive = item => !item.draft && item.published !== false && item.status !== 'draft';

// Feed readers have no <base> tag and none of the site's scripts.
function forReaders(html, url) {
  const absolute = ref => ref.startsWith('#') ? url + ref : new URL(ref, SITE).href;
  return html
    .replace(/<button\b[\s\S]*?<\/button>/g, '')
    .replace(/\s(?:data-[\w-]+|onclick)="[^"]*"/g, '')
    .replace(/\s(href|src)="([^"]*)"/g, (m, name, ref) => ` ${name}="${absolute(ref)}"`)
    .replace(/\ssrcset="([^"]*)"/g, (m, set) => ` srcset="${set.split(',').map(part => {
      const [ref, ...size] = part.trim().split(/\s+/);
      return [absolute(ref), ...size].join(' ');
    }).join(', ')}"`);
}

function summaryOf(html) {
  const paragraph = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)]
    .map(m => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim())
    .find(Boolean) || '';
  return paragraph.length > 200 ? `${paragraph.slice(0, 200).replace(/\s+\S*$/, '')}…` : paragraph;
}

const unescape = s => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

export function generateFeeds() {
  const site = readJson('data/site.json', {});
  const title = site.title || 'Phileas Dazeley-Gaist';
  const posts = readJson('data/posts.json', []).filter(isLive);
  const pages = readJson('data/pages.json', []).filter(isLive);

  const items = posts.slice(0, FEED_LENGTH).map(post => {
    const url = `${SITE}posts/${post.slug}/`;
    const html = forReaders(fs.readFileSync(`content/posts/${post.slug}.html`, 'utf8'), url);
    const published = iso(post.date_published || post.date);
    return {
      id: url,
      url,
      title: post.name,
      summary: unescape(summaryOf(html)),
      content_html: html,
      ...(post.thumbnail && { image: new URL(post.thumbnail, SITE).href }),
      tags: post.tags || [],
      date_published: published,
      date_modified: post.date_modified ? iso(post.date_modified) : published
    };
  });
  const updated = items.map(i => i.date_modified).sort().pop() || iso(0);

  fs.writeFileSync('feed.json', JSON.stringify({
    version: 'https://jsonfeed.org/version/1.1',
    title,
    home_page_url: SITE,
    feed_url: `${SITE}feed.json`,
    authors: [{ name: title }],
    items
  }, null, 2) + '\n');

  const entries = items.map(i => `  <entry>
    <title>${xml(i.title)}</title>
    <link href="${i.url}"/>
    <id>${i.id}</id>
    <published>${i.date_published}</published>
    <updated>${i.date_modified}</updated>
${i.tags.map(t => `    <category term="${xml(t)}"/>\n`).join('')}    <summary>${xml(i.summary)}</summary>
    <content type="html">${xml(i.content_html)}</content>
  </entry>`);
  fs.writeFileSync('feed.xml', `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${xml(title)}</title>
  <link href="${SITE}feed.xml" rel="self"/>
  <link href="${SITE}"/>
  <id>${SITE}</id>
  <updated>${updated}</updated>
  <author><name>${xml(title)}</name></author>
${entries.join('\n')}
</feed>
`);

  const urls = [
    [SITE],
    ...posts.map(p => [`${SITE}posts/${p.slug}/`, p.date_modified || p.date]),
    ...pages.filter(p => fs.existsSync(`pages/${p.slug}/index.html`)).map(p => [`${SITE}pages/${p.slug}/`])
  ];
  fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="${SITE}sitemap.xsl"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([loc, date]) => `  <url><loc>${loc}</loc>${date ? `<lastmod>${iso(date)}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);
  console.log(`Wrote feed.xml and feed.json (${items.length} posts) and sitemap.xml (${urls.length} addresses).`);
}
