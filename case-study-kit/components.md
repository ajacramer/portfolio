# Components

Every building block on `site/membership-dashboard.html`, the reference page. Copy the markup from the reference page itself (search for the class or the `/*TAG*/` named here); the skeletons below show the structure and the hooks.

CSS lives in the page's inline `<style>`; scripts are inline `<script>/*TAG*/…</script>` blocks near the end of `<body>`. When a component isn't used, delete its markup, its CSS and its script. Shared pieces every page keeps: the grid pass (`data-fit`, `data-track`), `.rise` reveal, the section nav (built from `data-nav`), `/*GLV*/` (plays `video.glv` loops when visible), `/*HWARR*/` (handwritten arrows) and `/*REEL*/`.

Colors are custom properties: `--paper` #E7E3F1, `--ink` #14132A, `--sun` lilac, `--teal`, `--teal-text`, `--muted`. Sections with `class="decisions"` sit on blue (#134B70) and re-map `--teal-text` to #8FC3CF and `--sun-text` to #CDBCFF for small text.

---

## Section shell

```html
<section class="sec [decisions]" data-nav="Nav label" aria-labelledby="sNN">
  <div class="wrap">
    <div class="cols head-row head-stack rise">
      <div class="sec-head">
        <p class="label" data-track="#sNN">Small label</p>
        <h2 data-fit="28,80" id="sNN">First part <span class="spot">lilac second part</span></h2>
      </div>
      <div class="copy"><p>Intro…</p></div>
    </div>
    …component…
  </div>
</section>
```

- `data-nav` makes the section nav link. Keep labels short (one or two words).
- `data-fit="28,80"` fits the heading to the grid; `"28,80,2"` forces two lines. Wrap the part that must stay on line one in `<span class="fw">`.
- Drop `data-track` if the stretched label spacing looks too airy.
- Alternate `decisions` (blue) with plain (navy) sections for rhythm.

## hero

`<section class="intro">`: back link `a.back`, `p.kicker` (tracked to the H1), `h1[data-fit="40,120"]` with one `spot` word, `p.subhead`, `div.glance` (three `div`s: `span.gk` + `p` for The brief / What I did / The result), `div.gcta` (two `a.btn`), then `div.hero-art` with `div.ovart.devices` (laptop `.dv-laptop` with a `video` and the `button.reelbtn` pause, phone `.dv-phone` with a `video`) and `div.hero-meta` (`ul.gchips`, `p.concept` context line, `p.concept.disclaim` sample-data note). Script: `/*REEL*/`. The devices are centered vertically against the left column on desktop and sit right under the buttons on phones.

## cols alt (half-column story sections)

```html
<div class="cols alt [alt-r] rise">
  <div class="copy"><div class="sec-head">…label + h2…</div><p>…</p></div>
  <figure>…visual…</figure>
</div>
```

`alt-r` puts the visual on the left. Used for the first story sections.

## todo (before checklist with a drawn X)

`div.todo[data-todo]` with a `.todo-before` card (heading + `ul` of manual steps + `svg.todo-x` with four paths `x1`, `x1 xg`, `x2`, `x2 xg`) and a `.todo-now` card that appears afterwards. Script: `/*TODO*/`. The X is sized by JS (`sizeX`) and drawn as two bowed pen strokes, each with a thin second line for a marker feel; it waits for the card to be in view.

## statement

`<p class="statement">Line one. <span>Line two in lilac.</span></p>`. Big pull line. Fine above or below a visual.

## path (vertical stepper)

`ol.path` with `li` steps (`h3` "Step n: …" + `p`). Script: `/*PATH*/`. Autoplays once when in view and stretches to the column height.

## copy-2col

`div.copy.copy-2col` on a 12-column grid: paragraphs 1 to 2 on columns 1 to 6, the rest on 8 to 12. Only for short intros; Aja prefers one column spanning the heading's width for closing copy (`res-copy1`).

## pages-row (reel synced to a list)

```html
<div class="cols alt alt-r rise pages-row">
  <div class="copy"><h3 class="subh">…</h3>
    <ol class="pagelist" id="pagelist"><li data-t="0"><b>Page</b><span>Question it answers</span></li>…</ol>
  </div>
  <figure class="pages-fig"><div class="browser">…<video data-sync="pagelist" …></video></div></figure>
</div>
```

`data-t` = the second in the reel where that page starts. Script: `/*PAGESYNC*/` highlights the row as the reel plays and seeks on click. Phones: heading, then the reel, then the list as a swipeable strip (scroll-snap); swiping jumps the reel.

## hn-side (handwritten side note with arrow)

```html
<p class="hn hn-side" aria-hidden="true"><span>Note in her words.</span>
  <i class="hn-arrow" data-arrow-to="#target-id"><svg class="ln" viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M2 21 C 30 21, 42 10, 100 10" vector-effect="non-scaling-stroke"/></svg><svg class="hd" viewBox="0 0 12 16"><path d="M2 2 L11 8 L2 14"/></svg></i></p>
```

Goes at the end of the `.copy` beside a visual. Script: `/*ARROWTO*/` stretches the arrow so its head stops 18 px before the target. Hidden on phones.

## xs-notes (notes under a visual)

