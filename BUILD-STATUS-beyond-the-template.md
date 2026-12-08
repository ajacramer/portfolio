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
- [x] Parent page `beyond-the-template.html`: first build done (commit 665f701), checked at 1440 and 390, zones verified on real scroll.
- [x] Elevate Together `elevate-together.html`: first build done (see log), checked at 1440 and 390 plus reduced motion; viewer, tabs, toggles tested by script.
- [x] Endless Horizon `endless-horizon.html` rebuilt (55cdcea): all eight movements in `btt-build/eh/`, assets made by `btt-build/eh/prep_assets.py`; checked at 1440 and 390; every control tested by script (motion, reduced motion, 390).
- [x] Home card (second in the deck), `PROJECTS` array, next-project loop (Dashboard → BtT → Membership Journey → FFH → LCG → BB → Dashboard), sitemap, share images (4ea4829)
- [x] `CLAUDE.md`: Sophia exception, next-project order line, collection section (4ea4829)
- [x] PR 3 leftovers off `endless-horizon.html` (the page is rebuilt from the shell; old `loop-*`, `reel*`, `home-hero*`, `spons`, `card-phone`, `faq-card-*` files stay in `site/images/eh/` because the brief says off the page only, and the home card still uses `reel`, `card-phone`, `faq-card`)
- [x] Field-guide check at 1440, 1024, 768, 390, 320; reduced motion; keyboard; no sideways scroll (Dec 6, see log)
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

- **Endless Horizon page:**
  - The fitted-type demo measures League Gothic live with canvas and reads `font-size: 44.014cqi` at 8 columns, matching the event CSS exactly. The value is the same for every span because the container is the span; the second line of the readout gives the column count and pixel width.
  - "Default size" is 5rem (80 px), so HORIZON runs past 2 columns and falls short of 4, 6 and 8.
  - Section V's Desktop/Phone toggle uses three new phone crops cut from the 390 captures (FAQ 01 block, Platinum price, band numbers); none show colleagues' emails.
  - The registration reel is trimmed by its first 1.7 s (blank page loading).
  - The FAQ has no "Play the scroll" in the gallery (its recording shows colleagues' emails).
  - VII also shows the optional validation still ("Required fields, flagged") as a fourth phone.
  - VIII: heading and copy on Twilight Violet, the gallery on the sunrise band with the horizon line at its base, then the quiet end (credits, back card, collection, next card) on White Light with Midnight type.
  - Handwritten notes: the three from the brief (V annual report, VI numbers, VII timer).
  - Share cards for all three pages are rebuilt in the house style by `btt-build/share.py` (needs the :8765 server).
  - Home card: laptop reel `images/btt/card-elevate.mp4` (Elevate hero, first 0.9 s of blank load trimmed), phone reel `images/btt/card-eh-phone.mp4` (300 px wide to keep it light). Old PR 3 EH media stay in `site/images/eh/` unused.
  - Claude-draft wording is marked `<!-- Claude draft -->` in `btt-build/eh/main.html` and `page.js`: movement eyebrows, section-nav names, lockup caption, chip legend and Fitted/Default size labels, demo readout sentences and label, grid caption values line, V application captions, the comma card, the "sky on every step" and "timer" sub-heads and their paragraphs, phone still captions, timer captions, gallery hint, Event / Project type / Scope rows.

## Next steps (in order)

0. **Reminder for Aja (Dec 7): sign in to EventsForce at your Mac** (the sign-in window from `capture/signin.py`), open the Elevate test copy (event 9), then tell Claude. Claude then re-records the "A little unexpected delight" reel on the collection page (desktop and phone) to start before the schedule arc draws and end after the vines and all four experience icons are in, using `capture/smooth_reel.py`.
   - Same sign-in: record the Elevate home page's schedule arc as a reel of the graphic growing across the screen (Aja's Elevate item 6). Until then the afternoon section shows the arc as a still.
