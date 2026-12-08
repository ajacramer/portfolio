#!/usr/bin/env python3
"""Builds every landing page from template.html + the page data in pages.py.

  python3 -I build.py            -> preview files (images embedded) in ./out/
  python3 -I build.py --repo     -> repo files (images as /images/landing/... paths) in ./repo/
"""
import base64, json, os, re, sys, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pages import PAGES
import menu
import gridpass

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = "--repo" in sys.argv
T = open(os.path.join(HERE, "template.html"), encoding="utf-8").read()
BR = '<br class="br-d">'


def img_url(path):
    if not path:
        return None
    if REPO:
        return 'url("/images/landing/%s")' % os.path.basename(path).replace(".jpg", ".webp")
    b64 = base64.b64encode(open(os.path.join(HERE, path), "rb").read()).decode()
    return 'url("data:image/jpeg;base64,%s")' % b64


def strip_tags(s):
    return html.unescape(re.sub(r"<[^>]+>", " ", s)).replace("  ", " ").strip()


# ---------- demo: phone ----------
PHONE_HTML = """    <figure class="demo">
      <figcaption class="label">{caption}</figcaption>
      <div class="phone">
        <div class="notch"></div>
        <div class="screen">
          <div class="m-head">
            <div class="m-name">{name}</div>
            <div class="m-meta">{meta}</div>
          </div>
          <div class="m-toggle" role="tablist">
{buttons}
          </div>
          <ul class="m-list" id="mList"></ul>
          <div class="m-order">{button}</div>
        </div>
      </div>
    </figure>"""

PHONE_JS = """  // Sample phone screen ({note})
  const MENUS = {menus};
  const TABS = Object.keys(MENUS);
  const list = document.getElementById("mList");
  function showMenu(key){{
    list.innerHTML = MENUS[key].map(([n,d,p],i) =>
      `<li style="animation-delay:${{i*60}}ms"><b>${{n}}</b>${{p ? `<i>${{p}}</i>` : ""}}<small>${{d}}</small></li>`).join("");
    document.querySelectorAll(".m-toggle button").forEach(b=>{{
      const on = b.dataset.menu === key;
      b.classList.toggle("on", on); b.setAttribute("aria-selected", on);
    }});
  }}
  document.querySelectorAll(".m-toggle button").forEach(b=>b.addEventListener("click",()=>showMenu(b.dataset.menu)));
  showMenu(TABS[0]);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 2. the sample switches itself until someone taps it
  let auto = null, userTapped = false;
  document.querySelectorAll(".m-toggle button").forEach(b=>b.addEventListener("click",()=>{{ userTapped = true; clearInterval(auto); }}));
  if (!reduce) {{
    new IntersectionObserver(([e])=>{{
      clearInterval(auto);
      if (e.isIntersecting && !userTapped) {{
        auto = setInterval(()=>{{
          const cur = document.querySelector(".m-toggle .on").dataset.menu;
          showMenu(TABS[(TABS.indexOf(cur)+1) % TABS.length]);
        }}, 3800);
      }}
    }},{{threshold:.4}}).observe(document.querySelector(".demo"));
  }}"""


def phone(d):
    buttons = "\n".join(
        '            <button type="button"%s data-menu="%s" role="tab" aria-selected="%s">%s</button>'
        % (' class="on"' if i == 0 else "", key, "true" if i == 0 else "false", label)
        for i, (key, label, _) in enumerate(d["tabs"]))
    menus = "{\n" + ",\n".join(
        "    %s: %s" % (key, json.dumps(items, ensure_ascii=False)) for key, _, items in d["tabs"]) + "\n  }"
    h = PHONE_HTML.format(caption=d["caption"], name=d["name"], meta=d["meta"], buttons=buttons, button=d["button"])
    js = PHONE_JS.format(note=d.get("note", "sample content"), menus=menus)
    return h, js, "", "320px"


