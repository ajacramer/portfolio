# Aja Cramer portfolio: guide for Claude

Read this before changing anything on the site. It records how the site is built and the rules Aja has set.

## What this is
- Aja Cramer's design portfolio. She's a digital designer and Membership Manager at Valley Forge Tourism & Convention Board (VFTCB).
- A static site: plain HTML pages with the CSS and JS written inline. There is no framework or build step.
- The site files live in `site/`. `netlify.toml` tells Netlify to publish that folder. Anything in the repo root outside `site/` (this guide, the README) is not public.
- Hosted on Netlify. The site folder is the source of truth, so edit those files directly.
- Live address: https://aja-design.com (Netlify). GitHub repo: ajacramer/portfolio. If the address changes, update `og:url` and `og:image` in `index.html`.

## Files (all inside `site/`)
| File | What it is |
|---|---|
| `index.html` | Home page: hero, work cards, About, After hours, contact form, footer |
| `vftcb-membership.html` | VFTCB hub page linking the 4 mini projects |
| `vftcb-presentation.html`, `vftcb-signup.html`, `vftcb-coop.html`, `vftcb-renewal.html` | VFTCB mini projects |
| `freedom-from-hunger.html`, `beyond-barriers.html`, `last-chance-getaways.html`, `membership-dashboard.html` | Case studies |
| `beyond-the-template.html` | Beyond the Template, the collection page for event website redesigns on a restrictive platform (one home page card) |
| `elevate-together.html`, `endless-horizon.html` | The collection's mini case studies. Generated: don't edit by hand, see "Beyond the Template" below |
| `js/btt-collection.js` | The collection list: one entry per mini case study drives the parent's hero and rows and every mini's "In this collection" row |
| `membership-dashboard.html` | Also the reference page for new case studies (see `case-study-kit/`) |
| `dashboard-demo/` | Clickable sample of the membership dashboard (noindex, not in the sitemap). Built from `dashboard-demo/` in the repo root, see its README |
| `images/` | All images and videos, one folder per project (`vftcb/`, `ffh/`, `bb/`, `lcg/`, `deck/`, `landing/`, `dash/`, `eh/`, `btt/`, `elevate/`), plus `share/` for link preview images |
| `services/` | Services overview page, linked in the main nav (generated, see below) |
| `web-design/` | SEO landing pages (see below) |
| `sitemap.xml`, `robots.txt` | For search engines |
| `images/share-card.jpg` | Link preview image (1200×630) |
| `favicon.ico`, `images/favicon-32.png`, `images/apple-touch-icon.png` | Site icon: an "A" plus a lilac dot on navy |

"View the next project" order (follows the home page deck, Dec 2026): Membership Progress Dashboard → Beyond the Template → VFTCB hub (Membership Journey) → Freedom From Hunger → Last Chance Getaways → Beyond Barriers ("Back to the top") → Membership Progress Dashboard. The Beyond the Template minis (Elevate Together, Endless Horizon) end with an "In this collection" row, then the Membership Journey card. The VFTCB minis go Presentation → Sign-up → Co-op → Renewal.

## Rules Aja has set (always follow)
**Name**
- The business name is **Aja Cramer Designs**: page titles, footers, metadata and structured data. The header logo on the home page and case studies stays "Aja Cramer" (the landing pages use "Aja Cramer Designs"). Her personal name, Aja Cramer, stays in the About copy.

**Colors**
- Never use pure white or pure black.
- Off-white is `#E7E3F1` (`--paper`) and near-black is `#14132A` (`--ink`).
- Other colors: navy `#201E43`, lilac `#B69CFF` (`--sun`), teal `#508C9B`, blue `#134B70`, muted `#BFC6D6`.

**Copy**
- Use her copy word for word.
- No em dashes.
- Never invent numbers or stats.
- Headers must not sound AI-written.
- Credit the colleague as "a colleague at VFTCB". Never name her.
- Exception: on the Endless Horizon page, Aja asked to credit the original event brand by name to Joel Hoffman, Creative Manager, VFTCB.
- Exception (Dec 2026): on the Beyond the Template and Elevate Together pages, Aja approved crediting the Elevate Together identity by name to Sophia Jang, Creative Associate, VFTCB. Every mention of her name links to her portfolio, https://sophiajang.com/ (Aja, Dec 7). Joel Hoffman is credited by name across the collection too (no link yet; Aja will share one if she finds it).

**Handwritten notes**
- Only add notes where she asks for them.
- Every arrow needs a visible arrowhead lined up with the end of its line.

**Layout preferences**
- Keep vertical space tight.
- Section headings go on one line where possible.
- Things shouldn't jump or resize while they animate.

