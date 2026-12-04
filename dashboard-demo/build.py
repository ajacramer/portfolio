# Builds the hosted sample dashboard (site/dashboard-demo/) from src/. Run: python3 -I build.py
import json, re, shutil, pathlib, sys
here = pathlib.Path(__file__).resolve().parent
src = here/'src'; data = here/'data'
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else here.parent/'site'/'dashboard-demo'; (out/'data').mkdir(parents=True, exist_ok=True)
body = (src/'body.html').read_text().replace('__LOGO__', (src/'logo.svg').read_text().strip())
scripts = ['vf-data','vf-charts','vf-icons','vf-draw','vf-more','vf-map','vf-viz','vf-viz2','vf-maphist','vf-viz3','vf-viz4','vf-coop','vf-voronoi','vf-viz5','vf-titles','vf-app']
head = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Membership Dashboard (sample data) | Aja Cramer Designs</title>
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="A clickable sample of the membership dashboard Aja Cramer designed. Every number is invented.">
<meta name="theme-color" content="#171B37">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="preload" href="fonts/BarlowCondensed-Black-v3.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="fonts/Barlow-Regular-v3.woff" as="font" type="font/woff" crossorigin>
<style>
__FACES__
html,body{margin:0;background:#171B37;color:#F4F9FC;font-family:Barlow,system-ui,sans-serif;font-size:17px}
#dash-root{--cds-radius:22px;min-height:100vh}
.dash-skeleton{position:relative;min-height:2em;border-radius:12px;background:linear-gradient(90deg,rgba(184,190,214,.08),rgba(184,190,214,.16),rgba(184,190,214,.08));background-size:200% 100%;animation:dashSk 1.4s ease-in-out infinite}
@keyframes dashSk{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.dash-skeleton{animation:none}}
</style>
<link rel="stylesheet" href="vf-a.css">
<link rel="stylesheet" href="vf-b.css">
<link rel="stylesheet" href="vf-c.css">
<link rel="stylesheet" href="vf-demo.css">
<script src="d3.min.js"></script>
<script src="dash-shim.js"></script>
</head>
<body>
<div id="dash-root">
'''
tail = '</div>\n' + ''.join(f'<script src="{s}.js"></script>\n' for s in scripts) + '</body>\n</html>\n'
W={'Regular':400,'Medium':500,'SemiBold':600,'Bold':700,'ExtraBold':800,'Black':900}
faces=[]
for f in sorted((out/'fonts').glob('*.woff')):
    fam,st=re.sub(r'-v\d+$','',f.stem).split('-'); it=st.endswith('Italic'); w=W[st.replace('Italic','') or 'Regular']
    faces.append("@font-face{font-family:'%s';src:url(fonts/%s) format('woff');font-weight:%d;font-style:%s;font-display:swap}" % ('Barlow Condensed' if fam=='BarlowCondensed' else 'Barlow', f.name, w, 'italic' if it else 'normal'))
head=head.replace('__FACES__','\n'.join(faces))
(out/'index.html').write_text(head + body + tail)
for f in ['vf-a.css','vf-b.css','vf-c.css','vf-demo.css','dash-shim.js'] + [s+'.js' for s in scripts]: shutil.copy(src/f, out/f)
d3 = pathlib.Path('/opt/npm-tools/node_modules/d3/dist/d3.min.js')
if d3.exists(): shutil.copy(d3, out/'d3.min.js')  # otherwise keep the copy already in the site folder
for f in (data.glob('*.json') if data.exists() else []):
    (out/'data'/f.name).write_text(json.dumps(json.load(open(f)), separators=(',',':')))
print('built', out)
