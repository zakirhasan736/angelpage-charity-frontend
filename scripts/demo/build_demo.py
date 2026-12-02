"""
Build the sample content from the photos in scripts/demo/photos:
  - public/demo/products/<slug>-1.webp (photo) and -2.webp (close-up crop)
  - public/demo/events/<slug>.webp
  - scripts/demo/out/demo-products.json and demo-events.json (copied into
    the backend: src/seed/demo/)

    python3 scripts/demo/build_demo.py && python3 scripts/demo/render_reels.py
"""

import json
import os
import re
import shutil
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from catalog import CATALOG  # noqa: E402
from events import EVENTS  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
PHOTOS = os.path.join(HERE, "photos")  # source photos (Pexels), not served
OUT = os.path.join(HERE, "out")


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def main():
    prod_dir = os.path.join(ROOT, "public", "demo", "products")
    ev_dir = os.path.join(ROOT, "public", "demo", "events")
    for d in (prod_dir, ev_dir, OUT):
        os.makedirs(d, exist_ok=True)

    products = []
    for category, rows in CATALOG.items():
        for photo, name, brand, sub, cond, price, size, material, colour, story in rows:
            slug = f"demo-{slugify(category)}-{slugify(name)}"
            src = Image.open(os.path.join(PHOTOS, f"{photo}.webp")).convert("RGB")
            src.save(os.path.join(prod_dir, f"{slug}-1.webp"), "WEBP", quality=82, method=6)
            # second shot: a close-up of the same photo
            w, h = src.size
            cw = int(w * 0.66)
            ch = int(cw * h / w)
            x, y = (w - cw) // 2, int((h - ch) * 0.45)
            src.crop((x, y, x + cw, y + ch)).resize((w, h), Image.LANCZOS).save(
                os.path.join(prod_dir, f"{slug}-2.webp"), "WEBP", quality=82, method=6)
            products.append({
                "slug": slug, "name": name, "brand": brand, "category": category, "subcategory": sub,
                "condition": cond, "price": price, "size": size, "material": material, "color": colour,
                "description": story,
                "images": [f"/demo/products/{slug}-1.webp", f"/demo/products/{slug}-2.webp"],
            })

    events = []
    for e in EVENTS:
        shutil.copyfile(os.path.join(PHOTOS, f"{e['photo']}.webp"), os.path.join(ev_dir, f"{e['slug']}.webp"))
        item = {k: v for k, v in e.items() if k != "photo"}
        item["coverImage"] = f"/demo/events/{e['slug']}.webp"
        events.append(item)

    json.dump(products, open(os.path.join(OUT, "demo-products.json"), "w"), indent=1)
    json.dump(events, open(os.path.join(OUT, "demo-events.json"), "w"), indent=1)
    print(len(products), "products,", len(events), "events")


if __name__ == "__main__":
    main()