**Fonts**
- League Spartan for headings, Instrument Sans for body text, Space Mono for labels, Caveat for handwritten notes.
- The services page and landing pages never use Space Mono (Aja dislikes it there). Buttons, labels and small links on those pages use League Spartan, and buttons match the home page button (League Spartan 700, 1.05rem).
- Each hero word has its own display font.
- **Self-hosted fonts:** League Spartan, Instrument Sans (plus italic), Caveat and Space Mono live in `site/fonts/` as Latin-subset WOFF2 files (OFL licenses alongside). Every page declares them in an inline `<style>` with `@font-face` and preloads League Spartan and Instrument Sans. Space Mono is declared only on the home page. Don't add Google Fonts links for these four. Netlify caches `/fonts/*` for a year, so if a font file ever changes, give it a new file name.
- Case studies still load their font-pairing showcase fonts (Playfair, Lato, etc.) from Google, without holding up the page.

## Things that are easy to break
- **Hero "Bringing a little ___ back to the internet."** The words rotate, and each has its own font and animation. Each word waits for its font to load before it animates. Without that, "intention" lines up wrong on phones. Avoid `steps()` easing with `fill`, because Safari can freeze it partway.
- **After hours card**
  - Moon: clicking it, or an automatic timer every 30 seconds, triggers either the eclipse or Kasi the wolf howling.
  - Shooting stars: clicking one is a wish, counted in localStorage under `aja-wishes`.
  - Aurora: shows up at random, and every 5th wish.
  - UFO: appears at random and abducts a word from the text.
  - To test in the browser console: `eclipseNow()`, `howlNow()`, `auroraNow()`, `summonUFO()`.
  - The moon's glow is allowed to spill outside the card.
- **Contact form**
  - It's a Netlify Form named `work-with-me`. Fields: name, email, phone, business or organization, what can I help with, timeline, budget, message. Every field is required except budget.
  - A hidden `subject` field makes the notification email read `**NEW DESIGN SUBMISSION** from [name]`. Keep the stars.
  - After sending, the thank-you sequence plays: a paper plane, a checkmark and the text "Thanks!".
- **Tall screenshots** are split into tiles no taller than 1600px, because browsers drop very tall images.
- **Hero word fonts load lazily.** The second Google Fonts link in `index.html` holds only the rotating-word fonts and uses `&text=` so each file contains just the lowercase letters (plus the dotless ı in "humanıty"). If a word ever needs other characters (capitals, punctuation), add them to `text=`. The script preloads the first two words, then always the next one (`preload()`), plus the extra fonts "weirdness" flicks through. League Spartan, Instrument Sans, Caveat and Space Mono are self-hosted (see Fonts below); only the hero word fonts come from Google.
- **Images** carry `width`/`height` (their real pixel size) so nothing jumps while loading, and `:where(img[width][height]){height:auto}` keeps CSS in charge of display size. Images below the first screen have `loading="lazy" decoding="async"`. The before/after slider images on the renewal and sign-up pages size from their height, so they have no `width`/`height`.
- **Canonical URLs:** every page has `<link rel="canonical">` pointing at its own full URL (`https://aja-design.com/` for the home page, `https://aja-design.com/<page>.html` for project pages).

## How to add a new project
Aja provides:
1. The copy, written by her. Mark exactly where any handwritten notes go.
2. Screens or images, a Figma link and the live link if there is one.
3. A cover image for the home page card.

Claude then:
1. Follows `case-study-kit/` in the repo root (not public): `README.md` is the step-by-step process and Aja's layout, motion, note and phone rules from the dashboard page; `components.md` documents every building block on `membership-dashboard.html`, the reference page to copy; `capture/` holds the scripts that record reels and stills. Copies the reference page (or the closest existing case study) and keeps its structure and components.
2. Puts the images in `images/<short-name>/`.
3. Adds a work card to the home page.
4. Updates the "next project" links so the order stays a loop.
5. Sets the page `<title>` to "Project name | Aja Cramer Designs".
6. Checks the page at desktop and phone widths before handing it back.

## Landing pages (`site/web-design/`)
- SEO landing pages: an overview at `/services/` (in the main nav: Work · Services · About · Contact; `/web-design/` redirects there in `netlify.toml`) plus one page per service: `restaurants`, `breweries-wineries-distilleries`, `retail`, `attractions-events`, `contractors-home-services`, `presentations`. Each lives at `site/web-design/<slug>/index.html`.
- **Don't edit those HTML files by hand.** They are generated from `landing-pages/` in the repo root (not public):
  - `pages.py` holds every page's copy, photos, rotating words and sample screen. Aja's copy, word for word.
  - `template.html` is the shared layout. A design change here applies to all pages.
  - `build.py` builds them. Run `python3 build.py --repo ../site` from `landing-pages/` to rebuild the pages, the services page, the WebP photos in `site/images/landing/`, and the footer services list on every hand-built page. Run `python3 build.py` alone for self-contained preview files in `landing-pages/out/`.
