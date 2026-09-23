import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const TARGET_FILES = [
  'src/components/sections/Gallery.tsx',
  'src/data/dummy-gallery.ts',
  'src/data/gallery-page.ts',
  'src/data/layanan.ts',
];

const URLS = [
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1519225495810-7517c300ea97?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1595608489108-7134371802e1?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1541643600914-78b084683702?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1525921429624-479b6c294591?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507504038482-76210374c29d?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1525921429624-479b6c294591?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1595608489108-7134371802e1?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1519225495810-7517c300ea97?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=2070&auto=format&fit=crop',
];

const root = process.cwd();
const imagesDir = path.join(root, 'public/images/images_unsplash_com');
fs.mkdirSync(imagesDir, { recursive: true });

for (const url of [...new Set(URLS)]) {
  const hash = crypto.createHash('sha1').update(url).digest('hex').slice(0, 16);
  const localPath = path.join(imagesDir, `${hash}.jpg`);

  if (!fs.existsSync(localPath)) {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) {
      throw new Error(`Failed to fetch ${url}: ${res.status}`);
    }
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(localPath, buf);
  }
}

const replacements = Object.fromEntries(
  [...new Set(URLS)].map((url) => {
    const hash = crypto.createHash('sha1').update(url).digest('hex').slice(0, 16);
    return [url, `/images/images_unsplash_com/${hash}.jpg`];
  })
);

for (const file of TARGET_FILES) {
  const fullPath = path.join(root, file);
  let text = fs.readFileSync(fullPath, 'utf8');
  let changed = false;

  for (const [from, to] of Object.entries(replacements)) {
    if (text.includes(from)) {
      text = text.replaceAll(from, to);
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(fullPath, text, 'utf8');
    console.log(`Updated ${file}`);
  }
}

console.log('Remaining Unsplash replacement complete');
