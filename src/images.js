import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { POSTS_MARKDOWN_DIR, PAGES_MARKDOWN_DIR } from './config.js';
import { parseFrontMatter } from './frontmatter.js';

// Pixel width of a PNG, JPEG or WebP file, read from its header (0 if unknown).
function imageWidth(file) {
  try {
    const b = fs.readFileSync(file);
    if (b.toString('ascii', 1, 4) === 'PNG') return b.readUInt32BE(16);
    if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i + 9 < b.length;) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        // A rotated photo displays its height as its width, so leave EXIF images alone
        if (m === 0xe1 && b.toString('ascii', i + 4, i + 8) === 'Exif') return 0;
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return b.readUInt16BE(i + 7);
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
    if (b.toString('ascii', 8, 12) === 'WEBP') {
      const kind = b.toString('ascii', 12, 16);
      if (kind === 'VP8X') return 1 + b.readUIntLE(24, 3);
      if (kind === 'VP8 ') return b.readUInt16LE(26) & 0x3fff;
      if (kind === 'VP8L') return 1 + (b.readUInt16LE(21) & 0x3fff);
    }
  } catch (err) { /* unreadable: treat as unknown */ }
  return 0;
}

// Helper to find responsive variants of an image on disk and build srcset/sizes attributes
export function getResponsiveSrcsetAndSizes(imgPath) {
  // Strip origin if present
  let cleanPath = imgPath.replace(/^https?:\/\/phileasdg\.github\.io\//, '/');

  // Normalize relative parts
  cleanPath = cleanPath.replace(/^(\.\.\/)+/, '');
  if (cleanPath.startsWith('/')) {
    cleanPath = cleanPath.substring(1);
  }

  // Now cleanPath is like "media/posts/49/image.png"
  const fullLocalPath = path.resolve(cleanPath);
  if (!fs.existsSync(fullLocalPath)) {
    return { srcset: '', sizes: '' };
  }

  const dir = path.dirname(cleanPath);
  const ext = path.extname(cleanPath);
  const base = path.basename(cleanPath, ext);

  // Check on disk for responsive sizes
  const responsiveDir = path.join(dir, 'responsive');
  const sizesList = [
    { suffix: '-xs', width: '300w' },
    { suffix: '-sm', width: '480w' },
    { suffix: '-md', width: '768w' },
    { suffix: '-lg', width: '1200w' }
  ];

  let prefix = '';
  if (imgPath.startsWith('https://phileasdg.github.io/')) {
    prefix = 'https://phileasdg.github.io/';
  } else if (imgPath.startsWith('../../')) {
    prefix = '../../';
  } else if (imgPath.startsWith('../')) {
    prefix = '../';
  } else if (imgPath.startsWith('/')) {
    prefix = '/';
  }

  // No copy is made at or above the original's width: the original itself covers those sizes
  const originalWidth = imageWidth(fullLocalPath);
  const foundSrcset = [];
  for (const item of sizesList) {
    if (originalWidth && originalWidth <= parseInt(item.width, 10)) {
      if (foundSrcset.length) foundSrcset.push(`${prefix}${cleanPath} ${originalWidth}w`);
      break;
    }
    if (fs.existsSync(path.resolve(responsiveDir, `${base}${item.suffix}${ext}`))) {
      foundSrcset.push(`${prefix}${dir}/responsive/${base}${item.suffix}${ext} ${item.width}`);
    }
  }

  if (foundSrcset.length > 0) {
    return {
      srcset: `srcset="${foundSrcset.join(', ')}"`,
      sizes: `sizes="(max-width: 48em) 100vw, 100vw"`
    };
  }

  return { srcset: '', sizes: '' };
}

export async function ensureResponsiveImages() {
  console.log('Checking and generating missing responsive images...');
  const sizes = [
    { suffix: '-xs', width: 300 },
    { suffix: '-sm', width: 480 },
    { suffix: '-md', width: 768 },
    { suffix: '-lg', width: 1200 }
  ];

  const filesToScan = [];
  const addFiles = (dir) => {
    if (fs.existsSync(dir)) {
      fs.readdirSync(dir).forEach(file => {
        if (file.endsWith('.md')) filesToScan.push(path.join(dir, file));
      });
    }
  };
  addFiles(POSTS_MARKDOWN_DIR);
  addFiles(PAGES_MARKDOWN_DIR);

  const imagesToCheck = new Set();
  
  for (const filePath of filesToScan) {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const { data, content } = parseFrontMatter(fileContent);
    
    if (data.thumbnail) imagesToCheck.add(data.thumbnail);
    
    const imgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    let match;
    while ((match = imgRegex.exec(content)) !== null) {
      const parts = match[2].trim().split(/\s+/);
      imagesToCheck.add(parts[0]);
    }
    
    const htmlImgRegex = /<img[^>]+src="([^">]+)"/gi;
    while ((match = htmlImgRegex.exec(content)) !== null) {
      imagesToCheck.add(match[1]);
    }
  }

  for (let imgPath of imagesToCheck) {
    let cleanPath = imgPath.replace(/^https?:\/\/phileasdg\.github\.io\//, '/');
    cleanPath = cleanPath.replace(/^(\.\.\/)+/, '');
    if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);
    
    const fullLocalPath = path.resolve(cleanPath);
    if (!fs.existsSync(fullLocalPath)) continue;

    const dir = path.dirname(cleanPath);
    const ext = path.extname(cleanPath);
    if (!ext || ext.toLowerCase() === '.svg' || ext.toLowerCase() === '.gif') continue;
    
    const base = path.basename(cleanPath, ext);
    const responsiveDir = path.join(dir, 'responsive');
    
    let generatedAny = false;
    const originalWidth = imageWidth(fullLocalPath);
    for (const size of sizes) {
      if (originalWidth && originalWidth <= size.width) break;
      const outPath = path.join(responsiveDir, `${base}${size.suffix}${ext}`);
      if (!fs.existsSync(outPath)) {
        if (!generatedAny) {
          if (!fs.existsSync(responsiveDir)) {
            fs.mkdirSync(responsiveDir, { recursive: true });
          }
          generatedAny = true;
        }
        console.log(`  Generating responsive image: ${outPath}`);
        try {
          await sharp(fullLocalPath).resize({ width: size.width, withoutEnlargement: true }).toFile(outPath);
        } catch (err) {
          console.error(`  Failed to process ${outPath}:`, err.message);
        }
      }
    }
  }
}

// Card dimensions for thumbnails that are new or have changed since the last build.
export const thumbnailSizes = new Map();
export async function measureThumbnails() {
  if (!fs.existsSync(POSTS_MARKDOWN_DIR)) return;
  const known = fs.existsSync('./data/posts.json') ? JSON.parse(fs.readFileSync('./data/posts.json', 'utf8')) : [];
  for (const file of fs.readdirSync(POSTS_MARKDOWN_DIR).filter((f) => f.endsWith('.md'))) {
    const slug = file.slice(0, -3);
    const { data } = parseFrontMatter(fs.readFileSync(path.join(POSTS_MARKDOWN_DIR, file), 'utf8'));
    const old = known.find((p) => p.slug === slug);
    if (!data.thumbnail || (old && old.thumbnail === data.thumbnail && old.thumbWidth)) continue;
    try {
      const { width, height } = await sharp(path.resolve(data.thumbnail)).metadata();
      thumbnailSizes.set(slug, { thumbWidth: width, thumbHeight: height });
    } catch (err) { /* missing or unreadable image: leave sizes out */ }
  }
}
