# Case study kit

How to build a new case study page for aja-design.com so it comes out like `site/membership-dashboard.html` (the reference page). Not public: nothing outside `site/` is published.

- `README.md` (this file): the process, the page outline, Aja's rules and the checks.
- `components.md`: markup for every building block on the reference page, which CSS and script each one needs, and how it behaves on phones.
- `capture/`: the Playwright + ffmpeg scripts that recorded every reel and still on the reference page.

Read the repo's `CLAUDE.md` first. Its site-wide rules (name, colors, fonts, no em dashes, credits, images, canonical URLs) still apply. This kit adds what was learned building the dashboard page.

## 1. What Aja provides

1. **The copy, in a Claude Doc** (like "Membership Progress Dashboard: Case Study Copy"). It's hers, word for word. Section labels, headings, paragraphs, lists and credits all come from it. Where a heading has two parts, the second part is the lilac `spot`.
2. **The thing itself:** a live link, a demo, a Figma file or screens. If it's interactive, host a clickable copy under `site/<short-name>-demo/` (noindex in `netlify.toml`, not in the sitemap) so reels can be recorded from it and visitors can try it.
3. **Handwritten notes:** only the ones she writes and places. Don't add notes on your own.
4. **Sensitive data:** if the real thing has real numbers or names, make sample data that tells the same story, and say so on the page ("All figures are sample data.").

If something is missing (a reason, a result, an image), ask. Never invent numbers, results, quotes or reasons.

## 2. Build order

1. Read the copy doc and rank the sections. Propose the outline (section 3 below) mapped to her copy, one line per section, and confirm it.
2. Create the page by copying `site/membership-dashboard.html`. Keep the `<head>` (fonts, meta, OG tags, canonical, the shared CSS and the grid pass) and swap content section by section using `components.md`. Delete the markup, CSS and `<script>/*TAG*/` blocks of components the new page doesn't use.
3. Set `<title>` to "Project name | Aja Cramer Designs", the canonical URL, `og:url` and `og:image`.
4. Record the reels and stills with `capture/` (section 5).
5. Add the "next project" links so the loop stays a loop, add the page to `site/sitemap.xml`, and add the home page card (section 6).
6. Run the checks (section 7) at 1440, 1024, 768, 390 and 320 wide, in a real browser.
7. Work on a branch with a draft PR. Merge to `main` only when Aja says it's ready (merging publishes it).
8. Keep her design log Doc up to date as you go (project-design-log skill).

## 3. Page outline

The reference page, top to bottom. Use the sections her copy supports; rename them to fit.

| Section (nav label) | Component | Notes |
|---|---|---|
| Hero | `hero` | Back link, kicker, fitted H1 with one lilac word, subhead, The brief / What I did / The result, two buttons, devices (laptop reel + phone reel), chips, context line, sample-data note |
| Starting point | `cols alt` + `todo` | The "before": a manual checklist that gets a hand-drawn X when "Now" arrives |
| Idea | `cols alt alt-r` + statement | Visual above a big statement |
| Story / approach | `cols alt` + `path` | Vertical stepper that autoplays once |
| Structure | full-width head + `copy-2col` + `pages-row` | Reel synced to a list of pages; on phones the list becomes a swipe carousel |
| Experiments | `head-stack` + `xs` | Numbered steps across the top, copy beside a big visual, autoplays; phones get a swipe carousel. Ends with the "didn't make the cut" row |
| Visual design | `head-stack` + `ds` | Same step pattern as tabs: Color, Typography, Grid, Motion; rotates slowly |
| Process | `head-stack` + `rules` + `cycle` | Field-guide rules that tick off, then the circular "how we work" loop with the quote in the middle |
| Mobile | `head-stack` + `ds` (`mob`) | Two steps, two phone reels each, centered on columns 2 to 11 |
| Try it | `head-stack` + `res` | Heading is the invitation; reel of someone trying it beside the try-it copy and button; credits below |
| Next project | shared | |

Keep the page lean. On the reference page, Aja cut: a motion section (folded into Visual design as a tab), an "editing" section (folded into the end of Experiments), a separate result section (the hero already says it), "What I created" and "A few things to try" lists, and a close-up gallery that repeated the reels. Before adding a section, ask: does the page already show this?

## 4. Aja's rules learned on this page