# ---------- demo: slide deck ----------
DECK_CSS = """  /* sample slide deck */
  .deck{width:100%;max-width:440px}
  .deck-screen{position:relative;aspect-ratio:16/10;border-radius:14px;overflow:hidden;background:#0E0D20;border:1px solid #2E2B5C;
    box-shadow:0 30px 60px -20px rgba(80,140,155,.45);padding:10px}
  .slides{position:relative;width:100%;height:100%;border-radius:8px;overflow:hidden}
  .slide{position:absolute;inset:0;padding:22px 24px;display:flex;flex-direction:column;justify-content:center;gap:10px;
    opacity:0;transform:translateX(24px);transition:opacity .5s ease,transform .5s cubic-bezier(.2,.7,.2,1)}
  .slide.on{opacity:1;transform:none}
  .slide.gone{opacity:0;transform:translateX(-24px)}
  .slide.s1{background:radial-gradient(circle at 85% 20%,rgba(182,156,255,.45),transparent 50%),linear-gradient(135deg,var(--navy),var(--blue))}
  .slide.s2{background:linear-gradient(135deg,var(--teal-deep),var(--navy))}
  .slide.s3{background:radial-gradient(circle at 15% 85%,rgba(80,140,155,.5),transparent 55%),var(--navy)}
  .slide .k{font-family:var(--head);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--teal-light)}
  .slide h4{font-family:"League Spartan";font-weight:800;font-size:28px;line-height:1.05}
  .slide ul{list-style:none;display:grid;gap:7px;font-size:14px}
  .slide li:before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--sun);margin-right:9px}
  .slide .sbtn{align-self:flex-start;background:var(--sun);color:var(--ink);font-family:var(--head);font-weight:700;font-size:12px;padding:8px 14px;border-radius:999px}
  .deck-nav{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:14px}
  .deck-nav button{width:34px;height:34px;border-radius:50%;border:1px solid #3A3770;background:var(--navy);color:var(--paper);font-size:16px;cursor:pointer;transition:background .2s,border-color .2s}
  .deck-nav button:hover{border-color:var(--sun);background:#2A2754}
  .dots{display:flex;gap:7px}
  .dots i{width:8px;height:8px;border-radius:50%;background:#3A3770;transition:background .3s,transform .3s}
  .dots i.on{background:var(--sun);transform:scale(1.25)}"""

DECK_JS = """  // Sample slide deck (generic sample content)
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slides = [...document.querySelectorAll(".slide")], dots = document.querySelector(".dots");
  slides.forEach(()=>dots.appendChild(document.createElement("i")));
  let cur = 0, auto = null, userTapped = false;
  function go(n){
    slides[cur].classList.remove("on"); slides[cur].classList.add("gone");
    const prev = cur; setTimeout(()=>slides[prev].classList.remove("gone"), 500);
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add("on");
    [...dots.children].forEach((d,i)=>d.classList.toggle("on", i===cur));
  }
  slides[0].classList.add("on"); dots.children[0].classList.add("on");
  const stop = ()=>{ userTapped = true; clearInterval(auto); };
  document.querySelector(".dprev").addEventListener("click", ()=>{ stop(); go(cur-1); });
  document.querySelector(".dnext").addEventListener("click", ()=>{ stop(); go(cur+1); });
  if (!reduce) {
    new IntersectionObserver(([e])=>{
      clearInterval(auto);
      if (e.isIntersecting && !userTapped) auto = setInterval(()=>go(cur+1), 3800);
    },{threshold:.4}).observe(document.querySelector(".demo"));
  }"""


def deck(d):
    sl = []
    for i, s in enumerate(d["slides"], 1):
        body = ""
        if s.get("bullets"):
            body += "<ul>" + "".join("<li>%s</li>" % b for b in s["bullets"]) + "</ul>"
        if s.get("line"):
            body += "<p>%s</p>" % s["line"]
        if s.get("button"):
            body += '<span class="sbtn">%s</span>' % s["button"]
        sl.append('          <div class="slide s%d"><span class="k">%s</span><h4>%s</h4>%s</div>' % (i, s["kicker"], s["title"], body))
    h = """    <figure class="demo">
      <figcaption class="label">%s</figcaption>
      <div class="deck">
        <div class="deck-screen"><div class="slides">
%s
        </div></div>
        <div class="deck-nav"><button type="button" class="dprev" aria-label="Previous slide">‹</button><div class="dots"></div><button type="button" class="dnext" aria-label="Next slide">›</button></div>
      </div>
    </figure>""" % (d["caption"], "\n".join(sl))
    return h, DECK_JS, DECK_CSS, "440px"


# ---------- demo: live embed of a real project ----------
EMBED_CSS = """  /* live project embed */
  .embed{width:100%;max-width:440px}
  .embed-screen{position:relative;aspect-ratio:16/10;border-radius:14px;overflow:hidden;background:#0E0D20;border:1px solid #2E2B5C;
    box-shadow:0 30px 60px -20px rgba(80,140,155,.45)}
  .embed-screen:before{content:"Loading the presentation…";position:absolute;inset:0;display:grid;place-items:center;font-family:var(--head);font-size:11px;color:var(--muted)}
  .embed-screen iframe{position:absolute;top:0;left:0;width:1280px;height:800px;border:0;transform-origin:0 0;transform:scale(var(--es,.34))}
  .embed-link{display:inline-block;margin-top:14px;font-family:var(--head);font-size:12px;color:var(--sun);text-decoration:underline;text-decoration-color:rgba(182,156,255,.45);text-underline-offset:4px}
  .embed-link:hover{text-decoration-color:var(--sun)}"""

