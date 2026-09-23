const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const root = __dirname;
const targetFiles = [
  'src/components/sections/Hero.tsx',
  'src/components/sections/About.tsx',
  'src/components/sections/Gallery.tsx',
  'src/components/sections/Services.tsx',
  'src/components/sections/Why_choose_us.tsx',
  'src/components/contact/ContactForm.tsx',
  'src/components/auth/HeroLogin.tsx',
  'src/components/auth/HeroRegister.tsx',
  'src/components/layanan/Hero.tsx',
  'src/app/(public)/tentang/page.tsx',
  'src/data/gallery-page.ts',
  'src/data/layanan.ts',
  'src/components/article/dummy-data.ts',
  'src/data/dummy-gallery.ts',
  'src/data/admin-dashboard.ts',
  'src/data/dummy-profile.ts',
];

const allowedHosts = new Set([
  'images.unsplash.com',
  'www.papyrusphoto.com',
  'awsimages.detik.net.id',
  'cdn.shopify.com',
  'encrypted-tbn0.gstatic.com',
  'i.pravatar.cc',
]);

const imageExts = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.svg']);
const urlToLocal = new Map();
const localRoot = path.join(root, 'public', 'images');
fs.mkdirSync(localRoot, { recursive: true });

async function downloadImage(url) {
  const parsed = new URL(url);
  const host = parsed.hostname.toLowerCase();
  const rawName = path.basename(parsed.pathname).split('?')[0] || 'image';
  let ext = path.extname(rawName).toLowerCase();
  if (!imageExts.has(ext)) ext = '.jpg';

  const hash = crypto.createHash('sha1').update(url).digest('hex').slice(0, 16);
  const folderName = host.replace(/^www\./, '').replace(/\./g, '_');
  const folderPath = path.join(localRoot, folderName);
  fs.mkdirSync(folderPath, { recursive: true });

  const targetPath = path.join(folderPath, `${hash}${ext}`);
  if (!fs.existsSync(targetPath)) {
    const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status}`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(targetPath, buffer);
    console.log(`DOWNLOADED ${url} -> /images/${folderName}/${hash}${ext}`);
  }

  return `/images/${folderName}/${hash}${ext}`;
}

(async () => {
  for (const relPath of targetFiles) {
    const filePath = path.join(root, relPath);
    if (!fs.existsSync(filePath)) continue;

    const text = fs.readFileSync(filePath, 'utf8');
    const matches = text.match(/https?:\/\/[^\s"'\)>]+/g) || [];

    for (const url of matches) {
      try {
        const parsed = new URL(url);
        if (!allowedHosts.has(parsed.hostname.toLowerCase())) continue;
        if (!urlToLocal.has(url)) {
          urlToLocal.set(url, await downloadImage(url));
        }
      } catch (error) {
        // ignore malformed URLs
      }
    }
  }

  for (const relPath of targetFiles) {
    const filePath = path.join(root, relPath);
    if (!fs.existsSync(filePath)) continue;

    let text = fs.readFileSync(filePath, 'utf8');
    let changed = false;
    for (const [url, localPath] of urlToLocal.entries()) {
      if (text.includes(url)) {
        text = text.replaceAll(url, localPath);
        changed = true;
      }
    }

    if (changed) {
      fs.writeFileSync(filePath, text, 'utf8');
      console.log(`UPDATED ${relPath}`);
    }
  }

  const nextConfigPath = path.join(root, 'next.config.ts');
  if (fs.existsSync(nextConfigPath)) {
    const nextConfigContent = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dcurormjmbbdxddcvlzd.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
`;
    fs.writeFileSync(nextConfigPath, nextConfigContent, 'utf8');
    console.log('UPDATED next.config.ts');
  }

  console.log(`TOTAL_REPLACEMENTS=${urlToLocal.size}`);
})();
