import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import insrv
from lib import *
c = Cap(dpr=1); c.load(wait=3500); cursor(c); c.pg.mouse.move(700, 450)
def page(v): c.go(v, 1100); c.pg.evaluate('scrollTo(0,0)'); c.wait(300)
def into(sel): c.pg.evaluate(f"document.querySelector('{sel}').scrollIntoView({{block:'center',behavior:'smooth'}})"); c.wait(1000)
c.rec_start(); c.wait(600)
# Map: press Play
page('map'); click_sel(c, '#member-map .vf-play', 600); c.wait(3200)
# circle: hover a few towns
into('#town-voronoi')
x, y, w, h = c.box('#town-voronoi .vf-tv-stage svg')
for fx, fy in ((.5, .45), (.68, .62), (.3, .55)):
    glide(c, x + w*fx, y + h*fy, 500); c.wait(700)
# streamgraph: pick a type
page('members'); into('#mix-stream')
b = c.pg.locator('#mix-stream button').nth(1).bounding_box(); glide(c, b['x']+30, b['y']+12, 500); c.pg.mouse.down(); c.pg.mouse.up(); c.wait(1400)
# growth: switch years
page('growth')
for yr in ('2024', '2026'):
    bb = c.pg.locator('#flow .vf-chips button', has_text=yr).first.bounding_box(); glide(c, bb['x']+bb['width']/2, bb['y']+bb['height']/2, 450); c.pg.mouse.down(); c.pg.mouse.up(); c.wait(1500)
# press G
c.pg.keyboard.press('g'); c.wait(1800); c.pg.keyboard.press('g'); c.wait(400)
# info panel
click_sel(c, '.vf-notes-btn', 600); c.wait(2200); click_sel(c, '.vf-notes-close', 500); c.wait(600)
page('overview'); c.wait(800)
print(c.rec_stop('loop-tryit', poster_at=1.2), c.errs); c.close()
