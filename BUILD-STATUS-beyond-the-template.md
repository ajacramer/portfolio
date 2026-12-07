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

## How the pages are built

See `btt-build/README.md`. Edit `btt-build/<page>/` and run `python3 btt-build/assemble.py <page>`; never hand-edit the output pages. The collection list is `site/js/btt-collection.js`. Web cuts are in `site/images/btt/`.

## Checklist

- [x] Briefs final; ENDLESS 390 checked (invisible trailing tracking, no change, no recapture)
- [x] Branch created from PR 3, rebased on main
- [x] Parent page `beyond-the-template.html`: first build done (commit 665f701), checked at 1440 and 390, zones verified on real scroll. Still to check: 1024, 768, 320, reduced motion, keyboard.
- [x] Elevate Together `elevate-together.html`: first build done (see log), checked at 1440 and 390 plus reduced motion; viewer, tabs, toggles tested by script. Still to check: 1024, 768, 320, keyboard by hand.
- [ ] Endless Horizon `endless-horizon.html` rebuilt
- [ ] Home card (second in the deck), `PROJECTS` array, next-project loop (Dashboard → BtT → Membership Journey → FFH → LCG → BB → Dashboard), sitemap, share images
- [ ] `CLAUDE.md`: Sophia exception, next-project order line
- [ ] Remove PR 3 leftovers from `endless-horizon.html` (unused scripts, CSS, unused images off the page only)
- [ ] Field-guide check at 1440, 1024, 768, 390, 320; reduced motion; keyboard; no sideways scroll
- [ ] Push, draft PR open, Aja reviews

## Decisions made while building (tell Aja; marked for her review)

- Click-through uses the "Save Your Seat" email (`brand-email-2`), not email 1: email 1 has no Register/Get Tickets button for the cursor to click.
- The colleague's contact email is cropped off the bottom of every brand email (private data).
- Fold wipe hint: the brief says "eases to about 80%"; built as the divider moving to show 80% of the redesign (divider at 20% from the left). Flip in `btt-build/parent/page.js` if she meant the other way.
- Claude-draft wording on the parent (each marked `<!-- Claude draft -->` or listed here): strip credit "Designed by Creative Associate Sophia Jang."; screen-reader summary of the CSS box; section labels "The challenge", "Creative problem-solving", "Creative versatility", "The methodology" (from the brief's section names); small labels "From my Design Field Guide", "The growing playbook"; frame/alt text; "You're here" on the minis' collection row; section-nav names.
- Elevate card at the end of 03 keeps linen colors on its own so it reads whichever zone is active.
- **Elevate Together page:**
  - Handwritten notes: all nine from the brief's table are on the page (the brief says "about six"; Aja picks). The optional ones ("A moment to pause.", "Reimagined for mobile, not just resized.", "Finish animation sooner.", the espresso-blocks note) are left out.
  - Round 20 and 21 quotes are set as small italic captions under the timing frames, not handwritten.
  - Small berry text on the paper bands uses #B8145A (berry #D61969 is 4.31:1 on paper #F4EDE5, under AA); large headings keep #D61969.
  - Banner decomposition: built in the page as specced. On phones it plays in the same 16:10 stage inside the 4-column frame rather than a stacked version. Step labels under it are Claude draft.
  - Copper vine B (espresso) is the option the vine note sits under.
  - Menu inset shows only in the gallery's Phone view (brief: "one small inset in the phone view").
  - Arch outline: one continuous copper line traced over all four frames (arch tops joined along the bottom edge).
  - Claude-draft wording on the page is marked `<!-- Claude draft -->` in `btt-build/elevate/main.html`: movement eyebrows (II / The source ...), figure sub-captions, decomposition step labels, detail-crop captions, "As built" / "With the grid", grid note, timing captions for Rounds 17 and 22, gallery hint, menu caption, testing line, registration disclaimer.

## Next steps (in order)

1. Endless Horizon rebuild (`btt-build/eh/`, from the EH brief).
2. Wiring: home card, loop, sitemap, share images, CLAUDE.md.
3. Checks at 1440, 1024, 768, 390, 320; reduced motion; keyboard.

## Log (newest first)

- Dec 6: Elevate Together first build: all seven movements in `btt-build/elevate/`, assets in `site/images/elevate/` (32 MB, made by `btt-build/elevate/prep_assets.py`). Collection row uses `navDesc` for Endless Horizon.

- Dec 6: parent page first build (665f701); build parts moved into `btt-build/`.

- Dec 6: branch created, handoff written.
