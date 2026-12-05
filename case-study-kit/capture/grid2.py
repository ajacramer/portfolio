import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import insrv
from lib import *
c = Cap(dpr=1); c.load(wait=3500); c.pg.mouse.move(1430, 890)
c.pg.add_style_tag(content='''
.vf-show-grid .vf-main{background-image:none!important}
.vf-show-grid .vf-main{position:relative}
.vf-show-grid .vf-main::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:50;
 background-image:repeating-linear-gradient(90deg,rgba(255,111,169,.20) 0 var(--col),transparent var(--col) calc(var(--col) + var(--g)));
 box-shadow:none}
.vf-show-grid .vf-main::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:51;
 background-image:repeating-linear-gradient(90deg,rgba(255,111,169,.85) 0 1px,transparent 1px calc(var(--col) - 1px),rgba(255,111,169,.85) calc(var(--col) - 1px) var(--col),transparent var(--col) calc(var(--col) + var(--g)))}
''')
pages = ['overview', 'growth', 'retention', 'map', 'members']
c.go(pages[0], 1500); c.pg.evaluate('scrollTo(0,0)'); c.wait(800)
c.rec_start(); c.wait(700)
c.pg.keyboard.press('g'); c.wait(2200)
for pgname in pages[1:]:
    c.go(pgname, 300); c.pg.evaluate('scrollTo(0,0)'); c.wait(2000)
c.go(pages[0], 300); c.pg.evaluate('scrollTo(0,0)'); c.wait(1200)
c.pg.keyboard.press('g'); c.wait(700)
print(c.rec_stop('loop-grid', poster_at=1.6)); c.close()