EMBED_JS = """  // Live embed of a real project, scaled to fit its frame
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  (function(){
    const scr = document.querySelector(".embed-screen");
    const fit = () => scr.style.setProperty("--es", (scr.clientWidth / 1280).toFixed(4));
    fit(); addEventListener("resize", fit);
  })();"""


def embed(d):
    h = """    <figure class="demo">
      <figcaption class="label">%s</figcaption>
      <div class="embed">
        <div class="embed-screen"><iframe src="%s" title="%s" loading="lazy"></iframe></div>
        <a class="embed-link" href="%s" target="_blank" rel="noopener">%s</a>
      </div>
    </figure>""" % (d["caption"], d["url"], d["caption"], d["url"], d["link_text"])
    return h, EMBED_JS, EMBED_CSS, "440px"


# ---------- demo: link card for a real project ----------
CARD_CSS = """  /* real project card */
  .pcard{display:block;width:100%;max-width:440px;text-decoration:none;color:var(--paper)}
  .pcard-screen{position:relative;aspect-ratio:16/10;border-radius:14px;overflow:hidden;border:1px solid #2E2B5C;
    background:radial-gradient(circle at 85% 18%,rgba(182,156,255,.5),transparent 45%),radial-gradient(circle at 12% 88%,rgba(80,140,155,.55),transparent 50%),linear-gradient(135deg,var(--navy),var(--blue));
    box-shadow:0 30px 60px -20px rgba(80,140,155,.45);display:flex;flex-direction:column;justify-content:flex-end;padding:24px;gap:8px;
    transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s ease}
  .pcard-screen img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .pcard-screen .k{font-family:var(--head);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--teal-light);position:relative}
  .pcard-screen h4{font-family:"League Spartan";font-weight:800;font-size:28px;line-height:1.05;position:relative}
  .pcard-blurb{margin-top:14px;font-size:15px;color:var(--muted)}
  .pcard-go{display:inline-block;margin-top:12px;font-family:var(--head);font-weight:700;font-size:13px;color:var(--sun)}
  .pcard-go:after{content:" →";display:inline-block;transition:transform .25s}
  @media (hover:hover){.pcard:hover .pcard-screen{transform:translateY(-4px);box-shadow:0 36px 70px -20px rgba(182,156,255,.5)}.pcard:hover .pcard-go:after{transform:translateX(4px)}}"""


def card(d):
    img = '<img src="%s" alt="">' % d["image"] if d.get("image") else '<span class="k">Interactive web presentation</span><h4>%s</h4>' % d["title"]
    h = """    <figure class="demo">
      <figcaption class="label">%s</figcaption>
      <a class="pcard" href="%s">
        <div class="pcard-screen">%s</div>
        <p class="pcard-blurb">%s</p>
        <span class="pcard-go">%s</span>
      </a>
    </figure>""" % (d["caption"], d["url"], img, d["blurb"], d["link_text"])
    js = '  // Real project card\n  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;'
    return h, js, CARD_CSS, "440px"


