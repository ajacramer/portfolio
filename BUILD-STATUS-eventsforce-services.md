# Eventsforce website design page: build status and design log

Branch `eventsforce-services`, draft PR. Page: `/web-design/eventsforce/`. Nothing merges or publishes until Aja approves.

## How it's built
- Source: `btt-build/efsvc/` (`head.json`, `main.html`, `page.css`, `page.js`), assembled with the portfolio shell: `python3 btt-build/assemble.py efsvc` writes `site/web-design/eventsforce/index.html`. Don't hand-edit the output.
- `assemble.py` now handles pages in sub-folders (links made absolute) and a `logo` option ("Aja Cramer Designs", like the other service pages). Every build prints the terms still marked "to confirm".
- The showcase reads `site/js/btt-collection.js`: each entry's `svc` block (three words, palette, phone reel, optional poster) plus its name, font, reel, credit and link. A new event example is one new entry there, nothing else.
- Hub, footers and "Looking for something else?": `landing-pages/build.py` (`CUSTOM` list and the new "Event websites" group). Run `python3 build.py --repo ../site` from `landing-pages/`; it also syncs the footer in `btt-build/shell/footer.html` and this page.
- Inquiry form: separate Netlify form `eventsforce-inquiry` (honeypot, source page, estimate fields). A failed send shows an error with an email link; it never shows a fake success.
- Showcase reels: `python3 btt-build/efsvc/make_reels.py` joins each event's page scrolls (from `site/images/elevate/` and `site/images/eh/`, never the EH FAQ) into `site/images/btt/svc-<event>-<1440|390>.mp4`.
- Share image: `btt-build/share.py share-eventsforce.jpg`.

## Before publishing (Aja)
1. Confirm the terms marked "to confirm" (dashed underline on the preview; the build lists them):
   - post-launch support: 14 days, design-related issues only (proposed)
   - payment: 50% upfront, 50% on final approval before launch (proposed)
2. Commercial-use permission for showing the two VFTCB event examples on a sales page.
3. Netlify: after the first deploy with the new form, check that "eventsforce-inquiry" sends notifications to the same email as "work-with-me" (Netlify can set notifications per form).
4. Hosting: the page makes no hosting promise. Externally hosted CSS needs long-term hosting, ownership and maintenance terms before it's offered.
5. Review every line marked "Claude draft" or "Claude edit" in `main.html` comments.

## Decisions (newest first)
| Date | Decision | Why | Decided by |
|---|---|---|---|
| Dec 7 | No test-site wording on the services page | Aja's direction | Aja |
| Dec 7 | Home page headshot (with its decorations) instead of aja-kasi | Aja's direction | Aja |
| Dec 7 | One week means the first completed design is ready for review, once all materials and access are in | Aja's definition | Aja |
| Dec 7 | Additional content pages are quoted with the project, not priced per page; the estimator becomes a sitemap builder sent with the inquiry | Pages vary too much in content for one flat price | Claude suggestion Aja approved |
| Dec 7 | $495 starting price | Pricing | Aja |
| Dec 7 | 14 days of design-only support; 50/50 payment: both proposed, marked to confirm | Not final yet | Aja |
| Dec 7 | Separate Netlify form, same destination email | New fields (event and launch dates, estimate) need saving | Aja |
| Dec 7 | `/web-design/eventsforce/` and an "Event websites" group on the services hub | Fits the existing services structure | Claude suggestion Aja approved |
| Dec 7 | Eight sections (problem and proof merged; branding folded into pricing as a feature panel) | Less repetition; branding stays a visible extra | Claude suggestion Aja approved |
| Dec 7 | Signature moments: the sitemap estimator, and the six benefits as numbered pins on real Elevate screens | Aja: "I really like... the interactive sitemap pricing estimator and the annotated visual approach" | Claude suggestion Aja approved |
| Dec 7 | Hero shows both desktop and phone designs from both events | Aja: showcase the strength of the desktop designs as well as mobile | Aja |
| Dec 7 | Event styling stays inside the screens, names and swatches; the page stays in the portfolio's look | Aja's direction | Aja |
| Dec 7 | Photo: aja-kasi | Aja's preference | Aja |

