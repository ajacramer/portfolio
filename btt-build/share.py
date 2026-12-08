"""Share cards (1200 x 630) in the portfolio's house style: navy grid, the "Aja Cramer" mark, the title with a lilac rule,
the device composite on the right, aja-design.com. Needs the local server on :8765 (serving site/).
Usage (from the session folder): .venv/bin/python portfolio/btt-build/share.py"""
import asyncio, pathlib
from playwright.async_api import async_playwright
SITE = pathlib.Path(__file__).resolve().parents[1] / "site"
CARDS = [  # out file, title (line breaks as <br>), cover layers (laptop and phone composites in site/images)
    ("share-beyond-the-template.jpg", "Beyond the<br>Template", ["cover-btt.webp"]),
    ("share-elevate-together.jpg", "Elevate<br>Together", ["cover-btt-0.webp"]),
    ("share-endless-horizon.jpg", "Endless<br>Horizon", ["cover-eh.webp"]),
    ("share-eventsforce.jpg", "Eventsforce<br>Website Design", ["cover-btt.webp"]),
]
import sys
if len(sys.argv) > 1:  # only the named cards, e.g. share.py share-eventsforce.jpg
    CARDS = [c for c in CARDS if c[0] in sys.argv[1:]]
HTML = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'League Spartan';src:url(/fonts/league-spartan.woff2) format('woff2');font-weight:100 900}
@font-face{font-family:'Instrument Sans';src:url(/fonts/instrument-sans.woff2) format('woff2');font-weight:400 700}
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{background:#201E43;background-image:linear-gradient(rgba(182,156,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(182,156,255,.07) 1px,transparent 1px);background-size:40px 40px;color:#E7E3F1;position:relative;font-family:'Instrument Sans',sans-serif}
.logo{position:absolute;left:60px;top:50px;font:800 40px/1 'League Spartan';letter-spacing:-.02em}
.logo i{display:inline-block;width:12px;height:12px;border-radius:50%;background:#B69CFF;margin-left:3px;transform:translateY(4px)}
h1{position:absolute;left:60px;top:50%;transform:translateY(-50%);margin:0;font:700 62px/1.08 'League Spartan';letter-spacing:-.02em;width:420px}
h1::after{content:"";display:block;width:62px;height:6px;border-radius:3px;background:#B69CFF;margin-top:22px}
.url{position:absolute;left:60px;bottom:46px;font:500 22px/1 'Instrument Sans'}
.dev{position:absolute;right:0;top:70px;width:800px;height:500px}
.dev img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
</style></head><body><div class="logo">Aja Cramer<i></i></div><h1>TITLE</h1><div class="url">aja-design.com</div><div class="dev">IMGS</div></body></html>"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="chrome")
        pg = await (await b.new_context(viewport={"width": 1200, "height": 630})).new_page()
        for out, title, imgs in CARDS:
            await pg.goto("http://localhost:8765/robots.txt")
            await pg.set_content(HTML.replace("TITLE", title).replace("IMGS", "".join(f'<img src="/images/{i}">' for i in imgs)))
            await pg.evaluate("document.fonts.ready"); await pg.wait_for_load_state("networkidle"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=str(SITE / "images/share" / out), type="jpeg", quality=88)
            print("wrote", out)
        await b.close()
asyncio.run(main())
