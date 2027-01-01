import { renderWolframPage } from './wolfram-page.js';
import { renderLinksPage } from './links-page.js';
import fs from 'fs';
import path from 'path';
import { 
  POSTS_MARKDOWN_DIR, POSTS_OUTPUT_HTML_DIR, POSTS_JSON_PATH, 
  PAGES_MARKDOWN_DIR, PAGES_OUTPUT_HTML_DIR, PAGES_JSON_PATH, 
  CUSTOM_PAGES_DIR, indexHtmlTemplate, isProduction 
} from './config.js';
import { parseFrontMatter } from './frontmatter.js';
import { parseMarkdown } from './parser.js';
import { renderResumeHTML } from './renderers.js';
import { renderBlockPage } from './blocks.js';
import { thumbnailSizes } from './images.js';

export function compilePosts() {
  console.log('Compiling posts...');
  const mdFiles = fs.readdirSync(POSTS_MARKDOWN_DIR).filter(file => {
    if (isProduction && file === 'example-markdown-post.md') {
      return false;
    }
    return file.endsWith('.md');
  });

  let posts = [];
  if (fs.existsSync(POSTS_JSON_PATH)) {
    try {
      posts = JSON.parse(fs.readFileSync(POSTS_JSON_PATH, 'utf8'));
    } catch (err) {
      console.error('Error reading posts.json:', err);
    }
  }

  mdFiles.forEach(file => {
    const filePath = path.join(POSTS_MARKDOWN_DIR, file);
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const { data, content } = parseFrontMatter(fileContent);
    const slug = path.basename(file, '.md');

    // Front matter is the source of truth; posts.json only remembers id and image size.
    const existingIndex = posts.findIndex(p => p.slug === slug);
    const previous = existingIndex > -1 ? posts[existingIndex] : {};
    const sameImage = previous.thumbnail === data.thumbnail;
    const mergedData = {
      ...(previous.id !== undefined && { id: previous.id }),
      ...(sameImage && previous.thumbWidth !== undefined && { thumbWidth: previous.thumbWidth, thumbHeight: previous.thumbHeight }),
      ...thumbnailSizes.get(slug),
      ...data
    };

    const finalHtml = parseMarkdown(content, { foldSections: true });
    fs.writeFileSync(path.join(POSTS_OUTPUT_HTML_DIR, `${slug}.html`), finalHtml, 'utf8');

    if (indexHtmlTemplate) {
      let postShell = indexHtmlTemplate;
      const title = mergedData.title || mergedData.name || slug;
      postShell = postShell.replace(/<title>.*?<\/title>/, `<title>${title} - Phileas Dazeley-Gaist</title>`);
      postShell = postShell.replace(/<meta content="[^"]*" property="og:title"\/>/, `<meta content="${title}" property="og:title"/>`);
      postShell = postShell.replace(/<meta content="[^"]*" name="twitter:title"\/>/, `<meta content="${title}" name="twitter:title"/>`);
      
      if (mergedData.excerpt) {
        const desc = mergedData.excerpt.replace(/"/g, '&quot;');
        postShell = postShell.replace(/<meta name="description" content="[^"]*"\/>/, `<meta name="description" content="${desc}"/>`);
        postShell = postShell.replace(/<meta content="[^"]*" property="og:description"\/>/, `<meta content="${desc}" property="og:description"/>`);
        postShell = postShell.replace(/<meta content="[^"]*" name="twitter:description"\/>/, `<meta content="${desc}" name="twitter:description"/>`);
      }
      
      postShell = postShell.replace(/<meta content="[^"]*" property="og:url"\/>/, `<meta content="https://phileasdg.github.io/posts/${slug}/" property="og:url"/>`);
      
      if (mergedData.thumbnail) {
        const imgUrl = `https://phileasdg.github.io/${mergedData.thumbnail.replace(/^\//, '')}`;
        postShell = postShell.replace(/<\/head>/, `<meta property="og:image" content="${imgUrl}"/><meta name="twitter:image" content="${imgUrl}"/></head>`);
      }

      // the post styles are linked up front, so they are there when the post appears
      postShell = postShell.replace(/<\/head>/, '<link href="assets/css/post.css" rel="stylesheet"/></head>');

      // Add base path script for nested routes so asset paths resolve correctly
      postShell = postShell.replace(/<head>/, `<head><script>window._PRE_RENDERED = true;</script>`);
      
      const postDir = `./posts/${slug}`;
      if (!fs.existsSync(postDir)) {
        fs.mkdirSync(postDir, { recursive: true });
      }
      fs.writeFileSync(path.join(postDir, 'index.html'), postShell, 'utf8');
    }


    const metadata = {
      id: mergedData.id || slug,
      name: mergedData.title || mergedData.name || slug,
      slug: slug,
      date: mergedData.date || new Date().toISOString().substring(0, 16),
      tags: mergedData.tags || [],
      thumbnail: mergedData.thumbnail || "",
      ...(mergedData.thumbWidth !== undefined && { thumbWidth: Number(mergedData.thumbWidth) }),
      ...(mergedData.thumbHeight !== undefined && { thumbHeight: Number(mergedData.thumbHeight) }),
      ...(mergedData.date_modified !== undefined && { date_modified: mergedData.date_modified }),
      ...(mergedData.notebook && { notebook: mergedData.notebook }),
      // An "updated on" date needs a first date to compare with; use the post's own.
      ...((mergedData.date_published || mergedData.date_modified) && { date_published: mergedData.date_published || mergedData.date }),
      ...(mergedData.hideFromHome !== undefined && { hideFromHome: mergedData.hideFromHome }),
      ...((mergedData.draft || mergedData.published === false) && { draft: true })
    };

    if (existingIndex > -1) {
      posts[existingIndex] = metadata;
    } else {
      posts.push(metadata);
    }
    console.log(`  Compiled post: ${file} -> ${slug}.html`);
  });

  const processedSlugs = new Set(mdFiles.map(file => path.basename(file, '.md')));
  // Delete the output of posts that no longer have a source file.
  posts.filter(p => !processedSlugs.has(p.slug) && p.slug).forEach(p => removeOutput('posts', POSTS_OUTPUT_HTML_DIR, p.slug));
  posts = posts.filter(p => processedSlugs.has(p.slug));

  const { includeDrafts } = getBuildSettings();
  if (!includeDrafts) {
    posts.filter(p => p.draft).forEach(p => removeOutput('posts', POSTS_OUTPUT_HTML_DIR, p.slug));
    posts = posts.filter(p => !p.draft && p.published !== false && p.status !== 'draft');
  }

  if (isProduction || !includeDrafts) {
    const exampleHtmlPath = path.join(POSTS_OUTPUT_HTML_DIR, 'example-markdown-post.html');
    if (fs.existsSync(exampleHtmlPath)) {
      fs.unlinkSync(exampleHtmlPath);
      console.log('  Removed example-markdown-post.html from production build.');
    }
  }

  posts.sort((a, b) => new Date(b.date) - new Date(a.date));
  fs.writeFileSync(POSTS_JSON_PATH, JSON.stringify(posts, null, 2), 'utf8');
  console.log(`Successfully compiled posts and updated: ${POSTS_JSON_PATH}`);
}

function removeOutput(kind, htmlDir, slug) {
  if (!slug || slug.includes('/') || slug.startsWith('.')) return;
  fs.rmSync(path.join(htmlDir, `${slug}.html`), { force: true });
  fs.rmSync(`./${kind}/${slug}`, { recursive: true, force: true });
}

export function getBuildSettings() {
  const SETTINGS_PATH = './data/settings.json';
  let settings = { releaseMode: false };
  if (fs.existsSync(SETTINGS_PATH)) {
    try {
      settings = JSON.parse(fs.readFileSync(SETTINGS_PATH, 'utf8'));
    } catch (e) {}
  }

  const isRelease = Boolean(settings.releaseMode);
  return { releaseMode: isRelease, includeDrafts: !isRelease };
}

export function compilePages() {
  const { mode, includeDrafts } = getBuildSettings();

  console.log(`Compiling pages (${includeDrafts ? 'Dev Mode - including drafts' : 'Release Mode - excluding drafts'})...`);
  const mdFiles = fs.readdirSync(PAGES_MARKDOWN_DIR).filter(file => file.endsWith('.md'));
  const customFiles = fs.existsSync(CUSTOM_PAGES_DIR)
    ? fs.readdirSync(CUSTOM_PAGES_DIR).filter(file => file.endsWith('.html') && !file.startsWith('_'))
    : [];

  let existingPages = [];
  if (fs.existsSync(PAGES_JSON_PATH)) {
    try {
      existingPages = JSON.parse(fs.readFileSync(PAGES_JSON_PATH, 'utf8'));
    } catch (err) {
      console.error('Error reading pages.json:', err);
    }
  }

  const updatedPages = [];

  // 1. Process Markdown pages
  mdFiles.forEach(file => {
    const filePath = path.join(PAGES_MARKDOWN_DIR, file);
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const { data, content } = parseFrontMatter(fileContent);
    const slug = path.basename(file, '.md');

    const existingMeta = existingPages.find(p => p.slug === slug) || {};
    const mergedData = { ...existingMeta, ...data };

    const bodyHtml = parseMarkdown(content);
    const finalHtml = slug === 'wolfram-contributions-and-publications' ? renderWolframPage(content, mergedData.title || slug, slug) : `<div class="wrapper"><article class="content"><header class="content__header"><h1 class="content__title">${mergedData.title || slug}</h1></header><div class="content__inner"><div class="content__entry">${bodyHtml}</div><footer><div class="content__tags-share"><aside class="content__share"></aside></div></footer></div></article></div>`;

    fs.writeFileSync(path.join(PAGES_OUTPUT_HTML_DIR, `${slug}.html`), finalHtml, 'utf8');

    const metadata = {
      slug: slug,
      title: mergedData.title || slug,
      body_class: mergedData.body_class || 'post-template',
      main_class: mergedData.main_class || 'post',
      ...(mergedData.draft && { draft: true })
    };

    updatedPages.push(metadata);
    console.log(`  Compiled page: ${file} -> ${slug}.html`);
  });

  // 1b. Process JSON resumes
  const resumeJsonFiles = [
    { json: './data/resume-en.json', slug: 'resume-english', title: 'Resume' },
    { json: './data/resume-fr.json', slug: 'cv-francais', title: 'CV' }
  ];

  resumeJsonFiles.forEach(item => {
    if (fs.existsSync(item.json)) {
      try {
        const fileContent = fs.readFileSync(item.json, 'utf8');
        const resumeData = JSON.parse(fileContent);
        
        const bodyHtml = renderResumeHTML(resumeData);
        const finalHtml = `<div class="wrapper"><article class="content"><div class="content__inner"><div class="content__entry">${bodyHtml}</div><footer><div class="content__tags-share"><aside class="content__share"></aside></div></footer></div></article></div>`;
        
        fs.writeFileSync(path.join(PAGES_OUTPUT_HTML_DIR, `${item.slug}.html`), finalHtml, 'utf8');
        
        const metadata = {
          slug: item.slug,
          title: resumeData.title || item.title,
          body_class: 'resume-body',
          main_class: 'resume-main'
        };
        
        updatedPages.push(metadata);
        console.log(`  Compiled JSON page: ${item.json} -> ${item.slug}.html`);
      } catch (err) {
        console.error(`Error compiling JSON page ${item.json}:`, err);
      }
    }
  });

  // 2. Process Custom HTML pages
  customFiles.forEach(file => {
    const slug = path.basename(file, '.html');
    const srcPath = path.join(CUSTOM_PAGES_DIR, file);
    const destPath = path.join(PAGES_OUTPUT_HTML_DIR, file);

    const fileContent = fs.readFileSync(srcPath, 'utf8');

    const existingMeta = existingPages.find(p => p.slug === slug) || {};
    let isDraft = Boolean(existingMeta.draft);
    let pageTitle = existingMeta.title || (slug.charAt(0).toUpperCase() + slug.slice(1));
    let bodyClass = existingMeta.body_class || 'post-template';
    let mainClass = existingMeta.main_class || 'post';

    const commentMatch = fileContent.match(/^<!--\s*([\s\S]*?)\s*-->/);
    if (commentMatch) {
      const metaLines = commentMatch[1].split('\n');
      metaLines.forEach(line => {
        const [key, ...valParts] = line.split(':');
        if (key && valParts.length > 0) {
          const val = valParts.join(':').trim();
          const k = key.trim().toLowerCase();
          if (k === 'draft') isDraft = (val === 'true' || val === '1');
          if (k === 'title') pageTitle = val;
          if (k === 'body_class') bodyClass = val;
          if (k === 'main_class') mainClass = val;
        }
      });
    }

    let cleanContent = fileContent.replace(/^<!--\s*[\s\S]*?\s*-->\s*/, '');

    // Pre-render playground cards if compiling playgrounds page
    if (slug === 'playgrounds') {
      try {
        const playgroundsPath = './data/playgrounds.json';
        if (fs.existsSync(playgroundsPath)) {
          const playgrounds = JSON.parse(fs.readFileSync(playgroundsPath, 'utf8'));

          const categoryOrder = ['Events and community initiatives', 'Tools', 'Just for fun'];
          const groups = {};
          playgrounds.forEach(item => {
            const cat = item.category || 'Just for fun';
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(item);
          });

          // Sort items in each category newest first
          Object.keys(groups).forEach(cat => {
            groups[cat].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
          });

          // Fixed category sequence: Initiatives first, then Tools, then Just for fun
          const sortedCategories = categoryOrder.filter(cat => groups[cat] && groups[cat].length > 0);
          Object.keys(groups).forEach(cat => {
            if (!sortedCategories.includes(cat)) sortedCategories.push(cat);
          });

          const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

          const navLinksHtml = sortedCategories.map(cat => {
            const sectionId = slugify(cat);
            return `<a href="#${sectionId}" class="c-tag-pill playgrounds-nav__link"><span class="c-tag-pill__name">${cat}</span> <span class="c-tag-pill__count playgrounds-nav__count">${groups[cat].length}</span></a>`;
          }).join('\n        ');

          const navHtml = `
    <nav class="playgrounds-nav" aria-label="Playground categories">
        ${navLinksHtml}
    </nav>`;

          const sectionsHtml = sortedCategories.map(cat => {
            const items = groups[cat];
            const sectionId = slugify(cat);
            const cardsHtml = items.map(item => `
        <article class="c-card">
            <a class="c-card__image" href="${item.url}" rel="noopener noreferrer" target="_blank">
                <img alt="${item.title} Project Thumbnail"
                    onerror="this.onerror=null;this.src='https://placehold.co/600x380/1a1a1a/ffffff?text=Image+Not+Found';"
                    src="${item.thumbnail}" />
            </a>
            <div class="c-card__wrapper">
                <header class="c-card__header">
                    <h2 class="c-card__title"><a class="invert" href="${item.url}" rel="noopener noreferrer" target="_blank">${item.title}</a></h2>
                </header>
                <p class="c-card__description">${item.description || ''}</p>
            </div>
        </article>`).join('');

            return `
    <section class="playgrounds-section" id="${sectionId}">
        <header class="playgrounds-section__header">
            <h2 class="playgrounds-section__title">${cat}</h2>
        </header>
        <div class="playgrounds-grid">
            ${cardsHtml}
        </div>
    </section>`;
          }).join('\n');

          const fullPlaygroundsHtml = `${navHtml}\n    <div id="playgrounds-container">${sectionsHtml}\n    </div>`;

          cleanContent = cleanContent.replace(
            /(<nav class="playgrounds-nav"[\s\S]*?<\/nav>\s*)?(<div class="playgrounds-grid" id="playgrounds-container">[\s\S]*?<\/div>|<div id="playgrounds-container">[\s\S]*?<\/div>)/,
            fullPlaygroundsHtml
          );
        }
      } catch (err) {
        console.error('Error pre-rendering playgrounds:', err);
      }
    }

    fs.writeFileSync(destPath, cleanContent, 'utf8');
    console.log(`  Compiled custom page: ${file} -> ${destPath}`);

    const metadata = {
      slug: slug,
      title: pageTitle,
      body_class: bodyClass,
      main_class: mainClass,
      ...(isDraft && { draft: true })
    };

    updatedPages.push(metadata);
  });

  // 3. Block pages made in the CMS
  const BLOCKS_DIR = './data/blockpages';
  const blockFiles = fs.existsSync(BLOCKS_DIR) ? fs.readdirSync(BLOCKS_DIR).filter(f => f.endsWith('.json')) : [];
  blockFiles.forEach(file => {
    const slug = path.basename(file, '.json');
    if (updatedPages.some(p => p.slug === slug)) {
      console.warn(`  Skipped block page "${slug}": another page already uses that address.`);
      return;
    }
    const page = JSON.parse(fs.readFileSync(path.join(BLOCKS_DIR, file), 'utf8'));
    fs.writeFileSync(path.join(PAGES_OUTPUT_HTML_DIR, `${slug}.html`), renderBlockPage(page), 'utf8');
    updatedPages.push({ slug, title: page.title || slug, body_class: 'post-template', main_class: 'post', ...(page.draft && { draft: true }) });
    console.log(`  Compiled block page: ${file} -> ${slug}.html`);
  });
  // 4. The "All links" page
  const linksHtml = updatedPages.some(p => p.slug === 'links') ? null : renderLinksPage();
  if (linksHtml) {
    const { title = 'All links' } = JSON.parse(fs.readFileSync('./data/links-page.json', 'utf8'));
    fs.writeFileSync(path.join(PAGES_OUTPUT_HTML_DIR, 'links.html'), linksHtml, 'utf8');
    updatedPages.push({ slug: 'links', title, body_class: 'post-template', main_class: 'post' });
    console.log('  Compiled links page -> links.html');
  }
  existingPages
    .filter(p => !updatedPages.some(u => u.slug === p.slug))
    .forEach(p => removeOutput('pages', PAGES_OUTPUT_HTML_DIR, p.slug));

  // Sort pages
  const orderMap = {
    'guest-lectures-and-public-speaking-events': 1,
    'publications': 2,
    'art': 3,
    'playgrounds': 4,
    'a-few-words-about-me': 5,
    'about': 5,
    'resume-cv': 6,
    'resume-english': 7,
    'cv-francais': 8,
    'inquiries': 9
  };

  updatedPages.sort((a, b) => {
    const orderA = orderMap[a.slug] || 99;
    const orderB = orderMap[b.slug] || 99;
    return orderA - orderB;
  });

  // Filter pages for publication
  const pagesToPublish = includeDrafts
    ? updatedPages
    : updatedPages.filter(p => !p.draft);

  // In release mode, clean up draft HTML directories and files from disk
  if (!includeDrafts) {
    updatedPages.filter(p => p.draft).forEach(p => {
      const draftDir = `./pages/${p.slug}`;
      const draftCustomFile = path.join(PAGES_OUTPUT_HTML_DIR, `${p.slug}.html`);
      if (fs.existsSync(draftDir)) {
        fs.rmSync(draftDir, { recursive: true, force: true });
        console.log(`  [Release Mode] Excluded draft page directory from release build: ${draftDir}`);
      }
      if (fs.existsSync(draftCustomFile)) {
        fs.unlinkSync(draftCustomFile);
        console.log(`  [Release Mode] Excluded draft custom page file from release build: ${draftCustomFile}`);
      }
    });
  }

  if (indexHtmlTemplate) {
    pagesToPublish.forEach(p => {
      const pageDir = `./pages/${p.slug}`;
      if (!fs.existsSync(pageDir)) {
        fs.mkdirSync(pageDir, { recursive: true });
      }
      let pageShell = indexHtmlTemplate;
      pageShell = pageShell.replace(/<title>.*?<\/title>/, `<title>${p.title} - Phileas Dazeley-Gaist</title>`);
      pageShell = pageShell.replace(/<meta content="[^"]*" property="og:title"\/>/, `<meta content="${p.title}" property="og:title"/>`);
      pageShell = pageShell.replace(/<meta content="[^"]*" name="twitter:title"\/>/, `<meta content="${p.title}" name="twitter:title"/>`);
      pageShell = pageShell.replace(/<meta content="[^"]*" property="og:url"\/>/, `<meta content="https://phileasdg.github.io/pages/${p.slug}/" property="og:url"/>`);

      // Determine page-specific stylesheets
      const extraCss = [];
      if (p.slug === 'publications') {
        extraCss.push('<link href="assets/css/publications.css" rel="stylesheet"/>');
      }
      if (p.slug === 'playgrounds') {
        extraCss.push('<link href="assets/css/playgrounds.css" rel="stylesheet"/>');
        extraCss.push('<link href="assets/css/masonry.css" rel="stylesheet"/>');
      }
      if (p.slug === 'art') {
        extraCss.push('<link href="assets/css/art.css" rel="stylesheet"/>');
      }
      if (p.slug === 'guest-lectures-and-public-speaking-events') {
        extraCss.push('<link href="assets/css/speaking.css" rel="stylesheet"/>');
      }
      if (p.slug === 'links') {
        extraCss.push('<link href="assets/css/links-page.css" rel="stylesheet"/>');
      }
      if (p.body_class === 'post-template' || (p.main_class && p.main_class.includes('post'))) {
        extraCss.push('<link href="assets/css/post.css" rel="stylesheet"/>');
      }

      if (extraCss.length > 0) {
        pageShell = pageShell.replace(/<\/head>/, `${extraCss.join('')}</head>`);
      }

      const compiledFile = path.join(PAGES_OUTPUT_HTML_DIR, `${p.slug}.html`);
      let pageBodyHtml = '';
      if (fs.existsSync(compiledFile)) {
        pageBodyHtml = fs.readFileSync(compiledFile, 'utf8');
      }

      pageShell = pageShell.replace(/<body class="[^"]*">/, `<body class="${p.body_class || 'post-template'}">`);

      if (pageBodyHtml) {
        pageShell = pageShell.replace(
          /<main>[\s\S]*?<\/main>/,
          `<main class="${p.main_class || 'post'}" data-rendered-route="pages/${p.slug}">${pageBodyHtml}</main>`
        );
      }

      pageShell = pageShell.replace(/<head>/, `<head><script>window._PRE_RENDERED = true;</script>`);
      fs.writeFileSync(path.join(pageDir, 'index.html'), pageShell, 'utf8');
    });
  }

  fs.writeFileSync(PAGES_JSON_PATH, JSON.stringify(pagesToPublish, null, 2), 'utf8');
  console.log(`Successfully compiled pages and updated: ${PAGES_JSON_PATH}`);

  compileMenu(updatedPages);
  updateReadmeDocs();
}

export function compileMenu(allPages = []) {
  const MENU_JSON_PATH = './data/menu.json';
  if (!fs.existsSync(MENU_JSON_PATH)) return;

  const { includeDrafts } = getBuildSettings();
  console.log(`Compiling menu (${includeDrafts ? 'Dev Mode - including draft items' : 'Release Mode - excluding draft items'})...`);

  try {
    let menu = JSON.parse(fs.readFileSync(MENU_JSON_PATH, 'utf8'));

    // Collect draft URLs from pages and posts
    const draftUrls = new Set();

    allPages.filter(p => p.draft).forEach(p => {
      draftUrls.add(`/pages/${p.slug}/`);
      draftUrls.add(`/pages/${p.slug}`);
    });

    if (fs.existsSync(POSTS_JSON_PATH)) {
      try {
        const posts = JSON.parse(fs.readFileSync(POSTS_JSON_PATH, 'utf8'));
        posts.filter(p => p.draft || p.published === false || p.status === 'draft').forEach(p => {
          draftUrls.add(`/posts/${p.slug}/`);
          draftUrls.add(`/posts/${p.slug}`);
        });
      } catch (e) {}
    }

    if (includeDrafts) {
      // In Dev Mode: Ensure all pages from allPages exist in menu if not present
      allPages.forEach(p => {
        const pageUrl = `/pages/${p.slug}/`;
        const exists = menu.some(item => item.url === pageUrl || item.url === `/pages/${p.slug}`);
        const hiddenPages = ['resume-english', 'cv-francais', 'wolfram-contributions-and-publications'];
        if (!exists && !hiddenPages.includes(p.slug)) {
          const title = p.slug === 'art' ? 'Art' : (p.title || p.slug);
          const pubIndex = menu.findIndex(item => item.title === 'Publications');
          if (pubIndex !== -1) {
            menu.splice(pubIndex + 1, 0, { title: title, url: pageUrl });
          } else {
            menu.push({ title: title, url: pageUrl });
          }
        }
      });
    } else {
      // In Release Mode: Exclude draft items
      menu = menu.filter(item => {
        if (item.draft) return false;
        if (item.url && draftUrls.has(item.url)) {
          console.log(`  [Release Mode] Automatically excluded draft item from navbar: ${item.title} (${item.url})`);
          return false;
        }
        return true;
      });
    }

    fs.writeFileSync(MENU_JSON_PATH, JSON.stringify(menu, null, 2), 'utf8');
  } catch (err) {
    console.error('Error compiling menu:', err);
  }
}

export function updateReadmeDocs() {
  const README_PATH = './README.md';
  const SCRIPTS_JSON_PATH = './data/scripts.json';
  const PACKAGE_JSON_PATH = './package.json';
  if (!fs.existsSync(README_PATH)) return;

  // Auto-discover any new scripts added to package.json
  if (fs.existsSync(PACKAGE_JSON_PATH)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
      const pkgScripts = pkg.scripts || {};
      let scriptsData = [];
      if (fs.existsSync(SCRIPTS_JSON_PATH)) {
        scriptsData = JSON.parse(fs.readFileSync(SCRIPTS_JSON_PATH, 'utf8'));
      }

      let scriptsUpdated = false;
      Object.keys(pkgScripts).forEach(name => {
        if (!scriptsData.find(s => s.name === name)) {
          scriptsData.push({
            name: name,
            command: `npm run ${name}`,
            description: `Executes \`${pkgScripts[name]}\`.`
          });
          scriptsUpdated = true;
        }
      });

      if (scriptsUpdated) {
        fs.writeFileSync(SCRIPTS_JSON_PATH, JSON.stringify(scriptsData, null, 2), 'utf8');
      }
    } catch (e) {}
  }

  let readme = fs.readFileSync(README_PATH, 'utf8');
  let originalReadme = readme;

  if (fs.existsSync(SCRIPTS_JSON_PATH)) {
    try {
      const scripts = JSON.parse(fs.readFileSync(SCRIPTS_JSON_PATH, 'utf8'));
      let tableMd = '| Command | Description |\n| :--- | :--- |\n';
      scripts.forEach(s => {
        tableMd += `| \`${s.command}\` | ${s.description} |\n`;
      });

      const scriptRegex = /<!-- SCRIPTS_TABLE_START -->[\s\S]*?<!-- SCRIPTS_TABLE_END -->/;
      if (scriptRegex.test(readme)) {
        readme = readme.replace(scriptRegex, `<!-- SCRIPTS_TABLE_START -->\n${tableMd}<!-- SCRIPTS_TABLE_END -->`);
      }
    } catch (e) {}
  }

  if (readme !== originalReadme) {
    fs.writeFileSync(README_PATH, readme, 'utf8');
    console.log('Successfully updated README.md documentation table.');
  }
}

