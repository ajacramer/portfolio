"""Viewport shots at section anchors (zones need real scrolling). Usage: vshot.py page.html width sel1,sel2,... [offset]"""
import sys,asyncio
from playwright.async_api import async_playwright
O="/private/tmp/claude-501/s/983139157773/scratchpad/shots/"
async def main():
    pg_, w, sels = sys.argv[1], int(sys.argv[2]), sys.argv[3].split(",")
    off = int(sys.argv[4]) if len(sys.argv)>4 else 0
    async with async_playwright() as p:
        b=await p.chromium.launch(channel="chrome"); ctx=await b.new_context(viewport={"width":w,"height":900 if w>500 else 844})
        pg=await ctx.new_page(); await pg.goto("http://localhost:8765/"+pg_,wait_until="networkidle")
        for i,s in enumerate(sels):
            await pg.evaluate(f"(()=>{{const e=document.querySelector('{s}');scrollTo(0,e.getBoundingClientRect().top+scrollY-120+{off})}})()")
            await pg.wait_for_timeout(2500)
            await pg.screenshot(path=O+f"v-{w}-{i}.png"); print(O+f"v-{w}-{i}.png", s)
        await b.close()
asyncio.run(main())