## Log (newest first)
- **Dec 7, phone required (Aja).** Phone is now required ("Please add a phone number.", Claude draft), still needing at least 7 digits. Tested at 1440 and 390.
- **Dec 7, form fields (Aja).** Required: name, email, organization, event name and "Tell me about your event". New optional phone field (`phone`, phone keyboard on mobile; if filled, it needs at least 7 digits). Rows: name and email; phone and organization; event name and event date; launch date and current Eventsforce website. Error messages for the new fields are Claude drafts. Tested at 1440, 390 and 320 with dummy data and sending blocked: each empty required field shows its error, focus moves to the first one, and filled fields clear them.
- **Dec 7, phones (Aja).** Under 768px the handwritten "check out some of my recent Eventsforce re-designs!" note and the color palette circles in each event row are hidden. Tablets and desktop keep both.
- **Dec 7, no per-page price (Aja: "lets do that").** The estimator is now a sitemap builder: "Build your event website" shows the homepage and three registration pages as included ("From $495"), people add content pages and watch the sitemap grow, and the total counts pages, not dollars. "Send me your sitemap" carries the page list into the form. The only prices left on the page are the two "$495" lines. The form's hidden fields are renamed `sitemap-pages` and `sitemap-size` (fine, since the form isn't registered with Netlify yet). New lines are Claude drafts: the builder intro, "quoted with your project", the fine print ("Additional pages are quoted based on their content, and there's no limit on how many you add.") and the Essentials line "Quoted based on your content". On phones the summary rows stack and the page count stays on one line; checked at 1440, 768, 390 and 320.
- **Dec 7, What you get, shorter list (Aja: "more horizontal space to the 1-6 so they can take up less vertical space").** The heading runs across the full grid with the intro under it; below, the annotated visual takes columns 1 to 6 and the six benefits columns 7 to 12 in two columns. Each number sits beside its title and the description runs the full width under both. The list went from about 765px to 456px tall at 1440. Tablets keep two columns under the visual; phones one.
- **Dec 7, hero caption (Aja).** The caption now reads only "Two past events, two very different personalities." and sits right under the screens (the stage was trimmed to the desktop screen's bottom edge), with the pause button beside it and the event buttons below. It is no longer a figcaption, since a figcaption has to come first or last in its figure.
- **Dec 7, recurring-event FAQ (Aja: "needs to be careful with its answer").** New answer (Claude draft from Aja's rule): a new look (branding, colors or imagery) is a complete redesign at new-design pricing; the same look and imagery as last year can be a returning-event refresh at refresh pricing (custom quote).
- **Dec 7, What you get layout (Aja).** The eyebrow, "More than a pretty homepage." and the intro now sit directly above the annotated visual, in the same grid; the six benefits run down the right beside both, centered on them. Tablets and phones stack heading, visual, list as before.
- **Dec 7, handwritten note and hero nudge (Aja).** A handwritten note beside the Examples intro: "check out some of my recent Eventsforce re-designs!" (Aja wrote "Eventbrite"; these are Eventsforce redesigns), with an arrow pointing down at the rows. It writes itself in and the arrow draws after it (the shared ink script, now loaded on this page); on tablets and phones it sits under the intro, right-aligned. The hero lede moved down (about 21px on desktop), so the copy block now sits level with the middle of the screens.
- **Dec 7, problem copy centered (Aja).** The paragraphs beside the slider are centered vertically on the slider (its caption hangs below it on desktop so it doesn't pull the center down; where the text is taller, the slider centers on the text). Stacks as before under 900px.
- **Dec 7, "your website" to "your event site" (Aja asked to consider each).** Changed where it means the client's own event site: the hero ("Your event site should be, too."), Examples ("Your event site should reflect..."), the Process intro, steps 01, 03 and 04, and the FAQ "Can you help write my event site content?". Kept "website" where it names the service or makes a general point ("Eventsforce website design", "Build your event website", "Need more than a website?", "an event website needs to do more than look good", "the registration website"), which also keeps the search wording.
- **Dec 7, showcase reels and buttons (Aja: "show more of the sites... longer recordings or multiple merged together").** Each event row now plays a joined reel with short crossfades: Elevate Together home, keynote, agenda, panelists and sponsorship (34 s desktop, 44 s phone); Endless Horizon home, keynote, band and sponsorship (24 s, 31 s). Each row has a "See the full redesign" button to the case study's finished-site gallery (`#finished`), plus a "Read the case study" link. The sponsorship pages show a staff contact, as they already do on the case studies.
- **Dec 7, round 3 (Aja).**
  - Hero: one stage that switches between Elevate Together and Endless Horizon every 7 seconds while it's in view, with two buttons to pick one (a click stops the auto-switch; the pause button stops it too; reduced motion shows Elevate and never switches). Trimmed copies of both hero reels (`hero-*-svc.mp4`) so neither starts or loops on a blank frame.
  - The problem: eyebrow and "Great event. Generic website?" on one line across the grid; the paragraphs start level with the top of the slider. The caption under the slider is just "Same platform. An entirely different experience."
  - What you get and Process: the intros sit under their headings at lede size (about 21px), in a box as wide as the heading. The fitted version read too big.
  - Benefit 6 description: "Menus, buttons and links styled to match, so attendees always know where they are and where to go next." (Claude draft, Aja asked for one.)
  - Pricing: the branding box sits under the Essentials card and stretches to the estimator's bottom edge (the swatch tile shows only on tablets and phones, where the box is wide). "Need a little extra?" is the last block inside the estimator.
  - Process: the line draws, each number pops in as the line reaches it, then a light runs along the line and each number glows as it passes (every 6 s). On phones a short line draws down between the numbers. "One week" pops in last. The payment line is gone (still in the FAQ, marked to confirm); "Let's get started" is large and centered.
  - FAQ: questions span the middle 8 columns on desktop, centered under the full-width heading.
  - Audit at 1440, 1024, 768, 390, 320: no sideways scroll, no contrast failures, em dashes or orphans; fitted headings on the grid edges.
- **Dec 7, round 2 (Aja's review on her phone).**
  - Hero: each event is now its own pair (desktop with its phone beside it, name underneath), Elevate Together on top and Endless Horizon below, kept apart. The price line is out of the hero (pricing section unchanged).
  - No test-site wording on this page (Aja): removed from the hero caption, the line under the slider and the showcase credit. The collection pages keep their labels.
  - About: the home page headshot with its dots, circles, rule, name tag and entrance animation replaces the photo with Kasi (name tag subtitle in League Spartan, not Space Mono, per the services-page rule).
  - What you get: the intro sits under "More than a pretty homepage." and is fitted to the heading's width. Benefit 6 is now "Cohesive navigation" (its description still says "Keep your existing event management platform and registration functionality.": ask Aja).
  - Examples: the two paragraphs sit under "Different personalities." FAQ: the heading is on top, fitted full width, questions below.
  - Checked at 1440, 1024, 768, 390 and 320: no sideways scroll, fitted text on the grid edges, no contrast failures or em dashes.
- **Dec 7, form overlap on phones (Aja's screenshot).** The form intro ("Let's give your event a little more personality.") was pinned while scrolling; where the form stacks under it (1100px and narrower) the form slid over it. It now scrolls normally there and stays pinned beside the form on desktop. Checked 320 to 1440.
- **Dec 7, first build.** Page built with all eight sections. Hero: fitted headline across the grid, copy and price at left, two desktop reels and two phones overlapping at right. Problem: before/after wipe of the Elevate home page with the test-copy disclosure. Showcase: one row per collection entry. Benefits: numbered pins on the Elevate home page and three registration phones, linked to the list (hover, focus or tap lights the pin). Pricing: package card, sitemap estimator (chips and an "other pages" counter grow the tree; total updates live; "Use this estimate" fills the form), extras list and the event branding panel. Process: four steps with a drawing line. About with the independence note. FAQ (nine), then the form.
  - Checked at 1440, 1024, 768, 390 and 320 in headless Chrome: no sideways scroll, fitted headings on the grid edges, no em dashes, no contrast failures, body copy at 16px. Estimator maths tested ($645 for three pages; counter and reset work). Form: errors beside fields, focus moves to the first one; a failed send shows the error state. Reduced motion: videos don't play, the wipe becomes side by side, the steps show at once. Not tested on a real phone, and the Netlify form only works once deployed.
  - Also: the services hub, every footer and each service page's "Looking for something else?" list link to the page; Beyond the Template ends with "Have an event website that could use a little more personality?" and a link; sitemap and share image added.
