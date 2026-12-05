import base64, os, subprocess, time, shutil, tempfile
from PIL import Image
from playwright.sync_api import sync_playwright
# Where the thing being recorded lives, and where finished clips go. Override per project:
#   CAP_URL=http://127.0.0.1:8765/<demo-folder>/  CAP_OUT=<repo>/site/images/<short-name>
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
URL = os.environ.get('CAP_URL', 'http://127.0.0.1:8765/dashboard-demo/')
OUT = os.environ.get('CAP_OUT', os.path.join(REPO, 'site', 'images', 'dash'))
RAW = os.environ.get('CAP_RAW', '/tmp/cap-raw'); os.makedirs(RAW, exist_ok=True)

class Cap:
    def __init__(self, w=1440, h=900, dpr=2, reduced=False, mobile=False):
        self.pw = sync_playwright().start()
        self.b = self.pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--hide-scrollbars'])
        kw = dict(viewport={'width': w, 'height': h}, device_scale_factor=dpr, reduced_motion='reduce' if reduced else 'no-preference')
        if mobile: kw.update(is_mobile=True, has_touch=True)
        self.ctx = self.b.new_context(**kw); self.pg = self.ctx.new_page(); self.w, self.h = w, h
        self.errs = []
        self.pg.on('pageerror', lambda e: self.errs.append(str(e)[:200]))
    def load(self, wait=2500):
        self.pg.goto(URL, wait_until='load'); self.pg.wait_for_function("document.documentElement.classList.contains('dash-ready')", timeout=30000)
        self.pg.evaluate("document.fonts.ready"); self.pg.wait_for_timeout(wait)
    def go(self, v, wait=1800):
        self.pg.evaluate(f"document.querySelector('[data-go=\"{v}\"]').click()"); self.pg.wait_for_timeout(wait)
    def reveal_all(self):
        self.pg.evaluate("document.querySelectorAll('*').forEach(e=>{if(e.classList&&[...e.classList].some(c=>/^vf-(rise|reveal)/.test(c)))e.classList.add('vf-in','in')})")
    def still(self, name, clip=None, width=1920, q=82):
        p = f'{RAW}/{name}.png'
        self.pg.screenshot(path=p, clip=clip) if clip else self.pg.screenshot(path=p)
        im = Image.open(p).convert('RGB')
        if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.save(f'{OUT}/{name}.webp', 'WEBP', quality=q, method=6)
        return im.size
    def box(self, sel):
        return self.pg.evaluate(f"(()=>{{const r=document.querySelector('{sel}').getBoundingClientRect();return [r.x,r.y,r.width,r.height]}})()")
    def clip_around(self, sel, aspect=1.6, pad=24):
        x, y, w, h = self.box(sel); x -= pad; y -= pad; w += 2 * pad; h += 2 * pad
        if w / h > aspect: nh = w / aspect; y -= (nh - h) / 2; h = nh
        else: nw = h * aspect; x -= (nw - w) / 2; w = nw
        x = max(0, min(x, self.w - w)); y = max(0, min(y, self.h - h))
        return {'x': x, 'y': y, 'width': min(w, self.w), 'height': min(h, self.h)}
    # ---- video via CDP screencast ----
    def rec_start(self, quality=92):
        self.cdp = self.ctx.new_cdp_session(self.pg); self.frames = []
        def on(f):
            self.frames.append((f['metadata']['timestamp'], f['data']))
            try: self.cdp.send('Page.screencastFrameAck', {'sessionId': f['sessionId']})
            except Exception: pass
        self.cdp.on('Page.screencastFrame', on)
        self.cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': quality, 'maxWidth': self.w * 2, 'maxHeight': self.h * 2, 'everyNthFrame': 1})
    def wait(self, ms): self.pg.wait_for_timeout(ms)
    def rec_stop(self, name, width=1280, crop=None, fps=30, poster_at=None):
        self.pg.wait_for_timeout(200); self.cdp.send('Page.stopScreencast')
        fr = self.frames; d = tempfile.mkdtemp(dir=RAW); lst = []
        for i, (t, b64) in enumerate(fr):
            fn = f'{d}/f{i:05d}.jpg'; open(fn, 'wb').write(base64.b64decode(b64))
            dur = (fr[i + 1][0] - t) if i + 1 < len(fr) else 0.5
            lst.append(f"file '{fn}'\nduration {max(dur, 0.001):.4f}")
        lst.append(f"file '{d}/f{len(fr)-1:05d}.jpg'")
        open(f'{d}/list.txt', 'w').write('\n'.join(lst))
        vf = (f'crop={crop},' if crop else '') + f'scale={width}:-2:flags=lanczos,fps={fps},format=yuv420p'
        out = f'{OUT}/{name}.mp4'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', f'{d}/list.txt', '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-movflags', '+faststart', '-an', out], check=True)
        # poster: a frame at poster_at seconds (default: last)
        pt = poster_at if poster_at is not None else max(0, fr[-1][0] - fr[0][0] - 0.1)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{pt}', '-i', out, '-frames:v', '1', f'{d}/poster.png'], check=True)
        Image.open(f'{d}/poster.png').convert('RGB').save(f'{OUT}/{name}.webp', 'WEBP', quality=80, method=6)
        shutil.rmtree(d)
        return len(fr), round(fr[-1][0] - fr[0][0], 1), os.path.getsize(out) // 1024
    def close(self): self.b.close(); self.pw.stop()

CURSOR_JS = """(()=>{if(window.__cur)return;const c=document.createElement('div');c.id='__cur';
c.style.cssText='position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:2px solid rgba(244,249,252,.95);background:rgba(244,249,252,.18);box-shadow:0 2px 10px rgba(0,0,0,.45);pointer-events:none;z-index:2147483647;transition:transform .12s ease,opacity .2s;opacity:0';
document.documentElement.appendChild(c);window.__cur=c;
addEventListener('pointermove',e=>{c.style.opacity=1;c.style.left=e.clientX+'px';c.style.top=e.clientY+'px'},true);
addEventListener('pointerdown',()=>c.style.transform='scale(.7)',true);addEventListener('pointerup',()=>c.style.transform='',true);})()"""

def cursor(c): c.pg.evaluate(CURSOR_JS)
def glide(c, x, y, ms=600, steps=None):
    steps = steps or max(6, ms // 60)
    c.pg.mouse.move(x, y, steps=steps)
def center(c, sel):
    x, y, w, h = c.box(sel); return x + w / 2, y + h / 2
def click_sel(c, sel, ms=600, pause=250):
    x, y = center(c, sel); glide(c, x, y, ms); c.wait(pause); c.pg.mouse.down(); c.wait(90); c.pg.mouse.up()
