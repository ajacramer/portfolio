"""Mobile menu (hamburger) shared by every page. build.py inserts it into the generated pages;
apply_static() inserts it into the hand-built pages (home, case studies) once."""

BTN = ('<button class="menu-btn" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="Open menu">'
       '<i class="bars" aria-hidden="true"><span></span><span></span><span></span></i><b class="menu-tx" aria-hidden="true">Menu</b></button>')

CSS = """/* mobile menu */
.menu-btn,.menu-cta{display:none}
html.menu-lock{overflow:hidden}
@media (max-width:640px){
  header.top .wrap,header.site-top .wrap{position:relative}
  .menu-btn{display:inline-flex;align-items:center;gap:.5rem;height:44px;padding:0 .7rem;margin-right:-.7rem;border:0;border-radius:12px;background:transparent;color:var(--paper);font:700 1rem/1 var(--head);cursor:pointer;-webkit-tap-highlight-color:transparent}
  .menu-btn .bars{display:grid;gap:5px}
  .menu-btn span{display:block;width:22px;height:2.5px;border-radius:2px;background:currentColor;transition:transform .3s cubic-bezier(.2,.8,.2,1),opacity .2s}
  .menu-cta{display:inline-flex;align-items:center;min-height:44px;margin-left:auto;margin-right:.35rem;padding:0 1.05rem;border-radius:999px;background:var(--sun);color:var(--ink)!important;font:700 .95rem/1 var(--head);text-decoration:none;white-space:nowrap}
  .menu-open .menu-cta{visibility:hidden}
  .menu-btn:focus-visible{outline:2px solid var(--sun);outline-offset:2px}
  .menu-open .menu-btn span:nth-child(1){transform:translateY(7.5px) rotate(45deg)}
  .menu-open .menu-btn span:nth-child(2){opacity:0}
  .menu-open .menu-btn span:nth-child(3){transform:translateY(-7.5px) rotate(-45deg)}
  header.top nav#main-nav,header.site-top nav#main-nav{position:absolute;top:100%;left:0;right:0;display:flex;flex-direction:column;gap:.15rem;
    padding:.6rem var(--gutter,16px) 1.1rem;background:rgba(32,30,67,.98);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
    border-bottom:1px solid rgba(80,140,155,.4);box-shadow:0 18px 30px -18px rgba(20,19,42,.9);
    visibility:hidden;opacity:0;transform:translateY(-8px);transition:opacity .25s ease,transform .3s cubic-bezier(.2,.8,.2,1),visibility 0s .3s}
  .menu-open nav#main-nav{visibility:visible!important;opacity:1!important;transform:none!important;transition:opacity .25s ease,transform .3s cubic-bezier(.2,.8,.2,1)!important}
  header.top nav#main-nav a,header.site-top nav#main-nav a{font:700 1.35rem/1 var(--head)!important;padding:.85rem .9rem!important;border-radius:14px}
  header.top nav#main-nav a[aria-current],header.site-top nav#main-nav a[aria-current]{background:var(--blue);color:var(--paper)}
}
@media (max-width:380px){.menu-btn .menu-tx{display:none}.menu-btn{padding:0 .55rem;margin-right:-.55rem}.menu-cta{padding:0 .85rem}}
@media (max-width:640px) and (prefers-reduced-motion:reduce){.menu-btn span,nav#main-nav{transition:none!important}}"""

JS = """(()=>{const h=document.querySelector("header.top,header.site-top"),b=h&&h.querySelector(".menu-btn"),n=document.getElementById("main-nav");if(!b||!n)return;
/* keep the main action in reach on phones: a Contact button beside Menu (points at this page's own form when it has one) */
const nc=[...n.querySelectorAll("a")].find(a=>/contact/i.test(a.textContent));if(nc&&!h.querySelector(".menu-cta")){const f=document.querySelector("form[name=work-with-me]"),sec=f&&f.closest("[id]");
const c=document.createElement("a");c.className="menu-cta";c.textContent=nc.textContent.trim();c.href=sec?"#"+sec.id:nc.getAttribute("href");b.before(c);}
const set=o=>{h.classList.toggle("menu-open",o);document.documentElement.classList.toggle("menu-lock",o);b.setAttribute("aria-expanded",o);b.setAttribute("aria-label",o?"Close menu":"Open menu");};
b.addEventListener("click",e=>{e.stopPropagation();set(!h.classList.contains("menu-open"));if(h.classList.contains("menu-open"))n.querySelector("a").focus({preventScroll:true});});
n.addEventListener("click",e=>{if(e.target.closest("a"))set(false);});
document.addEventListener("click",e=>{if(!h.contains(e.target))set(false);});
document.addEventListener("keydown",e=>{if(!h.classList.contains("menu-open"))return;
  if(e.key==="Escape"){set(false);b.focus();return;}
  if(e.key==="Tab"){const f=[b,...n.querySelectorAll("a")],i=f.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus();}else if(!e.shiftKey&&(i===f.length-1||i<0)){e.preventDefault();f[0].focus();}}});
addEventListener("resize",()=>{if(innerWidth>640)set(false);});})();"""


def apply(html):
    """Add the button, nav id, CSS and JS to one page. Safe to run twice."""
    if 'class="menu-btn"' in html:
        return html
    html = html.replace('<nav aria-label="Main">', BTN + '\n    <nav aria-label="Main" id="main-nav">', 1)
    html = html.replace('</style>', '\n' + CSS + '\n</style>', 1)
    i = html.rindex('</body>')
    html = html[:i] + '<script>\n' + JS + '\n</script>\n' + html[i:]
    return html


def upgrade(html, old):
    """Swap an older copy of the menu (module `old`) for this one. Used on the hand-built pages."""
    for a, b in ((old.BTN, BTN), (old.CSS, CSS), (old.JS, JS)):
        if a in html:
            html = html.replace(a, b)
    return html