**Layout**
- Section headings run full width (`head-row head-stack`) with the intro right under them, tight (`.35rem`). The first few story sections may use the half-column `cols alt` layout; she's happy with that mix.
- Labels above headings use League Spartan 700 everywhere. `data-track` spaces a label to its heading's width on desktop; turn it off (drop `data-track`) when the stretched spacing looks too airy next to a long one-line heading.
- To force a heading break, use `data-fit="min,max,2"` and wrap the first line in `<span class="fw">…</span>` so the fit keeps it whole.
- Copy beside a visual: copy on columns 1 to 4, visual on 5 to 12. If the visual is narrower, center the whole block on the grid (copy 2 to 5, visual 6 to 11) rather than leaving space on the right.
- Every step in a stepped component shares one height and one layout; content starts at the top (`.ds-p{align-content:start}`). Nothing jumps when steps change.
- Visuals in a stepped component all use the same frame (16:10 browser, or the same phone size), so nothing shrinks between steps.
- Two-column paragraphs at the top of a section read badly; use one column spanning the heading's width.
- Leave clear room above the next-project card.

**Motion**
- Visuals move. Reels, not screenshots, wherever the real thing moves. Static images only for things that are static.
- Stepped components autoplay when in view, show a progress line, advance when the reel ends (capped at 12 to 14 s), pause off screen and stop on click. Reduced motion means no autoplay.
- Hand-drawn things are drawn, not faded: strokes animate along their length with a slight bow, like a pen.
- Cyclical processes are drawn as a loop with a dot that keeps travelling.

**Handwritten notes**
- Only where Aja asks, in her words. Sentence case.
- In stepped components, notes go below the visual, never above it.
- A side note (`hn-side`) sits under the copy with a short arrow into the visual: the arrow starts mid-note, is short, and its head stops just before the visual.
- Arrow tips line up with what they point at (the circle's center, a chart's middle). Measure; `/*TIPAT*/` does it for the circle.
- Hide notes on phones when there isn't room beside the visual.

**Phones**
- Anything that autoplays through steps becomes a swipe carousel on phones: visual and copy together on a card, the next card peeking in, swiping picks a step and stops autoplay.
- A list synced to a reel becomes a swipeable strip under the reel.
- A complex diagram gets a phone-specific version (the cycle becomes a small loop diagram over a card carousel).
- Big quotes are centered and sized to the full width.

**Copy and framing**
- Her copy, word for word. No em dashes. If you must write a label or note yourself, say so when you hand it back.
- Be careful how work for her employer is framed: on this page, she built the dashboard for herself in her role; VFTCB didn't commission it. Ask how she wants each project framed.

## 5. Recording reels (`capture/`)

The scripts drive the hosted demo in headless Chrome, record with the DevTools screencast and encode with ffmpeg.

- `insrv.py`: in-process static server for `site/` on ports 8765 and 8766, with byte-range support so videos seek like they do on Netlify. `import insrv` at the top of every script.
- `lib.py`: `Cap(w, h, dpr, mobile=…)`, `load()`, `go(view)`, `box(sel)`, `clip_around(sel)`, `rec_start()`, `rec_stop(name, crop=…, poster_at=…)` (writes `<name>.mp4` and `<name>.webp` to `CAP_OUT`), `still()`, plus `cursor()`, `glide()` and `click_sel()` for a visible cursor.
- Examples: `rec1.py` (desktop page tour), `xpvids.py` (one chart, cropped to its card), `radar.py` (injecting a recreated earlier design, then fading to the final one), `phone3.py` (phone reels with tap marks), `tryit.py` (acting out a "things to try" list), `grid2.py` (a stronger grid overlay across pages), `stills.py`.
- Set `CAP_URL` (the demo's address on the local server) and `CAP_OUT` (`site/images/<short-name>`) before running.

Conventions: desktop reels 1280 wide (1120×700 for home page cards), 16:10; phone reels 390×844 at 2×; H.264, CRF about 24 to 28, `-movflags +faststart`, no audio; a WebP poster for each (`-sm` versions for cards). Trim loading frames off the start. Keep stepped-component reels under the step cap (12 to 14 s) so they play through.

## 6. Home page card

Add a `<li class="dk">` at the top of `<ol class="deck wk">` in `site/index.html` (most recent first) and renumber `--i`. Card: kicker ("Type · year"), title, her one-line description, three tags, "Open the case study", and a device stage: laptop reel (`.dml`), phone reel (`.dmp`) and an optional tilted close-up (`.dmx card`). Give it its own background with `.dk:nth-child(n) a` and keep the other cards' colors. Add the project to the `PROJECTS` array in the same order. A handwritten note on the card only if she writes one.

## 7. Checks before handing back

Run the design-field-guide review. On this page that meant:
- every heading and label on the same column line at every width; panels the same size across steps;
- AA contrast for all text (small teal and lilac text on the blue `.decisions` sections uses `#8FC3CF` and `#CDBCFF`);
- headings balanced, no word alone on a last line;
- tap targets at least 44 px (extend with `::after` when the visible control is smaller);
- no sideways scrolling at 390 and 320; labels wrap on phones;
- no console errors; reduced motion respected; every image with `width`/`height`;
- every video in a step actually plays (not only the first);
- a full mobile pass by eye, not just measurements.

Then look at it on a phone-sized screen yourself, section by section, before saying it's done.
