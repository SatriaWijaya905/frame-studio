from pathlib import Path
import hashlib
import os
import re
from urllib.parse import urlparse
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
TARGET_FILES = [
    ROOT / 'src/components/sections/Hero.tsx',
    ROOT / 'src/components/sections/About.tsx',
    ROOT / 'src/components/sections/Gallery.tsx',
    ROOT / 'src/components/sections/Services.tsx',
    ROOT / 'src/components/sections/Why_choose_us.tsx',
    ROOT / 'src/components/contact/ContactForm.tsx',
    ROOT / 'src/components/auth/HeroLogin.tsx',
    ROOT / 'src/components/auth/HeroRegister.tsx',
    ROOT / 'src/components/layanan/Hero.tsx',
    ROOT / 'src/app/(public)/tentang/page.tsx',
    ROOT / 'src/data/gallery-page.ts',
    ROOT / 'src/data/layanan.ts',
    ROOT / 'src/components/article/dummy-data.ts',
    ROOT / 'src/data/dummy-gallery.ts',
    ROOT / 'src/data/admin-dashboard.ts',
    ROOT / 'src/data/dummy-profile.ts',
]

IMAGE_HOSTS = {
    'images.unsplash.com',
    'www.papyrusphoto.com',
    'awsimages.detik.net.id',
    'cdn.shopify.com',
    'encrypted-tbn0.gstatic.com',
    'i.pravatar.cc',
}
IMAGE_EXTS = {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.svg'}

class DistinctDict(dict):
    def __setitem__(self, key, value):
        if key not in self:
            super().__setitem__(key, value)

url_to_local = DistinctDict()
local_root = ROOT / 'public/images'
local_root.mkdir(exist_ok=True, parents=True)

for file_path in TARGET_FILES:
    if not file_path.exists():
        continue
    text = file_path.read_text(encoding='utf-8')
    urls = re.findall(r'https?://[^\s"\')>]+', text)
    for url in urls:
        parsed = urlparse(url)
        host = parsed.netloc.lower()
        if host not in IMAGE_HOSTS:
            continue
        if url in url_to_local:
            continue
        basename = os.path.basename(parsed.path).split('?')[0]
        if not basename or '.' not in basename:
            ext = '.jpg'
        else:
            ext = os.path.splitext(basename)[1].lower()
            if ext not in IMAGE_EXTS:
                ext = '.jpg'
        digest = hashlib.sha1(url.encode('utf-8')).hexdigest()[:16]
        folder = host.replace('www.', '').replace('.', '_')
        dest = local_root / folder / f'{digest}{ext}'
        dest.parent.mkdir(parents=True, exist_ok=True)
        try:
            req = Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urlopen(req, timeout=60) as response, open(dest, 'wb') as out:
                out.write(response.read())
            local = f'/images/{folder}/{digest}{ext}'
            url_to_local[url] = local
            print(f'DOWNLOADED {url} -> {local}')
        except Exception as exc:
            print(f'FAILED {url} -> {exc}')

for file_path in TARGET_FILES:
    if not file_path.exists():
        continue
    text = file_path.read_text(encoding='utf-8')
    updated = text
    for url, local in url_to_local.items():
        updated = updated.replace(url, local)
    if updated != text:
        file_path.write_text(updated, encoding='utf-8')
        print(f'UPDATED {file_path.relative_to(ROOT)}')

print(f'TOTAL_REPLACEMENTS={len(url_to_local)}')
