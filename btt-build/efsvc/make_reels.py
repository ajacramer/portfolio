"""Longer showcase reels for the Eventsforce services page: several page scrolls per event, joined with short crossfades.
Run from the portfolio folder: python3 btt-build/efsvc/make_reels.py  (needs ffmpeg)
Sources are the case studies' own web cuts in site/images/elevate/ and site/images/eh/.
The Endless Horizon FAQ scroll is never used (colleagues' email addresses).
Writes site/images/btt/svc-<event>-<1440|390>.mp4 and a poster .jpg of the first frame."""
import subprocess, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2] / "site/images"
X = 0.5      # crossfade, seconds
START = 1.0  # skip most of the still moment each recording opens with
SETS = {
  "elevate": ("elevate", "scroll-{}-{}.mp4", [("home", 11, 14), ("keynote", 7.2, 9), ("agenda", 7.9, 9), ("panelists", 9, 10), ("sponsorship", 6, 9)]),
  "eh": ("eh", "x-scroll-{}-{}.mp4", [("home", 8.5, 9), ("keynote", 5.4, 6.5), ("band", 7.3, 7.6), ("sponsorship", 8.1, 13.8)]),
}
for name, (folder, pat, pages) in SETS.items():
    for w in (1440, 390):
        ins, durs = [], []
        for page, end_d, end_m in pages:
            end = end_d if w == 1440 else end_m
            ins += ["-ss", str(START), "-t", str(round(end - START, 2)), "-i", str(ROOT / folder / pat.format(page, w))]
            durs.append(end - START)
        f, prev, off = [], "[0:v]", 0
        for i in range(len(durs)): f.append(f"[{i}:v]fps=30,format=yuv420p,setpts=PTS-STARTPTS[v{i}]")
        prev = "[v0]"; off = durs[0] - X
        for i in range(1, len(durs)):
            out = f"[x{i}]"; f.append(f"{prev}[v{i}]xfade=transition=fade:duration={X}:offset={round(off,3)}{out}"); prev = out; off += durs[i] - X
        dst = ROOT / "btt" / f"svc-{name}-{w}.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(f), "-map", prev, "-an", "-c:v", "libx264", "-crf", "27" if w == 1440 else "28",
                        "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(dst)], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(dst), "-frames:v", "1", "-q:v", "3", str(dst.with_suffix(".jpg"))], check=True)
        print(dst.name, round(off + X, 1), "s")