1. Aja reviews the draft PR (#17) on the Netlify deploy preview, including the "Decisions made while building" list above.
2. Make her changes; rebuild with `btt-build/assemble.py`, re-run the checks in the log entry below.
3. Merge only when Aja says so (she merges).

## Log (newest first)
- **Dec 7, delight reel re-recorded (Aja: it started too late and ended too early).** Re-recorded from the Elevate test copy after Aja signed in. Desktop (16 s) now starts before the schedule arc draws and ends after the vines and all experience icons are in; phone (20 s) runs from before the timeline draws through every experience icon. The phone reel's description now mentions the icons. Posters taken once the arc is drawn.

- **Dec 7, published.** Aja: "can we push this live for now". PR 17 merged to main (3b3635e); all three pages serve on aja-design.com. Still open: the delight reel and arc reel (need her sign-in), small labels on hold, the "Redesign, test copy" label question.

- **Dec 7, phone headings, round 2 (Aja's screenshot of EH "What / if the typography").** Under 600px, if a short word (5 letters or fewer) would sit alone on a line that isn't the last, the fit now takes the next fewer lines without one, as long as they stay at 28px or more. EH is now "What if the typography / became the hero?" at 430 to 320. Desktop, 1024 and 768 unchanged (diffed). Her earlier screenshots of "Giving / their / stories" and "The / functional" were the old page in her phone's cache; the live preview already had them on 2 and 3 lines.

- **Dec 7, phone headings (Aja: "This font is way too huge on mobile, that first white part shouldn't take up 3 lines").** Cause: the fit script went to 4 lines whenever a long colored phrase couldn't reach the minimum size, so short words like "Taking", "cues", "from" each sat alone at the max size. Fix in `shell/js-gridpass.html`, all three pages: (1) when no split reaches the minimum, keep the fewest lines that get the best size; (2) under 600px the minimum is 44px at most; (3) under 600px no line is more than 1.8x the smallest line. "Taking cues from / the surroundings." is now 2 lines at 390 and 320. Desktop, 1024 and 768 line breaks are unchanged (diffed). Still 3 lines at 320: "Taking / "Elevate" / literally." and EH "What / if the typography / became the hero?" (the lone word is held to 1.8x).

- **Dec 7, Elevate phone overlap fixed.** The palette text and swatches (and the wordmark text and picture) are placed side by side in grid row 1 on desktop; on phones they kept that row and drew on top of each other (Aja's screenshot). Under 768 px those pairs now stack, text first. Missed by the overflow audit because nothing went sideways.

- **Dec 7, challenge notes on phones.** "…where did it all go?" is now right-aligned on phones (it was left-aligned under the first note), matching desktop (Aja).

- **Dec 7, hero note fix.** "Inspired by two past events…" was squeezed into about 160px on phones (the six-column width was calculated from a 12-column grid at every size). The six-column limit now applies from 768 px up only; on phones it runs the full width. The note is italic at every size (Aja).

- **Dec 7, Design Field Guide review #2 (all three pages, 1440/1024/390/320, plus 768).** Every fitted heading lands on its grid lines at every width; no sideways scroll, em dashes, pure black/white or contrast failures (the wipe-label and range-input flags are false positives: labels sit on a navy pill, the range input is invisible). Fixed: Elevate countdown iterations now span exactly columns 5 to 8 and 9 to 12 (were between lines); collection page "When the brand stops / at the banner." at 900 to 1100 px now fits eight columns like the other section headings (stopped 11px off a line at 1024). Still open for Aja: small uppercase labels at 11.5 to 13px site-wide (on hold); the collection page still says "Redesign, test copy" in its labels while the project pages say "After / My redesign".

- **Dec 7, two trims.** Elevate: "Copper vines grow into place…" paragraph removed from the motion copy. Endless Horizon, design language: "They became section markers…" deleted; the bold line now spans columns 1 to 8 (over the first two cards) and the paragraph columns 9 to 12 (over the third card), each filling its span, tops aligned.

- **Dec 7, "The typography became…" wrap.** Non-breaking spaces keep "The photography", "The botanical" and "visual language" together, and the line is a step smaller on desktop (about 29px at 1440, was 32px). No lone last word at 1440/1280/1024/768/390.

- **Dec 7, closing line placement.** "Standardize the process, not the personality." moved up into The methodology's left column, right under the Design Field Guide boxes (Aja). On phones it follows the field guide, before the playbook.

- **Dec 7, hero question on one line.** "Who says a templated website has to look like one?" now sits on one line from 768 px up, sized to its copy column (min(4.31cqi, 30px), so at 1440 and 1280 it runs edge to edge of columns 1 to 7 at about 27.7px). Phones wrap as before. The fit script was tried first but breaks the line badly on phones, so this is CSS only.

- **Dec 7, EH registration section.** "The sky on every step" heading and its sky-band sentence removed; "I tested the experience…" now sits under the intro on the left (columns 1 to 5) with the registration reel to its right (7 to 12); the "Yes, even the timer." note removed. Checked at 1440/1024/768/390/320, no sideways scroll, no missing files.

- **Dec 7, more trims.** Elevate: the phone menu before/after under the gallery is removed (images deleted); phone reels in the gallery are 3 per row on desktop. Endless Horizon: the annual report part is removed (the two report crops, their caption and handwritten note, the "Annual report" credit, and "used in the annual report" from the layout paragraph; crops deleted and no longer cut by prep_assets.py). "They became section markers…" now sits on the left under the intro. Checked at 1440/1024/768/390/320, no sideways scroll, no missing files.

- **Dec 7, Elevate register sliders smaller.** Aja found the "Beyond the Register button" sliders hard to see on one screen with the tabs and caption above. From 900 px wide up, the toggle, caption, slider and Before/After labels now sit in the middle 10 columns, and on shorter screens they shrink further to fit the screen height. Tabs to slider bottom is now 738 px (was 858) at 1440 wide. Phones unchanged.

- **Dec 7, collection list on the main page.** Aja asked for an easy place at the bottom of the Beyond the Template page to find every project: an "In this collection" section now sits after Work with me, before Next project, with the same cards as the project pages (built by js/btt-collection.js). Checked at 1440/1024/768/390/320.

- **Dec 7, round 3 (Aja's notes on the collection page and Elevate).** Collection page: the test-copy line under the hero is now "Inspired by two past events. These redesigns were never used for real registration, and the original event websites stayed as they were." (Claude draft from Aja's direction). "The platform" section is folded into Creative problem-solving: the CSS dialog and the three numbers sit under "A big design vision. A very small CSS box.", and Aja's line "Not exactly a designer's playground. But that's what made it interesting." opens the copy (Claude suggestion; Aja asked whether to move it there). "Standardize the process, not the personality." moved from its own closing section to the end of The methodology, after the field guide and playbook (Claude suggestion). Elevate: opening reel trimmed so it starts on the first frame with content (1.5 s of blank page removed, desktop and phone); three words centered over the far-right email; the mood note moved down and right with its arrow rising from its top center; the keynote copy is one paragraph; "Taking "Elevate" literally." on one line on desktop (two on phones); the motion quote removed and that copy widened to seven columns; the mobile intro is one paragraph across seven columns; the phone gallery shows four per row on desktop. Checked: 1440/1024/768/390/320, no sideways scroll, no missing files.

- **Dec 7, Aja's 13 Elevate edits, and the ones that apply to Endless Horizon.** Elevate: brief and scope moved under the lede on the left; "Three words to design around" right-aligned in its columns; mood note breaks before "Visual"; the arches drawn over the Elkins photo one at a time, the "recurring detail" heading removed and its paragraph moved up, the arch row moved up and drawn arch by arch; the panelists before is a slow pan of the full original page (`capture/before_pan.py`, outside the repo); hierarchy: "Hierarchy with purpose" paragraph removed, second paragraph moved right, photos up, notes centered under each picture with arrows above pointing up, written 1, 2, 3 in turn; afternoon: full desktop before, phone block removed so the timeline reel spans the width, caption under the label; staircase: "Taking "Elevate" / literally." with reels for desktop and phone, motion copy follows directly (the two motion reels repeated others, so they're gone); "The little things" removed (sections renumbered); register intro is one paragraph and its wipes drift like the collection page's; dummy-attendee and headless-Chrome lines removed. Labels site-wide: "Before / Original site", "After / My redesign" (Claude suggestion, Aja asked for thoughts). Collection cards: the snapshot fills the card width with the details underneath. Endless Horizon: brief and scope under the lede, the same label wording, dummy-attendee line removed, the same collection cards. EH has no wipes or hierarchy notes, so nothing else applied. Checked: 1440/1024/768/390/320 (no sideways scroll, no missing files; the only wide items are swipe strips). Waiting on sign-in: the arc reel (item 6) and the delight reel.

- **Dec 7, Aja's 11 edits to the collection page.** Hero frames: status under the project name. Challenge: the label sits right, beside Pause; the caption line is gone; the stage's top lines up with the cap height of "When the brand stops" (measured in page.js). The limits now have their own section, "The platform" (label is a Claude draft), with Aja's line "Not exactly a designer's playground. But that's what made it interesting." as its fitted heading (`.spot-w` so the fit can break the second sentence on phones). Both wipes drift between before and after while in view and hand over on hover, focus or drag. The two home-page reels repeat together once the redesign reel ends. The venue photo has its arches traced in lilac, drawn in sequence and looped. The test-copy disclaimer under the reels is removed. "Explore the full project" on both cards. Section 04: paragraphs merged, icon list removed, closing statement centered. Not done yet: re-cutting the "A little unexpected delight" reel (the EventsForce sign-in expired).

- **Dec 7, Design Field Guide review (all three pages, 1440/1024/768/390/320).** No sideways scroll; every fitted heading lands on its grid lines at every width; no em dashes or pure black. Fixed: parent Before/After toggle (pressed state) was linen on lilac at 2.07:1, now ink on lilac; EH palette hex codes were 9.9px, now 12px, with the swatches on two columns on phones so the codes fit. Open for Aja: see the review notes in chat (centered statement on the parent not fitted; small uppercase labels at 11.5 to 13px site-wide).

- Dec 7 (recordings, after Aja signed in): `capture/smooth_reel.py` records reels frame by frame (exact scroll per frame, CSS animation clock slowed to match, 30 fps; phones at 2x). New: Elevate panelists reel through both panels; Elevate home reels with only Megan Tomlinson's card blurred; agenda timeline reel in the motion row (was VINE-SLOT; caption Claude draft); smooth reels for every Elevate and Endless Horizon gallery page (EH tiles are now reels too). Full pages for both galleries are stitched from viewport shots (`capture/ev_stills_embeds.py`, `capture/eh_stills_embeds.py`; cut by each page's `prep_gallery.py`), so the map and YouTube embeds show and the 16k repeat is gone. EH FAQ: colleagues' emails blurred in the page (Aja's stays); its Play the scroll is now on.
  - Privacy: the Dec 6 Elevate home reels showed Megan's email and phone. With Aja's yes, they were removed from every branch commit (filter-branch over main..branch) and the branch force-pushed; main never had them. Old Netlify deploy previews and GitHub's cached commit views may still show them until removed (Aja's side).