`div.xs-notes` (add `xs-notes-map` / `xs-notes-mid` to place the arrow tip) holding `p.hn.hn-ul` notes whose arrow points up. `/*TIPAT*/` centers a note's arrow tip on a circle. Hidden on phones in Experiments.

## xs (numbered experiments that autoplay)

```html
<div class="xs rise" data-xs>
  <button type="button" class="xps-pp" aria-pressed="false"><span class="pp-pause">Pause</span><span class="pp-play">Play</span> the walkthrough</button>
  <div class="xs-steps" role="tablist" aria-label="…">
    <button type="button" role="tab" class="xs-step" aria-selected="false" aria-controls="xsp0" id="xst0"><i class="xs-trk" aria-hidden="true"><i></i></i><b>01</b><span>Title</span></button>…
  </div>
  <div class="xs-panels">
    <div class="xs-p" role="tabpanel" id="xsp0" aria-labelledby="xst0">
      <div class="xs-copy"><p class="xs-n">Experiment 01</p><h3>Title</h3><div class="copy"><p>…</p></div></div>
      <div class="xs-vis"><figure class="notefig"><div class="browser"><div class="bar"><i></i><i></i><i></i><span>Label</span></div><div class="shot"><video class="xps-v" muted playsinline preload="none" poster="…" aria-label="…"><source src="…" type="video/mp4"></video></div></div>…xs-notes…</figure></div>
    </div>…
  </div>
</div>
```

Script: `/*XS*/`. Steps across the top with a filling progress line; one panel at a time (all stacked in one grid cell, so the tallest sets the height); copy columns 1 to 4, visual 5 to 12, every visual in the same 16:10 frame. Advances when the reel ends (cap 12 s, 6 s without video), pauses off screen, stops on click or arrow keys. Phones: steps show numbers only; panels become a swipe carousel (86% cards, next one peeking, others dimmed); swiping stops autoplay and picks that step.

Closing beat after the steps (`div.xs-cut`): a `statement`, `h3.subh` "A few things that didn't make the cut", `ul.cuts.cuts4` of four `li` (`h4` + `p`), and `p.xs-close`.

## ds (tabbed steps that rotate slowly)

Same markup idea as `xs` with `div.ds[data-ds]`, `div.xs-steps.ds-steps`, `div.ds-panels`, `div.ds-p` (`.ds-copy` 1 to 4 + `.ds-vis` 5 to 12). Script: `/*DS*/` (handles every `[data-ds]` on the page). 8 s per step, or the reel's length capped at 14 s; every video in the active step plays. Used for Visual design (Color, Typography, Grid, Motion) and Mobile (`.mob`).

Visuals used inside:
- `ul.ds-swatches`: tall swatches (`li style="--c:#hex"` with `i`, `b` name, `span` role). Phones: a list.
- `div.ds-type`: type specimen rows (`.dt-row` with `.dt-s` sample + `.dt-m` meta), using the project's real fonts.
- `figure.ds-fig` with a `browser` reel.
- `.mob`: two `div.dv-phone` reels on a 6-column inner grid (3 columns each); the whole block centered on columns 2 to 11.

## rules (field-guide list that ticks off)

`ul.rules[data-rules]` of `li` with `span.rl` (label), `span.rt` (the rule, quoted from her design field guide) and `svg.rk` (a check). Script: `/*AI*/`. Cards slide in, then a highlight moves down the list and each check draws.

## cycle (circular process)

```html
<div class="cycle rise" data-cycle>
  <svg class="cy-svg" aria-hidden="true">…marker #cyArr, circle.cy-ring, g.cy-segs, circle.cy-dot…</svg>
  <svg class="cy-mini" viewBox="0 0 160 160" aria-hidden="true">…four .mn nodes and arcs (phones only)…</svg>
  <p class="statement cy-quote">Quote line one. <span>Line two.</span></p>
  <div class="cy-core" aria-hidden="true"><span class="cy-k cy-k-me">I lead</span><span class="cy-k cy-k-we">Me + Claude</span></div>
  <ol class="cy-steps"><li class="cy-me cy-p0" style="--i:0"><span class="cy-n">01 · Stage</span><h4>…</h4><p>…</p></li>…(cy-we for shared steps)</ol>
</div>
```

Script: `/*AI*/`. Desktop: four cards round a ring (top, right, bottom, left), dashed arrows round the ring, a glowing dot that keeps circling, the quote in the middle, the key bottom left. The ring size is computed from the side cards so it stays a circle. Phones: the small loop diagram with the active node lit, a card carousel that advances every 4.5 s and loops, then the quote centered and sized to the full width.

## res (closing invitation)

Head-stack heading as the invitation ("Go ahead. Play with the numbers."), `div.copy.res-copy1` (one column on columns 1 to 8), then `div.res-grid`: `.res-vis` (columns 1 to 7, a reel of someone trying the thing, linked to the demo) and `.res-try` (8 to 12: copy, `div.gcta` button, `p.concept` sample-data note). Then `dl.credits` (four `div`s of `dt` + `dd`; on phones Year sits top right and Development bottom right).

## browser frame

`div.browser > div.bar (i i i span[label]) + div.shot > video|img`. 16:10. Leave the label empty to hide it.
