import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import insrv
from lib import *
TAP = """(()=>{const st=document.createElement('style');st.textContent='.tapdot{position:fixed;z-index:99999;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(238,240,246,.35);box-shadow:0 0 0 2px rgba(238,240,246,.7);pointer-events:none;animation:tapk .55s ease-out forwards}@keyframes tapk{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.4);opacity:0}}';document.head.appendChild(st);
addEventListener('pointerdown',e=>{const d=document.createElement('div');d.className='tapdot';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),700)},true)})()"""
def mk():
    c = Cap(w=390, h=844, dpr=2, mobile=True); c.load(wait=3500); c.pg.evaluate(TAP); return c
def smooth(c, y, ms): c.pg.evaluate(f"(()=>{{const s=scrollY,d={y}-s,t0=performance.now();const f=t=>{{const k=Math.min(1,(t-t0)/{ms}),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;scrollTo(0,s+d*e);if(k<1)requestAnimationFrame(f)}};requestAnimationFrame(f)}})()"); c.wait(ms + 250)
def tap(c, loc, wait=900):
    l = c.pg.locator(loc).locator('visible=true').first; b = l.bounding_box()
    c.pg.mouse.click(b['x'] + b['width']/2, b['y'] + b['height']/2); c.wait(wait)
def to(c, sel, ms=1500, off=110):
    y = c.pg.evaluate(f"(()=>{{const e=document.querySelector('{sel}');return e?e.getBoundingClientRect().top+scrollY-{off}:0}})()"); smooth(c, y, ms)
which = sys.argv[1:]
if 'nav' in which:
    c = mk(); c.rec_start(); c.wait(800)
    tap(c, '[data-go="growth"]', 1300); tap(c, '[data-go="retention"]', 1300); tap(c, '[data-go="history"]', 1300)
    tap(c, '.vf-nav-morebtn', 1000); tap(c, '[data-go="map"]', 1500)
    tap(c, '.vf-nav-morebtn', 1000); tap(c, '[data-go="members"]', 1400)
    tap(c, '[data-go="overview"]', 1200)
    print(c.rec_stop('loop-m-nav', width=390, poster_at=4.6), c.errs); c.close()
if 'v1' in which:
    c = mk(); c.pg.evaluate("document.querySelector('[data-go=\"growth\"]').click()"); c.wait(1200); c.pg.evaluate('scrollTo(0,0)')
    to(c, '#flow', 10); c.wait(300)
    c.rec_start(); c.wait(700)
    for y in ('2024', '2025', '2026'):
        tap(c, f'#flow .vf-chips button:has-text("{y}")', 1500)
    c.pg.evaluate("document.querySelector('[data-go=\"retention\"]').click()"); c.wait(900); c.pg.evaluate('scrollTo(0,0)')
    to(c, '#retention-stats', 1400, 60); c.wait(2200)
    print(c.rec_stop('loop-m-viz1', width=390, poster_at=1.2), c.errs); c.close()
if 'v2' in which:
    c = mk(); c.pg.evaluate("document.querySelector('.vf-nav-morebtn').click()"); c.wait(500); c.pg.evaluate("document.querySelector('[data-go=\"members\"]').click()"); c.wait(1200); c.pg.evaluate('scrollTo(0,0)')
    to(c, '#mix-stream', 10, 150); c.wait(300)
    c.rec_start(); c.wait(700)
    for t in ('Services', 'Attractions', 'Food'):
        tap(c, f'#mix-stream button:has-text("{t}")', 1300)
    c.pg.evaluate("document.querySelector('.vf-nav-morebtn').click()"); c.wait(400); c.pg.evaluate("document.querySelector('[data-go=\"map\"]').click()"); c.wait(900); c.pg.evaluate('scrollTo(0,0)')
    to(c, '#member-map', 900, 120); tap(c, '#member-map .vf-play', 3800)
    print(c.rec_stop('loop-m-viz2', width=390, poster_at=1.5), c.errs); c.close()