- Dec 7 (later): three more rounds of Aja's notes, committed (d8f217a Elevate, c50dc8d parent, c3b0c5b Endless Horizon):
  - Elevate Together (her 25 notes): portfolio styling for the page (event fonts and colors only inside specimens); opening and decomposition replay after 3 s; "The brief" card row (Claude draft); Sophia linked everywhere; mini headers Typography / Color palette / The wordmark / On a phone (Claude draft) with alternating sides; final redesign replaces round 3; arch lines drawn over the estate photo; arch images re-cropped so tops line up; removed notes and sections she listed; gallery tiles are scroll reels (Home tile still a still: privacy). Equal collection boxes.
  - Parent: "at the banner." and "Let's make it yours." on their own lines (br.hb hard breaks added to the fit script); challenge animation aligned with the heading, label above it; link spacing fixed (flex gap in the strip caption, a.ext padding removed); statement centered; arches "Before" relabelled "The inspiration / The venue, as photographed for the invitation" (Claude draft); hosted-files copy and service links removed; box fill finishes in about 35% of a screen of scroll; EH highlights reel now plays the home page down to "Last year" before the keynote.
  - Endless Horizon: portfolio styling (specimens keep League Gothic, Michroma and the palette); lockup replays after 3 s; "The brief" row (Claude draft); closing statement centered; design language re-laid: source beside its paragraph, then FAQ / Sponsorship / Band side by side in matching frames; Refinement removed (sections renumbered I to VII); equal collection boxes; Next card colors fixed.

