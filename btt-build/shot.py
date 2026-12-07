"""Check a page: full-page screenshots cut into viewable slices, console errors, sideways scroll, small taps.
Usage: .venv/bin/python build-btt/shot.py <page.html> <width>[,<width>...] [--rm]"""
import sys, pathlib, asyncio
from playwright.async_api import async_playwright
from PIL import Image
OUT = pathlib.Path("/private/tmp/claude-501/s/983139157773/scratchpad/shots")
OUT.mkdir(parents=True, exist_ok=True)
page_name, widths = sys.argv[1], [int(w) for w in sys.argv[2].split(",")]
rm = "--rm" in sys.argv
AUDIT = """() => {
  const out = {sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, wide: [], small: []};
  document.querySelectorAll('main *').forEach(e => { const r = e.getBoundingClientRect(); if(r.width && r.right > out.cw + 1 && getComputedStyle(e).position !== 'fixed' && !e.closest('[style*=overflow],.bt-chips,.bt-strip ul,.secnav')) out.wide.push(e.tagName + '.' + e.className + ' ' + Math.round(r.right)); });
  document.querySelectorAll('main a,main button,main input').forEach(e => { const r = e.getBoundingClientRect(); if(r.width && (r.height < 24 || r.width < 24)) out.small.push((e.textContent||e.getAttribute('aria-label')||e.className).trim().slice(0,30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
  out.wide = out.wide.slice(0, 12); out.small = out.small.slice(0, 12); return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        for w in widths:
            ctx = await b.new_context(viewport={"width": w, "height": 900}, device_scale_factor=1, reduced_motion="reduce" if rm else "no-preference")
            pg = await ctx.new_page(); errs = []
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(f"http://localhost:8765/{page_name}", wait_until="networkidle")
            # scroll through so lazy things and reveals run
            h = await pg.evaluate("document.documentElement.scrollHeight")
            for y in range(0, h, 500):
                await pg.evaluate(f"scrollTo(0,{y})"); await pg.wait_for_timeout(120)
            await pg.wait_for_timeout(1500)
            await pg.evaluate("document.querySelectorAll('.rise').forEach(e=>e.classList.add('in'))")
            await pg.evaluate("scrollTo(0,0)"); await pg.wait_for_timeout(600)
            a = await pg.evaluate(AUDIT)
            tag = f"{pathlib.Path(page_name).stem}-{w}{'-rm' if rm else ''}"
            f = OUT / f"{tag}.png"
            await pg.screenshot(path=str(f), full_page=True)
            im = Image.open(f); W, H = im.size; step = int(W * 1.6)
            n = 0
            for y in range(0, H, step):
                im.crop((0, y, W, min(H, y + step))).save(OUT / f"{tag}-{n:02d}.png"); n += 1
            print(tag, "height", H, "slices", n, "| scrollW", a["sw"], "clientW", a["cw"])
            print("  wide:", a["wide"]); print("  small taps:", a["small"]); print("  errors:", errs[:8])
            await ctx.close()
        await b.close()
asyncio.run(main())
