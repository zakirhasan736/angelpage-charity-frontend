"""Openverse fetcher for demo photos (run by .github/workflows/demo-photos.yml).

request.json: {"mode": "candidates" | "final", "items": [{"key", "q", "kind": "product"|"wide", "pick": 0}]}
candidates: top 4 matches per item -> cand/<key>-<i>.jpg thumbnails + cand.json
final:      the picked match per item -> public/demo/photos/<key>.webp + credits.json
Only CC0 / public-domain photographs are used.
"""
import io, json, os, time, urllib.parse, urllib.request
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
UA = {"User-Agent": "angelpage-demo-fetch/1.0 (+https://www.angelpage.shop)"}


def get(url, tries=3):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return r.read()
        except Exception as e:
            err = e
            time.sleep(3 * (k + 1))
    raise err


def search(q, kind, page=1):
    params = {"q": q, "license": "cc0,pdm", "category": "photograph", "page_size": "20", "mature": "false", "page": str(page)}
    if kind == "wide":
        params["aspect_ratio"] = "wide"
    data = json.loads(get("https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(params)))
    out = []
    for r in data.get("results", []):
        if (r.get("width") or 0) < 640 or (r.get("height") or 0) < 640:
            continue
        out.append({k: r.get(k) for k in ("id", "title", "url", "thumbnail", "creator", "license", "license_version", "foreign_landing_url", "source", "width", "height")})
    return out


def cover(im, w, h):
    im = im.convert("RGB")
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def main():
    req = json.load(open(os.path.join(HERE, "request.json")))
    cand_dir = os.path.join(HERE, "cand")
    os.makedirs(cand_dir, exist_ok=True)
    cand_path = os.path.join(HERE, "cand.json")
    cands = json.load(open(cand_path)) if os.path.exists(cand_path) else {}
    if req["mode"] in ("pexels_pool", "pexels_final"):
        # Pexels License: free for commercial use, no attribution required.
        # IDs were picked from pexels.com search results (pexels-ids.json).
        ids = json.load(open(os.path.join(HERE, "pexels-ids.json")))
        cdn = "https://images.pexels.com/photos/{0}/pexels-photo-{0}.jpeg?auto=compress&cs=tinysrgb&w={1}"
        if req["mode"] == "pexels_pool":
            pdir = os.path.join(HERE, "pexpool")
            os.makedirs(pdir, exist_ok=True)
            for k, lst in ids.items():
                for i, pid in enumerate(lst):
                    path = os.path.join(pdir, f"{k}-{i}.jpg")
                    if os.path.exists(path):
                        continue
                    try:
                        im = Image.open(io.BytesIO(get(cdn.format(pid, 300))))
                        im.thumbnail((240, 240))
                        im.convert("RGB").save(path, quality=75)
                    except Exception as e:
                        open(os.path.join(HERE, "debug.txt"), "a").write(f"pexels {pid}: {e!r}\n")
                print(k)
            return
        out_dir = os.path.join(ROOT, "public", "demo", "photos")
        os.makedirs(out_dir, exist_ok=True)
        credits = {}
        for it in req["items"]:
            pid = ids[it["src"]][it["i"]]
            wide = it.get("kind") == "wide"
            try:
                im = Image.open(io.BytesIO(get(cdn.format(pid, 1800 if wide else 1400)))).convert("RGB")
            except Exception as e:
                print("download failed", it["out"], e)
                continue
            w, h = (1600, 900) if wide else (1000, 1250)
            sc = max(w / im.width, h / im.height)
            im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
            fx, fy = it.get("focus") or (0.5, 0.5)
            x = min(max(0, int(im.width * fx - w / 2)), im.width - w)
            y = min(max(0, int(im.height * fy - h / 2)), im.height - h)
            im.crop((x, y, x + w, y + h)).save(os.path.join(out_dir, f"{it['out']}.webp"), "WEBP", quality=82, method=6)
            credits[it["out"]] = {"pexels_id": pid, "page": f"https://www.pexels.com/photo/{pid}/", "license": "Pexels License"}
            print("ok", it["out"])
            time.sleep(0.3)
        json.dump(credits, open(os.path.join(HERE, "credits.json"), "w"), indent=1)
        return
    if req["mode"] == "wp_pool":
        wdir = os.path.join(HERE, "wpool")
        os.makedirs(wdir, exist_ok=True)
        wpath = os.path.join(HERE, "wpool.json")
        wpool = json.load(open(wpath)) if os.path.exists(wpath) else {}
        for it in req["items"]:
            if it["key"] in wpool and not it.get("refresh"):
                continue
            seen, kept = set(), []
            for q in it["queries"]:
                url = "https://wordpress.org/photos/wp-json/wp/v2/photos?" + urllib.parse.urlencode({"search": q, "per_page": 20, "_embed": 1})
                try:
                    data = json.loads(get(url))
                except Exception as e:
                    dbg = getattr(e, "read", lambda: b"")()[:300]
                    open(os.path.join(HERE, "debug.txt"), "a").write(f"wp {q}: {e!r} {dbg!r}\n")
                    continue
                n = 0
                for r in data:
                    try:
                        media = r["_embedded"]["wp:featuredmedia"][0]
                    except Exception:
                        continue
                    full = media.get("source_url")
                    sizes = (media.get("media_details") or {}).get("sizes") or {}
                    w = (media.get("media_details") or {}).get("width") or 0
                    if not full or r["id"] in seen or n >= it.get("per", 5) or len(kept) >= it.get("limit", 30) or w < 900:
                        continue
                    thumb = (sizes.get("medium") or sizes.get("medium_large") or {}).get("source_url") or full
                    try:
                        im = Image.open(io.BytesIO(get(thumb)))
                        im.thumbnail((240, 240))
                        im.convert("RGB").save(os.path.join(wdir, f"{it['key']}-{len(kept)}.jpg"), quality=75)
                        kept.append({"id": r["id"], "q": q, "url": full, "page": r.get("link"), "license": "CC0 (WordPress Photo Directory)",
                                     "alt": (r.get("content") or {}).get("rendered", "")[:200]})
                        seen.add(r["id"])
                        n += 1
                    except Exception as e:
                        print("thumb failed", e)
                time.sleep(0.6)
            wpool[it["key"]] = kept
            print(it["key"], len(kept))
        json.dump(wpool, open(wpath, "w"), indent=1)
        return
    if req["mode"] == "wp_final":
        wpool = json.load(open(os.path.join(HERE, "wpool.json")))
        out_dir = os.path.join(ROOT, "public", "demo", "photos")
        os.makedirs(out_dir, exist_ok=True)
        credits = {}
        for it in req["items"]:
            src = wpool if it.get("from", "wp") == "wp" else json.load(open(os.path.join(HERE, "cand.json" if it["from"] == "cand" else "pool.json")))
            r = src[it["src"]][it["i"]]
            wide = it.get("kind") == "wide"
            try:
                im = Image.open(io.BytesIO(get(r["url"])))
            except Exception as e:
                print("download failed", it["out"], e)
                continue
            w, h = (1600, 900) if wide else (1000, 1250)
            box = it.get("focus")  # optional [x, y] 0..1 crop centre
            im = im.convert("RGB")
            sc = max(w / im.width, h / im.height)
            im = im.resize((round(im.width * sc), round(im.height * sc)), Image.LANCZOS)
            fx, fy = box or (0.5, 0.5)
            x = min(max(0, int(im.width * fx - w / 2)), im.width - w)
            y = min(max(0, int(im.height * fy - h / 2)), im.height - h)
            im.crop((x, y, x + w, y + h)).save(os.path.join(out_dir, f"{it['out']}.webp"), "WEBP", quality=82, method=6)
            credits[it["out"]] = r
            print("ok", it["out"])
            time.sleep(0.3)
        json.dump(credits, open(os.path.join(HERE, "credits.json"), "w"), indent=1)
        return
    if req["mode"] == "unsplash_pool":
        udir = os.path.join(HERE, "upool")
        os.makedirs(udir, exist_ok=True)
        upath = os.path.join(HERE, "upool.json")
        upool = json.load(open(upath)) if os.path.exists(upath) else {}
        for it in req["items"]:
            if it["key"] in upool and not it.get("refresh"):
                continue
            seen, kept = set(), []
            for q in it["queries"]:
                url = "https://unsplash.com/napi/search/photos?" + urllib.parse.urlencode({"query": q, "per_page": 20, "orientation": it.get("orientation", "portrait")})
                try:
                    data = json.loads(get(url))
                except Exception as e:
                    print("unsplash failed", q, e)
                    dbg = getattr(e, "read", lambda: b"")()[:400]
                    open(os.path.join(HERE, "debug.txt"), "a").write(f"{q}: {e!r} {dbg!r}\n")
                    continue
                n = 0
                for r in data.get("results", []):
                    # Unsplash+ photos need a paid licence: skip them
                    if r.get("premium") or r.get("plus") or r["id"] in seen or n >= it.get("per", 4) or len(kept) >= it.get("limit", 28):
                        continue
                    try:
                        im = Image.open(io.BytesIO(get(r["urls"]["thumb"])))
                        im.thumbnail((240, 240))
                        im.convert("RGB").save(os.path.join(udir, f"{it['key']}-{len(kept)}.jpg"), quality=75)
                        kept.append({"id": r["id"], "q": q, "raw": r["urls"]["raw"], "alt": r.get("alt_description") or r.get("description") or "",
                                     "creator": (r.get("user") or {}).get("name"), "creator_url": ((r.get("user") or {}).get("links") or {}).get("html"),
                                     "page": (r.get("links") or {}).get("html"), "license": "Unsplash License"})
                        seen.add(r["id"])
                        n += 1
                    except Exception as e:
                        print("thumb failed", e)
                time.sleep(1.0)
            upool[it["key"]] = kept
            print(it["key"], len(kept))
        json.dump(upool, open(upath, "w"), indent=1)
        return
    if req["mode"] == "unsplash_final":
        upool = json.load(open(os.path.join(HERE, "upool.json")))
        out_dir = os.path.join(ROOT, "public", "demo", "photos")
        os.makedirs(out_dir, exist_ok=True)
        credits = {}
        for it in req["items"]:
            r = upool[it["src"]][it["i"]]
            wide = it.get("kind") == "wide"
            try:
                im = Image.open(io.BytesIO(get(r["raw"] + "&fm=jpg&q=85&w=" + ("1800" if wide else "1300"))))
            except Exception as e:
                print("download failed", it["out"], e)
                continue
            w, h = (1600, 900) if wide else (1000, 1250)
            cover(im, w, h).save(os.path.join(out_dir, f"{it['out']}.webp"), "WEBP", quality=82, method=6)
            credits[it["out"]] = r
            print("ok", it["out"])
            time.sleep(0.4)
        json.dump(credits, open(os.path.join(HERE, "credits.json"), "w"), indent=1)
        return
    if req["mode"] == "pool":
        pool_dir = os.path.join(HERE, "pool")
        os.makedirs(pool_dir, exist_ok=True)
        pool_path = os.path.join(HERE, "pool.json")
        pool = json.load(open(pool_path)) if os.path.exists(pool_path) else {}
        for it in req["items"]:
            if it["key"] in pool and not it.get("refresh"):
                continue
            seen, kept = set(), []
            for q in it["queries"]:
                try:
                    res = search(q, it.get("kind", "product"))
                except Exception as e:
                    print("search failed", q, e)
                    continue
                n = 0
                for r in res:
                    if r["id"] in seen or n >= it.get("per", 5) or len(kept) >= it.get("limit", 24):
                        continue
                    try:
                        im = Image.open(io.BytesIO(get(r["thumbnail"] or r["url"])))
                        im.thumbnail((240, 240))
                        im.convert("RGB").save(os.path.join(pool_dir, f"{it['key']}-{len(kept)}.jpg"), quality=75)
                        r["q"] = q
                        kept.append(r)
                        seen.add(r["id"])
                        n += 1
                    except Exception as e:
                        print("thumb failed", e)
                time.sleep(1.1)
            pool[it["key"]] = kept
            print(it["key"], len(kept))
        json.dump(pool, open(pool_path, "w"), indent=1)
        return
    if req["mode"] == "final_pool":
        pool = json.load(open(os.path.join(HERE, "pool.json")))
        out_dir = os.path.join(ROOT, "public", "demo", "photos")
        os.makedirs(out_dir, exist_ok=True)
        credits = {}
        for it in req["items"]:
            src = cands if it.get("from") == "cand" else pool
            r = src[it["src"]][it["i"]]
            try:
                im = Image.open(io.BytesIO(get(r["url"])))
            except Exception as e:
                print("download failed", it["out"], e)
                continue
            w, h = (1600, 900) if it.get("kind") == "wide" else (1000, 1250)
            cover(im, w, h).save(os.path.join(out_dir, f"{it['out']}.webp"), "WEBP", quality=82, method=6)
            credits[it["out"]] = r
            print("ok", it["out"])
            time.sleep(0.4)
        json.dump(credits, open(os.path.join(HERE, "credits.json"), "w"), indent=1)
        return
    if req["mode"] == "candidates":
        for it in req["items"]:
            if it["key"] in cands and not it.get("refresh"):
                continue
            try:
                res = search(it["q"], it.get("kind", "product"))
            except Exception as e:
                print("search failed", it["key"], e)
                continue
            kept = []
            for r in res:
                if len(kept) == 4:
                    break
                try:
                    im = Image.open(io.BytesIO(get(r["thumbnail"] or r["url"])))
                    im.thumbnail((360, 360))
                    im.convert("RGB").save(os.path.join(cand_dir, f"{it['key']}-{len(kept)}.jpg"), quality=78)
                    kept.append(r)
                except Exception as e:
                    print("thumb failed", it["key"], e)
            cands[it["key"]] = kept
            print(it["key"], len(kept))
            time.sleep(1.2)
        json.dump(cands, open(cand_path, "w"), indent=1)
    else:
        out_dir = os.path.join(ROOT, "public", "demo", "photos")
        os.makedirs(out_dir, exist_ok=True)
        credits = {}
        for it in req["items"]:
            r = cands[it["key"]][it.get("pick", 0)]
            try:
                im = Image.open(io.BytesIO(get(r["url"])))
            except Exception as e:
                print("download failed", it["key"], e)
                continue
            w, h = (1600, 900) if it.get("kind") == "wide" else (1000, 1250)
            cover(im, w, h).save(os.path.join(out_dir, f"{it['key']}.webp"), "WEBP", quality=82, method=6)
            credits[it["key"]] = r
            print("ok", it["key"])
            time.sleep(0.5)
        json.dump(credits, open(os.path.join(HERE, "credits.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
