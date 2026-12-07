"""Dec 7 recuts for elevate-together.html (Aja's review). Run from the session folder:
.venv/bin/python portfolio/btt-build/elevate/prep_dec7.py
- Hero rounds: only the page frame of each comparison sheet (no "Round 2, 1440" label); the third slot is the final design.
- Arches: one 600 x 750 frame each, cropped so every arch is the same width with its top at the same height."""
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
O = "portfolio/site/images/elevate/"
def save(im, name, q=82): im.save(O + name + ".webp", quality=q); print(name, im.size)
for n, f in [(1, "r1-before-after"), (2, "r2-vs-r1")]:
    save(Image.open(f"design/home/{f}.png").convert("RGB").crop((740, 60, 1440, 498)), f"round-{n}")
save(Image.open("after/a01-home-fold-1440.webp").convert("RGB").resize((700, 438), Image.LANCZOS), "round-final")
# arch outline in CSS px of the 1440 captures (x0, x1, top); sources are 2x
A = {"hero": ("after/a02-home-full-1440.webp", 732, 1257, 128),
     "keynote": ("after/a04-keynote-full-1440.webp", 182, 622, 800),
     "doorway": ("after/a02-home-full-1440.webp", 182, 708, 2330),
     "portrait": ("after/a04-panelists-full-1440.webp", 182, 622, 925)}
for name, (f, x0, x1, top) in A.items():
    w = x1 - x0; pad = round(w * .05); cw = w + 2 * pad; ch = round(cw * 1.25)
    box = (x0 - pad, top - pad, x1 + pad, top - pad + ch)
    im = Image.open(f).convert("RGB").crop(tuple(v * 2 for v in box)).resize((600, 750), Image.LANCZOS)
    save(im, f"arch-{name}")
