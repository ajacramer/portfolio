"""Web cuts for the Endless Horizon mini case study, from the event 8 (test copy) captures.
Run from the session folder: .venv/bin/python -I portfolio/btt-build/eh/prep_assets.py
Sources (not in the repo): after/eh/ (captures, lossless PNGs in png/), the 2026 annual report PDF.
Writes site/images/eh/ (new files only; the PR 3 files there are left alone) and the share image.
Privacy: colleagues' email addresses on the FAQ are blurred in every FAQ still (positions read from the
test page's mailto links at 1440 and 390). Aja's own address stays (approved). The FAQ scroll recording
is not used, because it can't be blurred cleanly."""
import os, subprocess, pathlib
from PIL import Image, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[3]
SRC, PNG = ROOT / "after/eh", ROOT / "after/eh/png"
OUT = ROOT / "portfolio/site/images/eh"
PDF = pathlib.Path.home() / "Downloads/VF_AnnualReport_9.14.2026.pdf"
OUT.mkdir(exist_ok=True)

def save(im, name, q=82):
    im.convert("RGB").save(OUT / name, "WEBP", quality=q, method=6); return im.size

def fit_w(im, w):
    return im if im.width == w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)

# colleagues' emails on the FAQ (css px, full page). cramer@ (Aja's) is left visible.
MAILS = {1440: [(643.4, 1428.9, 174, 18), (682.5, 1561.3, 174, 18), (498.7, 2493.0, 188, 18), (596.0, 2603.0, 188, 18),
                (498.7, 2985.6, 188, 18), (848.2, 2985.6, 174, 18), (756.6, 3202.6, 188, 18), (498.7, 3225.0, 174, 18)],
         390: [(19.2, 1835.6, 174, 18), (19.2, 2037.9, 174, 18), (19.2, 3339.9, 188, 18), (170.8, 3497.4, 188, 18),
               (19.2, 4008.6, 188, 18), (19.2, 4031.0, 174, 18), (19.2, 4306.7, 188, 18), (19.2, 4329.1, 174, 18)]}

def full(page, w):
    im = Image.open(PNG / f"eh-{page}-full-{w}.png").convert("RGB")
    if page == "faq":
        k = im.width / w
        for x, y, bw, bh in MAILS[w]:
            box = tuple(round(v) for v in (x * k - 4, y * k - 2, (x + bw) * k + 4, (y + bh) * k + 2))
            im.paste(im.crop(box).filter(ImageFilter.GaussianBlur(9 * k / 2)), box[:2])
    return im

def ff(src, dst, crf=28, ss=0):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(ss), "-i", str(src), "-an", "-c:v", "libx264", "-crf", str(crf), "-preset", "slow",
                    "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(OUT / dst)], check=True)

PAGES = ["home", "keynote", "band", "sponsorship", "faq"]

# IV. grid overlay stills (1440 at 1600 wide; 390 as captured)
for p in PAGES:
    for s in ("off", "on"):
        save(fit_w(Image.open(PNG / f"eh-grid-{s}-{p}-1440.png"), 1600), f"x-grid-{s}-{p}-1440.webp")
for p in ("home", "sponsorship"):
    for s in ("off", "on"):
        save(Image.open(PNG / f"eh-grid-{s}-{p}-390.png"), f"x-grid-{s}-{p}-390.webp")

# V and VI. crops from the full pages (png is 2x; boxes are css px)
def crop(page, box, name, w=None):
    im = full(page, 1440); k = im.width / 1440
    c = im.crop(tuple(round(v * k) for v in box)); save(fit_w(c, w) if w else c, name)
crop("faq", (250, 350, 1200, 960), "x-faq-marker.webp")
def crop390(page, box, name):
    im = full(page, 390); k = im.width / 390; save(im.crop(tuple(round(v * k) for v in box)), name)
crop390("faq", (0, 300, 390, 720), "x-faq-marker-390.webp")      # V, phone view (no colleague emails in this box)
crop390("band", (0, 1790, 390, 2045), "x-band-nums-390.webp")
crop390("sponsorship", (0, 320, 390, 425), "x-price-1-390.webp")
if os.environ.get("ONLY") == "v390": raise SystemExit("phone crops done")
crop("band", (255, 1910, 1185, 2230), "x-band-nums.webp")
crop("home", (255, 895, 1185, 1085), "x-countdown.webp")
for i in (1, 2, 3):
    save(Image.open(PNG / f"eh-detail-price-{i}.png"), f"x-price-{i}.webp")

# V. annual report crops (rendered from the PDF at 300 dpi)
try:
    import pymupdf as fitz
except ImportError:
    import fitz
doc = fitz.open(PDF)
for pg, clip, name in ((19, (560, 120, 1000, 440), "x-ar-301.webp"), (9, (0, 415, 513, 556), "x-ar-25.webp")):
    pix = doc[pg].get_pixmap(dpi=300, clip=fitz.Rect(*clip)); tmp = OUT / "_ar.png"; pix.save(tmp)
    save(fit_w(Image.open(tmp), 1200), name); tmp.unlink()

# VII. registration: the step-to-step reel, three phone first screens, the timer states
ff(SRC / "eh-reg-journey-1440.mp4", "x-reg-journey-1440.mp4", 26, 1.7)  # the first 1.7 s is the blank page loading
save(Image.open(SRC / "eh-reg-journey-1440.webp"), "x-reg-journey-1440.webp")
for n in ("1-tickets", "3-attendee", "6-checkout", "4-attendee-errors"):
    save(Image.open(PNG / f"eh-reg-{n}-390.png").crop((0, 0, 780, 1688)), f"x-reg-{n}-390.webp")
for n in ("0-start", "1-urgent", "2-timesup"):
    save(fit_w(Image.open(PNG / f"eh-timer-{n}-1440.png"), 1600), f"x-timer-{n}-1440.webp")
    save(Image.open(PNG / f"eh-timer-{n}-390.png"), f"x-timer-{n}-390.webp")
ff(SRC / "eh-timer-urgent-1440.mp4", "x-timer-urgent-1440.mp4", 26)
save(Image.open(SRC / "eh-timer-urgent-1440.webp"), "x-timer-urgent-1440.webp")

# VIII. gallery: first screens, full pages tiled under 1600 px, scroll recordings (not the FAQ's)
sizes = {}
for p in PAGES:
    for w, tw, first_h in ((1440, 1200, 750), (390, 600, 1298)):
        im = fit_w(full(p, w), tw)
        save(im.crop((0, 0, tw, first_h)), f"x-g-{p}-{w}-first.webp")
        hs = []
        for i, y in enumerate(range(0, im.height, 1500)):
            t = im.crop((0, y, tw, min(im.height, y + 1500))); save(t, f"x-g-{p}-{w}-{i}.webp"); hs.append(t.height)
        sizes[f"{p}-{w}"] = hs
    if p != "faq":
        for w in (1440, 390):
            ff(SRC / f"eh-{p}-scroll-{w}.mp4", f"x-scroll-{p}-{w}.mp4")
        save(Image.open(SRC / f"eh-{p}-scroll-1440.webp"), f"x-scroll-{p}-1440.webp")
print("tile heights", sizes)

# share image: the home fold, 1200 x 630
im = Image.open(PNG / "eh-home-fold-1440.png").convert("RGB"); k = im.width / 1440
im = im.crop((0, round(60 * k), im.width, round(60 * k + im.width * 630 / 1200))).resize((1200, 630), Image.LANCZOS)
(ROOT / "portfolio/site/images/share").mkdir(exist_ok=True)
im.save(ROOT / "portfolio/site/images/share/share-endless-horizon.jpg", quality=86)
print("done")