export function generateTagsList() {
  console.log('Generating tags list...');
  let posts = [];
  let playgrounds = [];

  if (fs.existsSync(POSTS_JSON_PATH)) {
    try {
      posts = JSON.parse(fs.readFileSync(POSTS_JSON_PATH, 'utf8'));
    } catch (err) {
      console.error('Error reading posts.json for tags generator:', err);
    }
  }
  if (fs.existsSync('./data/playgrounds.json')) {
    try {
      playgrounds = JSON.parse(fs.readFileSync('./data/playgrounds.json', 'utf8'));
    } catch (err) {
      console.error('Error reading playgrounds.json for tags generator:', err);
    }
  }

  const tagsMap = {};
  const processItem = (item, type) => {
    if (item.tags) {
      item.tags.forEach(tag => {
        if (!tag || tag.trim() === '') return;
        const normalizedTag = tag.trim();
        if (!tagsMap[normalizedTag]) {
          tagsMap[normalizedTag] = { name: normalizedTag, count: 0, posts: 0, playgrounds: 0 };
        }
        tagsMap[normalizedTag].count++;
        if (type === 'post') tagsMap[normalizedTag].posts++;
        if (type === 'playground') tagsMap[normalizedTag].playgrounds++;
      });
    }
  };

  posts.forEach(p => processItem(p, 'post'));
  playgrounds.forEach(p => processItem(p, 'playground'));

  const sortedTags = Object.values(tagsMap).sort((a, b) => a.name.localeCompare(b.name));

  let mdContent = `# Website Tags List\n\n`;
  mdContent += `This file is automatically generated by the build script (\`scripts/build-posts.js\`). Do not edit it manually.\n\n`;
  mdContent += `| Tag | Total Count | Posts | Playgrounds |\n`;
  mdContent += `| --- | --- | --- | --- |\n`;
  sortedTags.forEach(t => {
    mdContent += `| ${t.name} | ${t.count} | ${t.posts} | ${t.playgrounds} |\n`;
  });

  fs.writeFileSync('./TAGS.md', mdContent, 'utf8');
  console.log('Successfully generated TAGS.md');

  if (indexHtmlTemplate) {
    const tagsDir = './tags';
    if (!fs.existsSync(tagsDir)) fs.mkdirSync(tagsDir, { recursive: true });
    let tagsShell = indexHtmlTemplate
      .replace(/<title>.*?<\/title>/, `<title>Tags Index - Phileas Dazeley-Gaist</title>`)
      .replace(/<meta content="[^"]*" property="og:title"\/>/, `<meta content="Tags Index" property="og:title"/>`)
      .replace(/<meta content="[^"]*" property="og:url"\/>/, `<meta content="https://phileasdg.github.io/tags/" property="og:url"/>`);
    fs.writeFileSync(path.join(tagsDir, 'index.html'), tagsShell, 'utf8');

    const graphDir = './tags/graph';
    if (!fs.existsSync(graphDir)) fs.mkdirSync(graphDir, { recursive: true });
    let graphShell = indexHtmlTemplate
      .replace(/<title>.*?<\/title>/, `<title>Tag Network - Phileas Dazeley-Gaist</title>`)
      .replace(/<meta content="[^"]*" property="og:title"\/>/, `<meta content="Tag Network" property="og:title"/>`)
      .replace(/<meta content="[^"]*" property="og:url"\/>/, `<meta content="https://phileasdg.github.io/tags/graph/" property="og:url"/>`);
    fs.writeFileSync(path.join(graphDir, 'index.html'), graphShell, 'utf8');
  }
}