- Dec 7: Aja's first review notes on the parent page, all done:
  1. First challenge note now reads "So much personality conveyed through the invitation..." (her words; Claude kept the trailing "..." that leads into "...where did it all go?"). The click-through loops while in view (about 11 s a cycle), with a Pause/Play button; reduced motion shows the end state and no button.
  2. The three number boxes sit just under the dialog's title bar, so "Maximum 32000 characters" is visible at every width (measured at 1440, 1280, 1024, 768; stacked on phones). Smaller boxes at 1024 and under.
  3. Zones removed: the page keeps the portfolio's navy, type and colors all the way down. Gone: the scroll zone script, zone tokens, Elevate/EH label fonts, the EH gradient behind section 05, the Michroma kicker on collection rows, and the linen colors on the Elevate card. Project names keep their own display fonts (Claude's call: they act as each project's logo; ask Aja if she wants them in League Spartan too). Media keep their own colors.
  4. Every "Sophia Jang" (and "Sophia's") on the parent and Elevate pages links to https://sophiajang.com/. No link for Joel yet.
  5. The hosted enhancements On/Off figure and its script and styles are removed. Her two lines of copy about testing the hosted files stay (ask Aja). `images/btt/hosted-on/off.webp` are kept in case she wants it back.
  6. New section 08 "Work with me" before the next card: fitted heading, two short paragraphs, "Start a conversation" button (home contact form), and links to Attraction & Event Venue Website Design, Interactive Presentation Design and All services. All wording is Claude draft. Later, when an event-platform service page exists, point the first link there.

- Dec 6: Checks. All three pages at 1024, 768, 320 (1440 and 390 earlier): no page-level sideways scroll; every element past the edge sits in a swipe or clipped container; no small taps; no console errors. Keyboard pass (Tab through every stop) on all three, with and without reduced motion: every stop has a visible focus ring, nothing hidden or inert takes focus, and with reduced motion every `.rise` block is visible. Home page and the three changed next cards checked at 1440, 390, 320; the flags there (13 px checkbox inputs inside larger labels, a 1 px note overhang at 320, VFTCB inline links) are identical on main, so not from this branch.
- Dec 6: Wired into the site (4ea4829): home card second in the deck, `PROJECTS`, next-project loop, sitemap, three share cards, CLAUDE.md, card media.

- Dec 6: Endless Horizon first build (55cdcea), assets checkpoint before it (7ef0f62).

- Dec 6: Elevate Together first build: all seven movements in `btt-build/elevate/`, assets in `site/images/elevate/` (32 MB, made by `btt-build/elevate/prep_assets.py`). Collection row uses `navDesc` for Endless Horizon.

- Dec 6: parent page first build (665f701); build parts moved into `btt-build/`.

- Dec 6: branch created, handoff written.
