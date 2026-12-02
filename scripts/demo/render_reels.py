"""
Demo reels: short vertical videos (720x1280) built from the demo artwork.

    python3 scripts/demo/render_reels.py
Writes public/demo/reels/<slug>.mp4 + <slug>.webp (poster) and
scripts/demo/out/demo-reels.json from the photos in scripts/demo/photos.
Needs ffmpeg.
"""

import json
import os
import subprocess
import tempfile

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PUB = os.path.join(ROOT, "public")
OUT = os.path.join(PUB, "demo", "reels")
MANIFEST = os.path.join(os.path.dirname(__file__), "out", "demo-reels.json")
W, H = 720, 1280
SANS = "/usr/share/fonts/truetype/google-fonts/ofl/dmsans/DMSans[opsz,wght].ttf"
SERIF = "/usr/share/fonts/truetype/google-fonts/ofl/cardo/Cardo-Regular.ttf"
P = E = "photos/"  # scripts/demo/photos

# slug, title, caption, (unused), tags, slides: (image, kicker, headline)
REELS = [
    ("demo-reel-dress-to-meals", "This $48 dress became 12 meals", "A wrap dress sold on Angelpage paid for 12 hot meals at a partner food bank.", 0, ["impact", "women"],
     [(P + "women-dress.webp", "PRE-LOVED FIND", "Floral wrap dress, $48"), (P + "women-trench.webp", "SOLD IN 2 DAYS", "$43 went to charity"), (E + "ev-meals.webp", "THAT PAID FOR", "12 hot meals")]),
    ("demo-reel-coats-to-shelters", "From your closet to a shelter", "Coats you list in December go straight to our Winter Coat Drive partners.", 1, ["winter", "coats"],
     [(P + "cl-puffer.webp", "WINTER COAT DRIVE", "List a coat you don't wear"), (P + "kids-raincoat.webp", "KIDS' SIZES NEEDED MOST", "Ages 4 to 8"), (E + "ev-coats.webp", "1,500 COATS", "Warm families this winter")]),
    ("demo-reel-finds-under-25", "Finds under $25", "Our favourite pre-loved pieces this week, all under $25 and all supporting charities.", 2, ["deals", "picks"],
     [(P + "acc-sunglasses.webp", "UNDER $25", "Tortoiseshell sunglasses, $25"), (P + "hm-mugs.webp", "UNDER $25", "Stoneware mugs, $18"), (P + "bk-garden.webp", "UNDER $25", "Picture book bundle, $18")]),
    ("demo-reel-boots-resoled", "Unboxing: resoled Chelsea boots", "A second life for good suede. Resoled, brushed and ready for another ten winters.", 3, ["shoes", "unboxing"],
     [(P + "sh-chelsea.webp", "JUST LISTED", "Suede Chelsea boots"), (P + "sh-loafers.webp", "ALSO IN THE SHOP", "Chunky loafers, $50"), (P + "sh-trainers.webp", "AND", "White trainers, $32")]),
    ("demo-reel-books-for-libraries", "Books for school libraries", "Every book sold helps stock a school library. Vote for the next one.", 2, ["books", "education"],
     [(P + "bk-pride.webp", "READ, THEN PASS IT ON", "Classics from $12"), (P + "bk-moby.webp", "ANTIQUE SETS TOO", "Leather-bound set, $45"), (E + "ev-library.webp", "YOUR VOTE COUNTS", "Pick the next library")]),
    ("demo-reel-homeware-haul", "Homeware haul for a good cause", "Vases, lamps and teapots from local charity shops, now online.", 0, ["homeware", "haul"],
     [(P + "hm-vase.webp", "HOMEWARE HAUL", "Ceramic vases, $28"), (P + "hm-lamp.webp", "REWIRED AND TESTED", "Table lamp, $40"), (P + "hm-teapot.webp", "NO CHIPS", "China teapot, $26")]),
    ("demo-reel-beach-cleanup", "Behind the scenes: a beach clean-up", "Volunteers clear plastic from the shore, funded by pre-loved sales.", 3, ["environment", "volunteers"],
     [(E + "ev-beach.webp", "VOLUNTEERS", "Monthly beach clean-ups"), (P + "bag-tote.webp", "SWAP PLASTIC", "Canvas totes from $22"), (P + "hm-planter.webp", "JOIN US LIVE", "Watch the next clean-up")]),
    ("demo-reel-tech-second-life", "Give tech a second life", "Tested, reset and ready. Pre-loved tech keeps e-waste down and funds charities.", 1, ["electronics", "sustainability"],
     [(P + "el-laptop.webp", "TESTED AND RESET", "13-inch laptop, $340"), (P + "el-headphones.webp", "30-HOUR BATTERY", "Headphones, $70"), (P + "el-tablet.webp", "LESS E-WASTE", "Tablet, $150")]),
    ("demo-reel-how-a-sale-splits", "Where your money goes", "Up to 90% of every sale goes to the charity you choose. Here is how it splits.", 0, ["transparency", "how-it-works"],
     [(P + "bag-crossbody.webp", "ONE SALE: $65", "Leather crossbody bag"), (E + "ev-qa.webp", "90% TO CHARITY", "$58.50 to the charity you chose"), (P + "jw-pearls.webp", "YOU CHOOSE THE CHARITY", "Every time you list")]),
]


