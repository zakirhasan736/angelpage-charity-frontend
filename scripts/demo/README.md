# Sample content

Sample products, events and reels so the site never looks empty. Everything is
flagged `isDemo` in the database: the site labels it "Sample", sample products
can't be added to a basket and sample events can't take donations.

- `photos/`: source photos from [Pexels](https://www.pexels.com/license/) (free for
  commercial use, no attribution required). Photo IDs are in `photo-credits.json`.
- `catalog.py`: 66 listings (11 categories x 6), each written to match its photo.
- `events.py`: 7 events, one per topic.
- `build_demo.py`: writes `public/demo/products`, `public/demo/events` and
  `out/demo-*.json`.
- `render_reels.py`: builds the 9 vertical reels (`public/demo/reels`, needs ffmpeg).

```bash
python3 scripts/demo/build_demo.py && python3 scripts/demo/render_reels.py
cp scripts/demo/out/demo-*.json ../angelpage-charity-backend/src/seed/demo/
```

Then on the backend: `npm run seed:demo` (add/refresh) or
`npm run seed:demo -- --remove` (delete every sample).