# ---------- page assembly ----------
def build(p):
    s = T
    demo_html, demo_js, demo_css, demo_w = {"phone": phone, "deck": deck, "embed": embed, "card": card}[p["demo"]["type"]](p["demo"])
    ph = p.get("photos", {})

    hero = img_url(ph.get("hero"))
    hero_bg = ('linear-gradient(180deg,rgba(32,30,67,.35),rgba(20,19,42,.55)),%s %s/%s no-repeat' % (hero, ph.get("hero_pos", "center"), ph.get("hero_size", "cover"))) if hero else \
        ('radial-gradient(circle at 62% 38%,rgba(182,156,255,.30),transparent 42%),'
         'radial-gradient(circle at 86% 78%,rgba(80,140,155,.38),transparent 48%),'
         'linear-gradient(140deg,#201E43,#14132A 70%)')
    band = img_url(ph.get("band"))
    band_css = ('  section.band:before{content:"";position:absolute;left:0;top:0;bottom:0;width:52%%;pointer-events:none;\n'
                '    background:linear-gradient(rgba(18,42,51,.6),rgba(18,42,51,.6)),%s %s/cover no-repeat;\n'
                '    -webkit-mask-image:linear-gradient(90deg,#000 35%%,transparent 100%%);mask-image:linear-gradient(90deg,#000 35%%,transparent 100%%)}' % (band, ph.get("band_pos", "30% 35%"))) if band else ""
    proc = img_url(ph.get("process"))
    proc_css = ""
    if proc:
        proc_css = ('  section.process:before{content:"";position:absolute;left:0;right:0;top:-180px;bottom:-180px;z-index:-1;pointer-events:none;\n'
                    '    background:linear-gradient(rgba(20,19,42,.86),rgba(20,19,42,.86)),' + proc + ' ' + ph.get("process_pos", "right 30%") + '/cover no-repeat;\n'
                    '    -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 200px,#000 calc(100% - 200px),transparent 100%);\n'
                    '    mask-image:linear-gradient(180deg,transparent 0,#000 200px,#000 calc(100% - 200px),transparent 100%)}')
    cta = img_url(ph.get("cta")) or "none"

    tiles = "\n".join('      <div class="tile"><h3>%s</h3><p>%s</p></div>' % t for t in p["tiles"])
    promo_tiles = "\n".join('      <div class="tile"><h3>%s</h3><p>%s</p></div>' % t for t in p["promo_tiles"])
    steps = "\n".join('      <li><h3><span class="n%s">%02d</span>%s</h3>%s</li>' % (" lilac" if i % 2 == 0 else "", i, h, d)
                       for i, (h, d) in enumerate(p["steps"], 1))
    faq = "\n".join('    <details%s><summary>%s</summary><p>%s</p></details>' % (" open" if i == 0 else "", q, a)
                    for i, (q, a) in enumerate(p["faq"]))
    band_ps = "\n".join("      <p>%s</p>" % x for x in p["band_ps"])
    if p.get("quiet_link"):
        ql = p["quiet_link"]
        url, text = ql[0], ql[1]
        before, after = (ql[2], ql[3]) if len(ql) > 2 else ("", "")
        band_ps += '\n      <p class="quiet-link">%s<a href="%s">%s</a>%s</p>' % (before, url, text, after)

    area = [{"@type": "AdministrativeArea", "name": "Chester County, PA"},
            {"@type": "AdministrativeArea", "name": "Montgomery County, PA"}]
    url = "https://aja-design.com/web-design/%s/" % p["slug"]
    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "ProfessionalService", "@id": "https://aja-design.com/#business", "name": "Aja Cramer Designs",
         "url": "https://aja-design.com/", "serviceType": "Website design",
         "address": {"@type": "PostalAddress", "addressLocality": "Downingtown", "addressRegion": "PA", "addressCountry": "US"},
         "areaServed": area},
        {"@type": "Service", "name": p["service"], "provider": {"@id": "https://aja-design.com/#business"},
         "audience": {"@type": "BusinessAudience", "audienceType": p["audience"]}, "areaServed": area},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://aja-design.com/"},
            {"@type": "ListItem", "position": 2, "name": "Services", "item": "https://aja-design.com/services/"},
            {"@type": "ListItem", "position": 3, "name": p["crumb"], "item": url}]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": strip_tags(q), "acceptedAnswer": {"@type": "Answer", "text": strip_tags(a)}}
            for q, a in p["faq"]]}]}

    words = json.dumps(p["words"], ensure_ascii=False)
    first = p["words"][0][0]
    h1 = p["h1"].replace("{{WORD}}", '<em class="rot" aria-hidden="true">%s</em>' % first)
    h1_aria = strip_tags(p["h1"].replace("{{WORD}}", first))

    rep = {
        "TITLE": html.escape(p["title"], quote=True), "META": html.escape(p["meta"], quote=True), "SLUG": p["slug"],
        "SCHEMA": json.dumps(schema, ensure_ascii=False, indent=2),
        "HERO_BG": hero_bg, "BAND_CSS": band_css, "PROCESS_CSS": proc_css, "CTA_IMG": cta,
        "DEMO_CSS": demo_css, "DEMO_W": "--demo-w:%s" % demo_w, "DEMO_HTML": demo_html, "DEMO_JS": demo_js,
        "PREVIEW_BAR": "" if REPO else '<div class="preview-bar">PREVIEW</div>',
        "LABEL": p["label"], "H1": h1, "H1_ARIA": h1_aria, "HERO_P": p["hero_p"], "HERO_BTN": p["hero_btn"],
        "BAND_H2": p["band_h2"], "BAND_PS": band_ps, "GIVE_H2": p["give_h2"], "TILES": tiles,
        "PROMO_H2": p["promo_h2"], "PROMO_P": p["promo_p"], "PROMO_TILES": promo_tiles, "PROMO_NOTE": p["promo_note"],
        "STEPS": steps, "MID_BTN": p["mid_btn"], "FAQ_HTML": faq,
        "CTA_H2": p["cta_h2"], "CTA_P": p["cta_p"], "SOURCE": p["source"], "BIZ_LABEL": p["biz_label"],
        "SITE_LABEL": p.get("site_label", "Current website"), "WORDS": words, "FORM_BTN": p["form_btn"], "HERO_VARS": "".join("--hero-%s:%s;" % (k, ph['hero_' + k]) for k in ("w", "mask") if ph.get("hero_" + k)), "CTA_POS": "".join("--cta-%s:%s;" % (k, ph['cta_' + k]) for k in ("x", "y") if ph.get("cta_" + k)),
    }
    helps = ["Website design", "Redesign", "Landing page or microsite", "Graphics for email or social", "Presentation", "Something else"]
    pre = "Presentation" if p["slug"] == "presentations" else "Website design"
    rep["HELP_CHIPS"] = "\n".join('          <label><input type="checkbox" name="help" value="%s"%s><span>%s</span></label>' % (h, " checked" if h == pre else "", h) for h in helps)
    rep["MORE_LINKS"] = "\n".join('      <li><a href="/web-design/%s/">%s</a></li>' % (o["slug"], o["nav_label"]) for o in ALL if o["slug"] != p["slug"])
    rep["SITE_NAV"] = site_nav()
    rep["SITE_FOOT"] = site_footer()
    rep["FSVC_CSS"] = FOOTER_SVC_CSS.replace("footer ", "footer.site-foot ")
    rep["HOME_CSS"] = HOME_MATCH_CSS
    for k, v in rep.items():
        s = s.replace("{{%s}}" % k, v)
    left = re.findall(r"\{\{[A-Z_0-9]+\}\}", s)
    assert not left, (p["slug"], left)
    # house rules
    visible = re.sub(r"<script.*?</script>|<style.*?</style>", "", s, flags=re.S)
    assert "—" not in s, "%s: em dash found" % p["slug"]
    return s


