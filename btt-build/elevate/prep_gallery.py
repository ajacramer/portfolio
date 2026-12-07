"""Elevate Together gallery, Dec 7: full pages stitched from viewport shots (map loaded, no 16k repeat) and smooth
scroll reels. Megan Tomlinson's contact card is blurred in the page before capture.
Run from the session folder after capture/ev_stills_embeds.py and capture/smooth_reel.py ev-*:
  .venv/bin/python -I portfolio/btt-build/elevate/prep_gallery.py"""
import pathlib, shutil
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[3]
SRC, REEL, OUT = ROOT / "after/ev-stitched", ROOT / "after/smooth", ROOT / "portfolio/site/images/elevate"
PAGES = ["home", "keynote", "panelists", "agenda", "sponsorship", "membership"]
def save(im, name, q=78): im.convert("RGB").save(OUT / name, "WEBP", quality=q, method=6)
def fit_w(im, w): return im if im.width == w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
sizes = {}
for p in PAGES:
    for w, tw, first_h in ((1440, 1200, 750), (390, 600, 1298)):
        im = fit_w(Image.open(SRC / f"{p}-full-{w}.png").convert("RGB"), tw)
        save(im.crop((0, 0, tw, first_h)), f"g-{p}-{w}-first.webp")
        hs = []
        for i, y in enumerate(range(0, im.height, 1500)):
            t = im.crop((0, y, tw, min(im.height, y + 1500))); save(t, f"g-{p}-{w}-{i}.webp"); hs.append(t.height)
        sizes[f"{p}-{w}"] = hs
        for old in OUT.glob(f"g-{p}-{w}-*.webp"):
            s = old.stem.rsplit("-", 1)[1]
            if s.isdigit() and int(s) >= len(hs): old.unlink()
    src = {"panelists": "panelists-full"}.get(p, f"scroll-{p}")
    for w in (1440, 390):
        shutil.copy(REEL / f"{src}-{w}.mp4", OUT / f"scroll-{p}-{w}.mp4")
    save(fit_w(Image.open(REEL / f"frames/{src}-1440/00000.jpg"), 1280), f"scroll-{p}-1440.webp", 80)
print("tile heights", sizes)