- Photos are Adobe Stock (free license), tinted purple for the hero and teal elsewhere. Source JPGs are in `landing-pages/images/`.
- Each page's contact form is the same Netlify form as the home page (`work-with-me`, same fields, same thank-you sequence), with a hidden `source-page` field so the email says which page it came from. The home page form has `source-page` = "Home page" so Netlify keeps that field. If the home page form fields change, change `template.html` to match.
- Rules for these pages: no single word alone on a last line; step numbers 02 and 04 are lilac; each page varies its buttons (hero names the business, "Let's grab coffee" after the steps, "Start the conversation" on the form).
- The Presentations page shows `vftcb-presentation.html` live in a scaled frame. It works because it's the same site. Don't add headers that block framing from the same origin.
- The home page has a "What can we make together?" section after Work with three cards. Every row is a linked tile with a drawn line icon (it draws itself in on scroll) and an arrow. Websites rows link to their industry pages and hide "Website Design" visually (kept for SEO and screen readers). Presentation rows (Aja's examples: sales pitches, membership and sponsorship decks, board meetings, partner proposals, screens at events) link to the presentations page. Digital graphics rows link to `/services/` until a graphics page exists. There's also an "Explore all services" button. Every footer has a small Services list (`<nav class="fsvc">`), generated from `pages.py`.
- `site/sitemap.xml` and `site/robots.txt` list every public page. Add new pages to the sitemap.

## Grid pass (headings fitted to the grid)
- `landing-pages/gridpass.py` holds the shared script and CSS that lock headings and subtext to the grid. `build.py` adds it to the generated pages; `apply_static.py` adds it to the home page and case studies. Run `python3 -I apply_static.py ../site` from `landing-pages/` after changing either file; it replaces its own earlier copy.
- `data-fit="min,max,lines"` on a heading sizes each line to run exactly the heading's width, and stacks it into a justified block when one line would get smaller than `min` (px). Copy is never changed; only spans and line breaks are added.
- `data-track="<selector>"` on a kicker spaces its letters out to the width of that heading, when it fits on one line.
- The home "What can we make together?" subtext and the Services page groups sit on the same three columns as the cards below them.
- Small teal text uses `--teal-text` (#62A0AF, or #8FC3CF on blue panels) because the brand teal is under AA contrast for small text on navy. Fills and borders keep `--teal`.
- The footer layout (same on every page) lives in `gridpass.py`: the page links in one row across the top, then a "Services" label over the services in columns (three on desktop, two on tablets, one on phones), then the business line. Aja removed "Made with care." from the footer (Dec 2026).
- The phone menu has a visible "Menu" label and a Contact button beside it, keeps keyboard focus inside the open menu, and locks page scroll (`landing-pages/menu.py`).

## After hours / blog (not built yet)
- The home page card is hidden for now (Dec 2026): it is wrapped in an HTML comment in `index.html`. Remove the comment wrapper to bring it back.
- Right now it's a "Coming soon" card for nail art, coding experiments and fun write-ups.
- Building it out probably means an `after-hours.html` index page plus one page per post. The posts should follow the same style as the rest of the site, and the night-sky look of the card can carry over.
- Ask Aja what the first posts are before designing the layout.

## Open questions still waiting on Aja
- **Last Chance Getaways:** her copy says "Twenty fictional five-star reviews", but the site shows five reviews with mixed star ratings.
- **Last Chance Getaways:** the recording doesn't show where the countdown comes from.
- **Share cards for project pages:** only the home page has one so far.

## Beyond the Template (collection)
- Three pages: `beyond-the-template.html` (the parent) and two mini case studies, `elevate-together.html` and `endless-horizon.html`.
- They are generated. Each page's parts live in `btt-build/<page>/` in the repo root (not public): `head.json`, `page.css`, `main.html`, `page.js`. `btt-build/shell/` holds the shared header, footer, fonts, CSS and scripts. Run `python3 btt-build/assemble.py parent|elevate|eh` to rebuild a page into `site/`.
- Web cuts of the recordings and stills are made by `btt-build/elevate/prep_assets.py` and `btt-build/eh/prep_assets.py` from source captures kept outside the repo. Share cards come from `btt-build/share.py` (house style, needs the local server).
- Every visual carries a label saying what it is ("Redesign, test copy", "Portfolio animation", "Interactive demonstration", "Original site"). The redesigns were made on test copies of the event sites; the original event sites were never changed.
- Adding a project to the collection: one entry in `js/btt-collection.js` with finished assets. No placeholders.
- `btt-build/README.md` and `BUILD-STATUS-beyond-the-template.md` record how the pages were built and what is still open.

## Eventsforce website design page (`site/web-design/eventsforce/`)
- Generated like the collection pages: parts in `btt-build/efsvc/`, run `python3 btt-build/assemble.py efsvc`. Don't edit the output by hand.
- Its showcase reads each collection entry's `svc` block in `js/btt-collection.js`, so a new event example appears there automatically.
- Separate Netlify form `eventsforce-inquiry` (same destination email as `work-with-me`).
- Proposed terms can be wrapped in `<span class="tbc" data-tbc="...">` while unconfirmed (add a `.tbc` style back to page.css); the build lists them. None are open now (Aja confirmed support and payment terms, Dec 7). See `BUILD-STATUS-eventsforce-services.md`.