# Service pages built elsewhere (btt-build/efsvc for Eventsforce): listed on the hub, in every footer and in "Looking for something else?"
CUSTOM = [
    dict(slug="eventsforce", nav_label="Eventsforce Website Design",
         meta="Custom Eventsforce website design for events, conferences and organizations. Brand-driven layouts, cohesive registration styling and responsive design, starting at $495.",
         hub_bg='url("/images/landing/eventsforce-hub.webp")'),
]
ALL = CUSTOM + PAGES

INTRO = "I design websites, interactive presentations and digital graphics for businesses that want something more thoughtful, useful and unmistakably their own."
GROUPS = [
    ("Event websites",
     "Your event's brand on every page of its Eventsforce website, from the homepage to checkout.",  # Claude draft
     ["eventsforce"]),
    ("Websites for local businesses",
     "Responsive websites, redesigns and landing pages created around what your customers actually need to do.",
     ["restaurants", "breweries-wineries-distilleries", "retail", "attractions-events", "contractors-home-services"]),
    ("Interactive presentations",
     "Pitch decks and browser-based presentations designed to work in the room and as a link afterward.",
     ["presentations"]),
    ("Digital graphics",
     "Email graphics, social media templates and coordinated campaign visuals for launches, events and seasonal promotions.",
     []),
]


def site_nav(prefix="/"):
    """Main navigation used on every page. prefix is '/' everywhere except the home page, which uses '' for its own anchors."""
    return ('<a href="%s#work">Work</a><a href="/services/">Services</a><a href="%s#about">About</a><a href="%s#contact">Contact</a>'
            % (prefix, prefix, prefix))


def footer_services():
    links = "".join('<a href="/web-design/%s/">%s</a>' % (p["slug"], p["nav_label"]) for p in ALL)
    return '<nav class="fsvc" aria-label="Services"><a class="fsvc-h" href="/services/">Services</a>%s</nav>' % links


FOOTER_SVC_CSS = """footer .fsvc{flex-basis:100%;display:flex;flex-wrap:wrap;align-items:baseline;gap:.35rem 1.1rem;padding-top:1rem;border-top:1px solid rgba(80,140,155,.2);font-size:.85rem}
footer .fsvc a{text-decoration:none;color:var(--muted);font-weight:600}
footer .fsvc a:hover{color:var(--sun)}
footer .fsvc .fsvc-h{font:700 .72rem/1 var(--head);letter-spacing:.14em;text-transform:uppercase;color:#62A0AF}"""


def site_footer(prefix="/"):
    return """<footer class="site-foot">
  <div class="wrap">
    <nav aria-label="Footer"><a href="%s#work">Work</a><a href="/services/">Services</a><a href="%s#about">About</a><a href="%s#contact">Contact</a><a href="https://www.linkedin.com/in/ajacramer/" rel="noopener">LinkedIn</a></nav>
    <small>Aja Cramer Designs | Digital Designer</small>
    %s
  </div>
</footer>""" % (prefix, prefix, prefix, footer_services())


