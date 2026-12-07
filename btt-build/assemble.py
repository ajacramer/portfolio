"""Assemble a Beyond the Template page from the shared portfolio shell (taken from PR 3's endless-horizon.html)
plus the page's own parts in build-btt/<page>/ (head.json, page.css, main.html, page.js).
Usage: python3 assemble.py parent|elevate|eh   -> writes site/<file>.html (run from anywhere; the page files in site/ are what ships)
"""
import json, sys, pathlib
B = pathlib.Path(__file__).parent
SH = B / "shell"
rd = lambda p: p.read_text()
page = sys.argv[1]
P = B / page
h = json.loads(rd(P / "head.json"))
url = f"https://aja-design.com/{h['file']}"
img = f"https://aja-design.com/images/share/{h['share']}"
t = f"{h['title']} | Aja Cramer Designs"
head = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="images/favicon-32.png">
<link rel="apple-touch-icon" href="images/apple-touch-icon.png">
<link rel="canonical" href="{url}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{h['desc']}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Aja Cramer Designs">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{h['desc']}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{h['title']} by Aja Cramer Designs">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{t}">
<meta name="twitter:description" content="{h['desc']}">
<meta name="twitter:image" content="{img}">
<link rel="preload" href="/fonts/league-spartan.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
"""
head += rd(SH / "fontface.html")
head += '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
for f in h.get("fonts", []):
    head += f'<link rel="stylesheet" href="{f}" media="print" onload="this.media=\'all\'">\n'
head += rd(SH / "css.html")
head += rd(SH / "gridpass-css.html")
head += "<style>\n" + rd(P / "page.css") + "\n</style>\n</head>\n<body>\n<a class=\"skip\" href=\"#main\">Skip to content</a>\n"
body = rd(SH / "header.html") + "\n<main id=\"main\">\n" + rd(P / "main.html") + "\n</main>\n\n" + rd(SH / "footer.html") + "\n"
js = rd(SH / "js-base.html")
if h.get("collection"):
    js += '<script src="js/btt-collection.js"></script>\n'
if (P / "page.js").exists():
    js += "<script>\n" + rd(P / "page.js") + "\n</script>\n"
for part in h.get("scripts", ["reel", "glv", "ink", "menu"]):
    js += rd(SH / f"js-{part}.html")
js += rd(SH / "js-gridpass.html") + "</body>\n</html>\n"
out = B.parent / "site" / h["file"]
out.write_text(head + body + js)
print("wrote", out, len(head + body + js))
