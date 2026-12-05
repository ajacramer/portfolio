import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import insrv
from lib import *
c = Cap(dpr=1); c.load(wait=3500); cursor(c); c.pg.mouse.move(1430, 890)
c.pg.add_style_tag(content='.vf-side{visibility:hidden!important}')
def crop_of(sel, pad=16):
    cl = c.clip_around(sel, pad=pad); w = int(cl['width']) // 2 * 2; h = int(round(w / 1.6)) // 2 * 2
    return f"{w}:{h}:{int(cl['x'])}:{int(cl['y'])}"
res = {}
# 01: count-up and gauge fill on load
crop = crop_of('#hero', 0)
c.rec_start(); c.pg.reload(wait_until='load'); cursor(c); c.pg.add_style_tag(content='.vf-side{visibility:hidden!important}')
c.pg.wait_for_function("document.documentElement.classList.contains('dash-ready')"); c.wait(4800)
res['xp-count'] = c.rec_stop('xp-count', crop=crop, poster_at=4.5)
# 04: streamgraph picking types
c.go('members', 1500)
c.pg.evaluate("document.querySelector('#mix-stream').scrollIntoView({block:'center'})"); c.wait(700)
crop = crop_of('.vf-mem-stream', 8); c.rec_start(); c.wait(500)
for i in (1, 3, 0, 2):
    b = c.pg.locator('#mix-stream button').nth(i).bounding_box(); glide(c, b['x'] + 25, b['y'] + 12, 350); c.pg.mouse.down(); c.pg.mouse.up(); c.wait(1300)
b = c.pg.locator('#mix-stream button[aria-pressed=true]').first.bounding_box(); glide(c, b['x'] + 25, b['y'] + 12, 300); c.pg.mouse.down(); c.pg.mouse.up(); c.wait(900)
res['xp-stream'] = c.rec_stop('xp-stream', crop=crop, poster_at=2.2)
# 06: long view, hover along the annotated line
c.go('history', 1500); c.pg.evaluate('scrollTo(0,0)'); c.wait(400)
c.pg.evaluate("document.querySelector('#long-chart').scrollIntoView({block:'center'})"); c.wait(900)
crop = crop_of('#long-chart', 30); x, y, w, h = c.box('#long-chart')
c.rec_start(); c.wait(400)
glide(c, x + w * .05, y + h * .55, 300); glide(c, x + w * .42, y + h * .45, 1500); c.wait(500); glide(c, x + w * .62, y + h * .55, 900); c.wait(500); glide(c, x + w * .97, y + h * .45, 1300); c.wait(700)
res['xp-long'] = c.rec_stop('xp-long', crop=crop, poster_at=2)
print(res); c.close()