HOME_MATCH_CSS = """
  /* ===== match the home page: dotted navy background, buttons, cards ===== */
  body{background:var(--navy) radial-gradient(rgba(182,156,255,.14) .7px,transparent 1px) 0 0/9px 9px}
  :focus-visible{outline:3px solid var(--sun);outline-offset:4px;border-radius:6px}
  h1,h2,h3{font-weight:800;letter-spacing:-.02em}
  section h2,.group h2{letter-spacing:-.03em}
  section,.group{border-top:0}
  .btn{transition:transform .2s cubic-bezier(.3,1.6,.5,1),box-shadow .2s}
  .btn:after{display:none}
  .btn:active{transform:translateY(-1px) scale(.97)}
  @media (hover:hover){.btn:hover{transform:translateY(-3px) rotate(-1.5deg);background-color:var(--sun);box-shadow:0 10px 0 -2px var(--teal)}}
  .tile{position:relative;overflow:hidden;border-top:0;border-radius:24px;background:rgba(20,19,42,.45);box-shadow:inset 0 0 0 1.5px rgba(80,140,155,.45)}
  .tile:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--teal)}
  .promo-grid .tile:before{background:var(--sun)}
  .tile.in:hover{box-shadow:inset 0 0 0 1.5px rgba(182,156,255,.7),0 18px 34px -16px rgba(10,8,30,.7)}
  .cards a{border-radius:24px}
  .more-links a{border:0;box-shadow:inset 0 0 0 1.5px rgba(80,140,155,.6);font-weight:600;transition:box-shadow .2s,color .2s,transform .2s}
  .more-links a:hover{box-shadow:inset 0 0 0 1.5px var(--sun);color:var(--sun)}
  details{border-bottom-color:rgba(80,140,155,.25)}
"""