def font(path, size, weight=None):
    f = ImageFont.truetype(path, size)
    if weight:
        try:
            f.set_variation_by_axes([14, weight])
        except Exception:
            pass
    return f


def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) > width and cur:
            lines.append(cur)
            cur = w
        else:
            cur = t
    lines.append(cur)
    return lines


def slide(img_path, kicker, headline, index, total, path):
    src = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), img_path)).convert("RGB")
    # fit the artwork to the width, low in the frame, on a backdrop sampled
    # from its own edges, so the caption up top sits on clear space
    fit = src.resize((W, int(src.height * W / src.width)), Image.LANCZOS)
    top, bottom = src.getpixel((8, 8)), src.getpixel((8, src.height - 8))
    frame = Image.new("RGB", (W, H))
    for j in range(H):
        t = j / H
        frame.paste(tuple(int(top[k] + (bottom[k] - top[k]) * t) for k in range(3)), (0, j, W, j + 1))
    y = H - fit.height - (40 if fit.height > 700 else 260)
    mask = Image.new("L", fit.size, 255)
    edge = 60  # feather the top edge into the backdrop
    for j in range(edge):
        mask.paste(int(255 * j / edge), (0, j, W, j + 1))
        mask.paste(int(255 * j / edge), (0, fit.height - 1 - j, W, fit.height - j))
    frame.paste(fit, (0, y), mask)
    # readable top: gradient (the player draws its own caption at the bottom)
    grad = Image.new("L", (1, H))
    for j in range(H):
        grad.putpixel((0, j), int(max(0, 1 - j / (H * 0.36)) ** 1.6 * 150))
    shadow = Image.new("RGB", (W, H), (20, 2, 31))
    frame = Image.composite(shadow, frame, grad.resize((W, H)))
    d = ImageDraw.Draw(frame)
    # progress bars (like stories)
    seg = (W - 48 - (total - 1) * 8) / total
    for k in range(total):
        x0 = 24 + k * (seg + 8)
        d.rounded_rectangle((x0, 30, x0 + seg, 36), 3, fill=(255, 255, 255, 255) if k <= index else (255, 255, 255))
        if k > index:
            d.rounded_rectangle((x0, 30, x0 + seg, 36), 3, fill=(200, 190, 205))
    # brand chip
    d.rounded_rectangle((24, 56, 210, 100), 22, fill=(97, 17, 146))
    d.text((44, 64), "angelpage", font=font(SANS, 24, 700), fill="white")
    fk, fh = font(SANS, 24, 700), font(SERIF, 62)
    lines = wrap(d, headline, fh, W - 64)
    d.text((32, 136), kicker, font=fk, fill=(242, 214, 255))
    for i, ln in enumerate(lines):
        d.text((32, 176 + i * 70), ln, font=fh, fill="white")
    frame.save(path, "PNG")


def build(reel):
    slug, title, caption, _, _, slides = reel
    tmp = tempfile.mkdtemp()
    pngs = []
    for i, (img, k, h) in enumerate(slides):
        p = os.path.join(tmp, f"s{i}.png")
        slide(img, k, h, i, len(slides), p)
        pngs.append(p)
    dur, fade, fps = 3.0, 0.5, 30
    inputs, filters = [], []
    for i, p in enumerate(pngs):
        inputs += ["-loop", "1", "-t", str(dur), "-i", p]
        frames = int(dur * fps)
        filters.append(
            f"[{i}:v]scale={int(W * 1.12)}:-1,zoompan=z='min(1+0.10*on/{frames},1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={fps},format=yuv420p[v{i}]")
    chain, last, t = [], "v0", dur - fade
    for i in range(1, len(pngs)):
        out = f"x{i}"
        chain.append(f"[{last}][v{i}]xfade=transition=fade:duration={fade}:offset={t:.2f}[{out}]")
        last, t = out, t + dur - fade
    total = dur * len(pngs) - fade * (len(pngs) - 1)
    fc = ";".join(filters + chain)
    mp4 = os.path.join(OUT, f"{slug}.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-f", "lavfi", "-t", f"{total}", "-i", "anullsrc=r=44100:cl=stereo",
                    "-filter_complex", fc, "-map", f"[{last}]", "-map", f"{len(pngs)}:a", "-c:v", "libx264", "-preset", "veryfast", "-crf", "27",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "48k", "-shortest", "-movflags", "+faststart", mp4], check=True)
    Image.open(pngs[0]).convert("RGB").save(os.path.join(OUT, f"{slug}.webp"), "WEBP", quality=80)
    return total


def main():
    os.makedirs(OUT, exist_ok=True)
    items = []
    for r in REELS:
        total = build(r)
        slug, title, caption, author, tags, _ = r
        items.append({"slug": slug, "title": title, "caption": caption, "charityIndex": author, "tags": tags,
                      "url": f"/demo/reels/{slug}.mp4", "thumbnailUrl": f"/demo/reels/{slug}.webp", "durationSec": round(total)})
        print("ok", slug, round(total, 1), "s")
    with open(MANIFEST, "w") as f:
        json.dump(items, f, indent=1)


if __name__ == "__main__":
    main()
