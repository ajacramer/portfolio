# Beyond the Template: build status

Handoff for any Claude Code session picking up this build. Not public (repo root is outside `site/`). Update it at every checkpoint commit.

## What this is

Three pages, one draft PR, branch `beyond-the-template` (PR 3's `endless-horizon-draft` rebased onto `main`):
- `site/beyond-the-template.html`: the parent (new)
- `site/elevate-together.html`: mini case study (new)
- `site/endless-horizon.html`: mini case study (rebuilt from PR 3's page)

Plus: home page card, next-project loop, sitemap, share images.

**Do not merge or publish.** Aja reviews the real pages in the draft PR's Netlify preview and merges herself.

## Sources of truth

The three implementation briefs, in Aja's private artifact "Beyond the Template: build briefs" (https://claude.ai/artifact/6JewV9CrptoYY2EKFQyBoV; read it with the artifacts tools). They're not in this repo because the repo is public. Also in that artifact: the final collective review with Aja's final decisions (December 6).

Decisions are logged in Aja's design log Doc ("EventsForce Event Styling: Design Log", project b2681c00-a1a8-4d24-9cca-3e9e795fedbb).

Raw captures live outside the repo, in the session folder that made them (`after/`, `after/eh/`, `after/elevate/`, `before/`, `portfolio-assets/btt/`). Web cuts are copied into `site/images/btt/`, `site/images/elevate/` and `site/images/eh/` as each page is built. If that folder is gone, the existing web cuts in the repo are what there is; ask Aja before re-recording.

## Rules (from the briefs and CLAUDE.md)

- Aja's copy word for word. Lines marked "Claude draft" in the briefs are marked in the HTML with `<!-- Claude draft -->` so she can find them.
- No em dashes, no pure white or black, AA contrast, 44 px taps, no invented numbers.
- Role on all three pages: "Digital Design & Creative Direction". Credits: "AI-assisted development: Claude Code".
- Name Sophia Jang (Elevate) and Joel Hoffman (Endless Horizon); add the Sophia exception to `CLAUDE.md` next to Joel's.
- No 714, no live-site mention, nothing about hiding the Eventsforce logo, no directions B/C.
- No services link yet (separate project). No placeholders for future projects.
- Collection is built to grow: one entry list drives the parent's hero and 05 and each mini's "In this collection" row.
- Each page keeps its own personality (Elevate zone: linen, Noto Serif Display, Archivo, copper vine; Endless Horizon zone: midnight to dawn steps, League Gothic, Michroma, horizon line). The portfolio's nav, body type, buttons and focus stay the same.

## Checklist

- [x] Briefs final; ENDLESS 390 checked (invisible trailing tracking, no change, no recapture)
- [x] Branch created from PR 3, rebased on main
- [ ] Parent page `beyond-the-template.html`
- [ ] Elevate Together `elevate-together.html`
- [ ] Endless Horizon `endless-horizon.html` rebuilt
- [ ] Home card (second in the deck), `PROJECTS` array, next-project loop (Dashboard → BtT → Membership Journey → FFH → LCG → BB → Dashboard), sitemap, share images
- [ ] `CLAUDE.md`: Sophia exception, next-project order line
- [ ] Remove PR 3 leftovers from `endless-horizon.html` (unused scripts, CSS, unused images off the page only)
- [ ] Field-guide check at 1440, 1024, 768, 390, 320; reduced motion; keyboard; no sideways scroll
- [ ] Push, draft PR open, Aja reviews

## Log (newest first)

- Dec 6: branch created, handoff written.