SERVICES = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Services | Aja Cramer Designs</title>
<meta name="description" content="@@INTRO@@">
<link rel="canonical" href="https://aja-design.com/services/">
<meta property="og:title" content="Services | Aja Cramer Designs">
<meta property="og:description" content="@@INTRO@@">
<meta property="og:url" content="https://aja-design.com/services/">
<meta property="og:site_name" content="Aja Cramer Designs">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32.png">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<meta name="theme-color" content="#201E43">
<link rel="preload" href="/fonts/league-spartan.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
<style>@font-face{font-family:'League Spartan';src:url(/fonts/league-spartan.woff2) format('woff2');font-weight:300 900;font-style:normal;font-display:swap}@font-face{font-family:'Instrument Sans';src:url(/fonts/instrument-sans.woff2) format('woff2');font-weight:400 600;font-style:normal;font-display:swap}@font-face{font-family:'Instrument Sans';src:url(/fonts/instrument-sans-italic.woff2) format('woff2');font-weight:400;font-style:italic;font-display:swap}@font-face{font-family:'Caveat';src:url(/fonts/caveat-600.woff2) format('woff2');font-weight:600;font-style:normal;font-display:swap}</style>
<script type="application/ld+json">
@@SCHEMA@@
</script>
<style>
  :root{--gutter:clamp(1.25rem,4vw,3rem);--head:"League Spartan",system-ui,sans-serif;--body:"Instrument Sans",system-ui,sans-serif;--hand:"Caveat",cursive;
    --paper:#E7E3F1;--ink:#14132A;--navy:#201E43;--sun:#B69CFF;--teal:#508C9B;--blue:#134B70;--muted:#BFC6D6;--teal-light:#7FB5C2}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:var(--ink);color:var(--paper);font-family:var(--body);line-height:1.6;font-size:17px}
  a{color:inherit}
  p,h1,h2,h3{text-wrap:pretty}
  .wrap{max-width:76rem;margin:0 auto;padding:0 var(--gutter)}
  .skip{position:absolute;left:-999px;top:.5rem;background:var(--sun);color:var(--ink);padding:.5rem 1rem;border-radius:6px;font-weight:600}
  .skip:focus{left:.5rem;z-index:50}
  .site-top{position:sticky;top:0;z-index:100;background:rgba(32,30,67,.9);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
  .site-top .wrap{display:flex;align-items:center;justify-content:space-between;height:4.5rem}
  .logo{font-family:var(--head);font-weight:800;font-size:22px;text-decoration:none;white-space:nowrap}
  .logo span{color:var(--sun);transition:color .25s}
  .logo:hover span{color:var(--teal-light)}
  .site-top nav{display:flex;gap:.3rem}
  .site-top nav a{text-decoration:none;font:600 1rem/1 var(--head);padding:.6rem .9rem;border-radius:999px;transition:background .2s,color .2s}
  .site-top nav a:hover,.site-top nav a[aria-current]{background:var(--blue);color:var(--sun)}
  .hub{padding:56px 0 10px}
  .label{font-family:var(--head);font-weight:700;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--teal-light)}
  h1{font-family:var(--head);font-weight:800;font-size:clamp(40px,5.4vw,64px);line-height:1.05;margin:12px 0 16px}
  h1 em{font-style:normal;color:var(--sun)}
  .intro{font-size:19px;max-width:40rem;margin-bottom:10px}
  /* subtext on the card grid: lede across the first two card columns, the local line in the third, first baselines shared */
  @media (min-width:981px){.hub-intro{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:16px;align-items:baseline;margin-bottom:34px}
    .hub-intro p{max-width:none;margin:0}.hub-intro .intro{grid-column:1/3;font-size:1.3rem;line-height:1.5}.hub-intro .local{grid-column:3}}
  .local{font-weight:600;color:var(--teal-light);margin-bottom:34px;max-width:65ch}
  .group{padding:26px 0 30px;border-top:1px solid rgba(80,140,155,.3)}
  .group-head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:12px 40px;align-items:end;margin-bottom:20px}
  .group h2{font-family:var(--head);font-weight:800;font-size:clamp(28px,3.2vw,38px);line-height:1.05}
  .group-head p{color:var(--muted)}
  .cards{list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:16px}
  .cards a{position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;gap:8px;height:100%;min-height:240px;text-decoration:none;background:var(--navy);border-radius:16px;padding:22px;border-top:4px solid var(--teal);
    transition:transform .3s cubic-bezier(.2,.7,.2,1),box-shadow .3s ease}
  .cards a:before{content:"";position:absolute;inset:0;z-index:-2;background:var(--bg,none) center/cover no-repeat;transition:transform .6s cubic-bezier(.2,.7,.2,1)}
  .cards a:after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(32,30,67,.25) 0%,rgba(32,30,67,.72) 50%,rgba(26,24,56,.93) 100%)}
  .cards li:nth-child(even) a{border-top-color:var(--sun)}
  .cards h3{font-family:var(--head);font-size:22px;line-height:1.15;text-shadow:0 1px 12px rgba(20,19,42,.7)}
  .cards p{font-size:16px;color:#D8DCE8;text-shadow:0 1px 12px rgba(20,19,42,.7)}
  .cards .go{margin-top:auto;font-family:var(--head);font-weight:700;font-size:14px;color:var(--sun)}
  @media (hover:hover){.cards a:hover{transform:translateY(-4px);box-shadow:0 18px 34px -16px rgba(80,140,155,.6)}.cards a:hover:before{transform:scale(1.06)}}
  .btn{display:inline-block;background:var(--sun);color:var(--ink);font:700 1.05rem/1 var(--head);letter-spacing:.01em;padding:1.05rem 1.6rem .95rem;border-radius:999px;text-decoration:none;transition:transform .25s cubic-bezier(.2,.7,.2,1),box-shadow .25s}
  @media (hover:hover){.btn:hover{transform:translateY(-3px);box-shadow:0 12px 26px -10px rgba(182,156,255,.75)}}
  footer.site-foot{border-top:1px solid rgba(80,140,155,.4);padding:2rem 0 2.6rem;margin-top:30px}
  footer.site-foot .wrap{display:flex;justify-content:space-between;align-items:center;gap:1rem 2rem;flex-wrap:wrap}
  footer.site-foot .made{font:600 1.35rem/1 var(--hand);color:var(--sun)}
  footer.site-foot nav{display:flex;gap:1.25rem;flex-wrap:wrap}
  footer.site-foot nav a{text-decoration:none;color:var(--muted);font-weight:600}
  footer.site-foot nav a:hover{color:var(--sun)}
  footer.site-foot small{color:var(--muted);font-size:.9rem}
  @@FSVC@@
  @media (max-width:760px){.group-head{grid-template-columns:1fr}}
  /* group heads on the card grid too: heading across two card columns, description in the third, last baselines shared */
  @media (min-width:981px){.group-head{grid-template-columns:repeat(3,minmax(0,1fr));column-gap:16px;align-items:last baseline}.group-head h2{grid-column:1/3}.group-head p{grid-column:3;margin:0}}
  @media (max-width:560px){.site-top nav{gap:0}.site-top nav a{padding:.42rem .26rem;font-size:.8rem}.site-top .logo,.logo{font-size:14px}}
  @@HOME@@
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-top">
  <div class="wrap">
    <a class="logo" href="/" aria-label="Aja Cramer Designs, home"><span>Aja</span>&nbsp;Cramer&nbsp;<span>Designs</span></a>
    <nav aria-label="Main">@@NAV@@</nav>
  </div>
</header>
<main id="main" class="hub">
  <div class="wrap">
    <div class="label">Based in Downingtown, PA</div>
    <h1 data-fit="40,150">What can we make <em>together?</em></h1>
    <div class="hub-intro">
    <p class="intro">@@INTRO@@</p>
    <p class="local">Based in Downingtown, PA, and working with small businesses throughout Chester and Montgomery counties.</p>
    </div>
@@GROUPS@@
  </div>
</main>
@@FOOTER@@
</body>
</html>
"""


def build_services():
    by = {p["slug"]: p for p in ALL}

    def bg(p):
        if p.get("hub_bg"):
            return ' style="--bg:%s"' % p["hub_bg"].replace('"', "'")
        u = img_url(p.get("photos", {}).get("hub") or p.get("photos", {}).get("hero"))
        return ' style="--bg:%s"' % u.replace('"', "'") if u else ""
    out = []
    for title, desc, slugs in GROUPS:
        body = ""
        if slugs:
            body = '      <ul class="cards">\n' + "\n".join(
                '        <li><a href="/web-design/%s/"%s><h3>%s</h3><p>%s</p><span class="go">See the page →</span></a></li>'
                % (s, bg(by[s]), by[s]["nav_label"], html.escape(by[s]["meta"])) for s in slugs) + "\n      </ul>"
        else:
            body = '      <a class="btn" href="/#contact">Start the conversation</a>'
        out.append('    <section class="group">\n      <div class="group-head"><h2>%s</h2><p>%s</p></div>\n%s\n    </section>' % (title, desc, body))
    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "name": "Services", "url": "https://aja-design.com/services/",
         "about": {"@id": "https://aja-design.com/#business"},
         "hasPart": [{"@type": "WebPage", "name": strip_tags(p["nav_label"]), "url": "https://aja-design.com/web-design/%s/" % p["slug"]} for p in ALL]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://aja-design.com/"},
            {"@type": "ListItem", "position": 2, "name": "Services", "item": "https://aja-design.com/services/"}]}]}
    s = SERVICES
    for k, v in {"INTRO": INTRO, "SCHEMA": json.dumps(schema, ensure_ascii=False, indent=2), "FSVC": FOOTER_SVC_CSS.replace("footer ", "footer.site-foot "),
                 "NAV": site_nav().replace('<a href="/services/">', '<a href="/services/" aria-current="page">'), "GROUPS": "\n".join(out), "FOOTER": site_footer(), "HOME": HOME_MATCH_CSS}.items():
        s = s.replace("@@%s@@" % k, v)
    return s


if __name__ == "__main__":
    import shutil
    site = sys.argv[sys.argv.index("--repo") + 1] if REPO else None
    out = os.path.join(site, "web-design") if REPO else os.path.join(HERE, "out")
    os.makedirs(out, exist_ok=True)
    if REPO:
        imgdir = os.path.join(site, "images", "landing")
        os.makedirs(imgdir, exist_ok=True)
        for p in PAGES:
            for k in ("hub", "hero", "band", "process", "cta"):
                if p.get("photos", {}).get(k):
                    from PIL import Image
                    src = os.path.join(HERE, p["photos"][k])
                    Image.open(src).save(os.path.join(imgdir, os.path.basename(src).replace(".jpg", ".webp")), "WEBP", quality=74, method=6)
        # keep the footer services list on the hand-built pages (home, case studies) in sync
        import glob
        # (also the shared shell footer for btt-build pages, and the pages it built in sub-folders)
        for f in glob.glob(os.path.join(site, "*.html")) + [os.path.join(HERE, "..", "btt-build", "shell", "footer.html"), os.path.join(site, "web-design", "eventsforce", "index.html")]:
            if not os.path.exists(f):
                continue
            s = open(f, encoding="utf-8").read()
            s2 = re.sub(r'<nav class="fsvc".*?</nav>', lambda m: footer_services(), s, flags=re.S)
            if s2 != s:
                open(f, "w", encoding="utf-8").write(s2)
        os.makedirs(os.path.join(site, "services"), exist_ok=True)
        open(os.path.join(site, "services", "index.html"), "w", encoding="utf-8").write(gridpass.apply(menu.apply(build_services())))
        print("built", os.path.join(site, "services", "index.html"))
        if os.path.exists(os.path.join(out, "index.html")):
            os.remove(os.path.join(out, "index.html"))
    for p in PAGES:
        fn = os.path.join(out, ("%s/index.html" % p["slug"]) if REPO else "web-design-%s.html" % p["slug"])
        os.makedirs(os.path.dirname(fn), exist_ok=True)
        open(fn, "w", encoding="utf-8").write(gridpass.apply(menu.apply(build(p))))
        print("built", fn)
