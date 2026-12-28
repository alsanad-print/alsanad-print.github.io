"""Build light WebP copies of the work photos: works/a/b.jpg -> works/_t/a/b.webp (max 640px)."""
import os, glob
from PIL import Image, ImageOps
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'works')
n = 0
for f in glob.glob(os.path.join(root, '**', '*.jp*g'), recursive=True):
    rel = os.path.relpath(f, root)
    if rel.startswith('_t'): continue
    out = os.path.join(root, '_t', os.path.splitext(rel)[0] + '.webp')
    if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(f): continue
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB'); im.thumbnail((640, 640), Image.LANCZOS)
    im.save(out, 'WEBP', quality=78, method=6); n += 1
print('thumbs:', n)
