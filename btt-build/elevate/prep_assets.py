"""Web cuts for elevate-together.html, from the raw captures in the session folder (not in the repo).
Run from the session folder: .venv/bin/python portfolio/btt-build/elevate/prep_assets.py
Crops are in CSS px of the 1440 captures (sources are 2x)."""
from PIL import Image, ImageFilter
import os
Image.MAX_IMAGE_PIXELS = None
O = "portfolio/site/images/elevate/"
def load(f): return Image.open(f).convert("RGB")
def save(im, name, w=None, q=80):
    if w and im.size[0] > w: im = im.resize((w, round(im.size[1] * w / im.size[0])), Image.LANCZOS)
    im.save(O + name + ".webp", quality=q); print(name, im.size)
def css(f, box, k=2): return load(f).crop(tuple(v * k for v in box))
# I. opening poster (last frame) handled by ffmpeg below
# II. moodboard: brand emails already cropped (no contact block) in images/btt; banner
save(load("brand-source/oldEFbanner.png"), "banner", 1440, 88)
save(load("design/font-compare.png"), "font-compare", 1300)
save(load("design/ref-headline.png"), "ref-headline", 700, 88)
save(load("design/ref-sans.png"), "ref-sans", 580, 88)
# wordmark crop with room around the ink; lines drawn in HTML at columns 2 and 6
save(css("after/a01-home-fold-1440.webp", (120, 90, 770, 420)), "wordmark", 1300)
# decomposition layers, from the real files only
b = load("brand-source/oldEFbanner.png")
save(b.crop((0, 0, 610, 120)), "dc-left", 610, 85); save(b.crop((830, 0, 1440, 120)), "dc-right", 610, 85)
save(b.crop((610, 0, 830, 120)), "dc-word", 440, 90)
e1 = load("brand-source/Email 1.png")
save(e1.crop((110, 240, 700, 760)), "dc-photo", 700, 85)   # the estate photo, as it appears in the invitation
save(load("after/a01-home-fold-1440.webp"), "dc-hero", 1600, 82)
# iterations strip: hero rounds 1 to 3
for n, f in [(1, "r1-before-after"), (2, "r2-vs-r1"), (3, "r3-vs-r2")]:
    save(load(f"design/home/{f}.png").crop((715, 30, 1450, 520)), f"round-{n}", 735)
# III arch system
save(e1.crop((170, 330, 650, 600)), "arch-source", 700)
save(css("after/a02-home-full-1440.webp", (700, 40, 1290, 760)), "arch-hero", 600)
save(css("after/a04-keynote-full-1440.webp", (150, 760, 720, 1330)), "arch-keynote", 600)
save(css("after/a02-home-full-1440.webp", (180, 2430, 700, 2960)), "arch-doorway", 600)
save(css("after/a04-panelists-full-1440.webp", (170, 900, 640, 1520)), "arch-portrait", 600)
# vine / deep sage options (iterations) and final
for k in ["A", "B", "C", "final"]:
    save(load(f"design/darkmock/{k}-countdown-1440.png"), f"dark-{k.lower()}", 900)
# speakers before
save(css("before/b04-panelists-full-1440.webp", (0, 280, 1440, 1180)), "panelists-before", 1440)
# honors: years lead (r12), condensed serif (r14), serif (r14b), final (Archivo caps)
save(css("design/shots/r12/r12-keynote-full-1440.webp", (60, 1440, 1380, 2070)), "honors-1", 1320)
save(css("design/shots/r14/r14-keynote-full-1440.webp", (60, 1440, 1380, 2330)), "honors-2", 1320)
save(css("design/shots/r14b/r14b-keynote-full-1440.webp", (60, 1440, 1380, 2330)), "honors-3", 1320)
save(css("after/a04-keynote-full-1440.webp", (60, 1440, 1380, 2330)), "honors-final", 1320)
# IV schedule
save(css("before/b04-agenda-full-1440.webp", (300, 300, 1140, 1020)), "agenda-before", 840)
save(css("after/a02-home-full-1440.webp", (100, 3020, 1340, 3340)), "home-arc", 1600)
save(css("before/b04-sponsorship-full-1440.webp", (200, 330, 1240, 1300)), "spons-before", 1040)
save(css("after/a04-sponsorship-full-1440.webp", (130, 820, 1310, 1560)), "spons-after", 1600)
save(load("after/a07-sponsorship-full-390.webp").crop((0, 1150, 780, 3560)), "spons-after-390", 780)
w = load("design/sponsorship-waterfall-frames.jpg"); W, H = w.size
for i, (x, y) in enumerate([(0, 0), (W // 2, 0), (0, H // 2), (W // 2, H // 2)]):
    save(w.crop((x, y, x + W // 2, y + H // 2)), f"timing-{i+1}", 724)
# V grid stills and detail crops
for n in ["e-grid-off-1440", "e-grid-on-1440", "e-grid-off-390", "e-grid-on-390"]:
    save(load(f"after/elevate/{n}.webp"), n.replace("e-", ""), 1600)
for n in ["badge", "ring", "countdown", "price", "foliage"]:
    save(load(f"after/elevate/e-detail-{n}.webp"), "detail-" + n, 900)
bo = load("design/badge-options.jpg"); bw = bo.size[0] // 5
save(bo, "badge-options", 1600)
save(css("before/b02-home-full-1440.webp", (520, 2040, 920, 2250)), "countdown-before", 800)
# VI registration pairs (dummy attendee only)
for st, f in [("1", "1-tickets"), ("2", "5-attendee-filled"), ("3", "6-checkout")]:
    for wdt in ("1440", "390"):
        bb = load(f"before/b12-reg-{f}-{wdt}.webp"); aa = load(f"after/a12-reg-{f}-{wdt}.webp")
        # same frame for both: crop each to the first screen
        hh = 1800 if wdt == "1440" else 1688
        save(bb.crop((0, 0, bb.size[0], min(hh, bb.size[1]))), f"reg{st}-before-{wdt}", 1440 if wdt == "1440" else 780)
        save(aa.crop((0, 0, aa.size[0], min(hh, aa.size[1]))), f"reg{st}-after-{wdt}", 1440 if wdt == "1440" else 780)
save(load("before/b08-menu-open-390.webp"), "menu-before", 780); save(load("after/a08-menu-open-390.webp"), "menu-after", 780)
# VII gallery: first screens and full pages tiled under 1600 px; the colleague's contact block on home is blurred
pages = ["home", "keynote", "panelists", "agenda", "sponsorship", "membership"]
for p in pages:
    for wdt, src, tw in (("1440", f"after/a0{2 if p=='home' else 4}-{p}-full-1440.webp", 1200), ("390", f"after/a07-{p}-full-390.webp", 600)):
        im = load(src); W0 = im.size[0]
        if p == "home":
            # contact card (Megan Tomlinson) blurred
            if wdt == "1440":
                bx = tuple(v * 2 for v in (744, 5148, 1260, 5508)); reg = im.crop(bx).filter(ImageFilter.GaussianBlur(18)); im.paste(reg, bx)
        im = im.resize((tw, round(im.size[1] * tw / W0)), Image.LANCZOS)
        fh = round(tw * (900 / 1440) if wdt == "1440" else tw * 844 / 390)
        save(im.crop((0, 0, tw, min(fh, im.size[1]))), f"g-{p}-{wdt}-first", tw)
        n = 0
        for y in range(0, im.size[1], 1500):
            im.crop((0, y, tw, min(im.size[1], y + 1500))).save(O + f"g-{p}-{wdt}-{n}.webp", quality=74); n += 1
        print(p, wdt, "tiles", n, im.size)
