import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
which = sys.argv[1:]
c = Cap(dpr=1); c.load(wait=3500); cursor(c)
c.pg.mouse.move(700, 450)
res = {}
if 'notes' in which:
    c.go('retention', 1500); c.pg.evaluate('scrollTo(0,0)'); c.wait(600)
    glide(c, 400, 600, 200); c.rec_start(); c.wait(600)
    click_sel(c, '.vf-notes-btn', 700); c.wait(2600)
    click_sel(c, '.vf-notes-close', 700); c.wait(1200)
    res['notes'] = c.rec_stop('loop-notes', poster_at=2.6)
if 'map' in which:
    c.go('map', 1500); c.pg.evaluate('scrollTo(0,0)'); c.wait(800)
    c.rec_start(); c.wait(500)
    sel = '#member-map .vf-sel select'
    x, y = center(c, sel); glide(c, x, y, 700); c.wait(200)
    c.pg.locator(sel).first.select_option('2025'); c.wait(900)
    click_sel(c, '#member-map .vf-play', 700); c.wait(10500)
    # pick a single month in the strip: the 4th band from the top
    sx, sy, sw, sh = c.box('#member-map .vf-map-strip svg')
    glide(c, sx + sw * 0.6, sy + sh * 0.24, 800); c.wait(500); c.pg.mouse.down(); c.wait(80); c.pg.mouse.up(); c.wait(2200)
    res['map'] = c.rec_stop('rec-map', poster_at=7)
if 'grid' in which:
    c.go('members', 1500); c.pg.evaluate('scrollTo(0,0)'); c.wait(800)
    c.rec_start(); c.wait(900)
    for _ in range(2):
        c.pg.keyboard.press('g'); c.wait(1800); c.pg.keyboard.press('g'); c.wait(1100)
    res['grid'] = c.rec_stop('loop-grid', poster_at=1.5)
if 'flow' in which:
    c.go('growth', 1500); c.pg.evaluate('scrollTo(0,0)'); c.wait(800)
    c.rec_start(); c.wait(600)
    for y in ['2024', '2025', '2026']:
        chips = c.pg.locator('#flow .vf-chips button', has_text=y).first
        b = chips.bounding_box(); glide(c, b['x'] + b['width'] / 2, b['y'] + b['height'] / 2, 600); c.wait(200)
        c.pg.mouse.down(); c.wait(80); c.pg.mouse.up(); c.wait(2600)
    res['flow'] = c.rec_stop('rec-flow', poster_at=10)
if 'ambient' in which:
    c.go('overview', 1500); c.pg.evaluate('scrollTo(0,0)'); c.pg.mouse.move(1430, 890); c.wait(5000)
    c.rec_start(); c.wait(9000)
    res['ambient'] = c.rec_stop('loop-ambient', poster_at=4)
print(res, c.errs); c.close()
