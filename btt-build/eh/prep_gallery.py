"""Endless Horizon gallery, Dec 7: full pages (now with the map and YouTube embeds loaded) and smooth scroll reels.
Run from the session folder after capture/eh_stills_embeds.py and capture/smooth_reel.py eh-*:
  .venv/bin/python -I portfolio/btt-build/eh/prep_gallery.py
Privacy: colleagues' FAQ email addresses are blurred in the page before capture (Aja's own stays, approved)."""
import pathlib, shutil
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[3]
PNG, REEL, OUT = ROOT / "after/eh/png", ROOT / "after/smooth", ROOT / "portfolio/site/images/eh"
PAGES = ["home", "keynote", "band", "sponsorship", "faq"]
def save(im, name, q=82): im.convert("RGB").save(OUT / name, "WEBP", quality=q, method=6)
def fit_w(im, w): return im if im.width == w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
sizes = {}
for p in PAGES:
    for w, tw, first_h in ((1440, 1200, 750), (390, 600, 1298)):
        im = fit_w(Image.open(PNG / f"eh-{p}-full-{w}.png").convert("RGB"), tw)
        save(im.crop((0, 0, tw, first_h)), f"x-g-{p}-{w}-first.webp")
        hs = []
        for i, y in enumerate(range(0, im.height, 1500)):
            t = im.crop((0, y, tw, min(im.height, y + 1500))); save(t, f"x-g-{p}-{w}-{i}.webp"); hs.append(t.height)
        sizes[f"{p}-{w}"] = hs
        for old in OUT.glob(f"x-g-{p}-{w}-*.webp"):  # drop leftover pieces from a longer earlier capture
            s = old.stem.rsplit("-", 1)[1]
            if s.isdigit() and int(s) >= len(hs): old.unlink()
    for w in (1440, 390):
        shutil.copy(REEL / f"eh-scroll-{p}-{w}.mp4", OUT / f"x-scroll-{p}-{w}.mp4")
    save(fit_w(Image.open(REEL / f"frames/eh-scroll-{p}-1440/00000.jpg"), 1280), f"x-scroll-{p}-1440.webp")
print("tile heights", sizes)
