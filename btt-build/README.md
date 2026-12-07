# Beyond the Template: build parts (not public)

Each page is assembled from the shared portfolio shell plus its own parts:

- `shell/`: head CSS, header, footer and the shared scripts, cut from PR 3's `endless-horizon.html` (REEL, GLV, INK, AI rules, DS tabs, menu, grid pass).
- `<page>/head.json` (file, title, meta description, which shared scripts), `page.css`, `main.html`, `page.js`.
- `python3 btt-build/assemble.py parent|elevate|eh` writes `site/<file>.html`.

Edit the parts, then re-run assemble. Do not hand-edit the three output pages or the edits are lost at the next assemble.

Checks (needs the local server from `.claude/launch.json` or `python3 -m http.server 8765 --directory site`, plus Playwright):
- `shot.py <page>.html 1440,390 [--rm]`: full-page slices, console errors, sideways scroll, small taps.
- `vshot.py <page>.html <width> <sel1,sel2>`: viewport shots at anchors (zones only change on real scroll).
Both write to a scratch folder; change `OUT`/`O` at the top for a new machine.

The collection list is `site/js/btt-collection.js`: one entry per project drives the parent hero, parent section 05 and every mini's "In this collection" row.

## Home page card media (made once, by hand)
- `site/images/btt/card-elevate.mp4`: `hero-elevate.mp4` from 0.9 s (skips the blank linen frame), scaled to 800 x 500, CRF 28. Posters `card-elevate.webp` (800) and `-sm` (480) from `hero-elevate.webp`.
- `site/images/btt/card-eh-phone.mp4`: `eh-home-scroll-390.mp4` scaled to 300 x 650, CRF 30. Posters `card-eh-phone.webp` (562) and `-sm` (200).
- `site/images/btt/card-social-sm.webp` / `-xs`: the Elevate social graphic at 480 and 260.
- Covers `site/images/cover-btt*.webp` come from `portfolio-assets/btt/`.
