"""Grid-lock pass shared by every page (December 2026 design-field-guide audit).

build.py adds it to the generated pages; apply_static.py adds it to the hand-built pages once.
Safe to run twice: apply() replaces an existing copy.

What it does
- [data-fit] headings: sized so each line runs exactly the width of the heading's box (its grid span).
  If one line would get smaller than the minimum size, the words are split into a justified stack:
  2, 3 or 4 balanced lines, each sized on its own to hit the same left and right edges.
  data-fit="min,max,lines" in px (defaults 34,190,1; lines is the fewest lines to use). Copy is untouched: only spans and <br>s are added.
- [data-track]: short subtext (kickers) tracked so it runs the same width as the element named in
  data-track (a CSS selector, usually the heading it belongs to). Only when it fits on one line.
- Everything reruns on resize and once fonts are ready.
"""

import re

CSS = """/* grid pass: fitted headings and tracked subtext */
[data-fit] .fw,[data-fit] .fsp{line-height:.94;letter-spacing:var(--fls,0)}
[data-fit] .fsp,[data-fit] span.fw:not(.spot){display:inline}
[data-fit]{min-width:0}
[data-fit].fit-on{white-space:nowrap!important;font-size:0!important}
[data-track].trk-on{white-space:nowrap}
/* tap areas: at least 44px tall without moving anything */
.logo,.back,.seg,.m-toggle button,.reelbtn{position:relative}
.logo::after,.back::after,.seg::after,.m-toggle button::after,.vbtn::after{content:"";position:absolute;left:-4px;right:-4px;top:50%;height:44px;transform:translateY(-50%)}
/* footer (same on every page): page links in a bold grid, services as a tidy list, the handwritten note and business line beside them.
   !important because the hand-built pages and the generated pages each carry their own older footer rules */
footer{padding:clamp(2.4rem,5vw,3.6rem) 0 clamp(1.6rem,3vw,2.2rem)!important}
footer .wrap{display:grid!important;grid-template-columns:minmax(0,1fr);gap:1.8rem!important;align-items:start!important;justify-content:stretch!important}
footer nav[aria-label=Footer]{order:1;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 1rem!important}
footer nav[aria-label=Footer] a{display:flex!important;align-items:center;min-height:48px;padding:0!important;border-bottom:1px solid rgba(80,140,155,.22);font:800 1.2rem/1 var(--head)!important;color:var(--paper)!important;text-decoration:none}
footer .fsvc{order:2;flex-basis:auto!important;display:grid!important;grid-template-columns:minmax(0,1fr);gap:0 16px!important;padding:0!important;border:0!important;font-size:1rem!important}
footer .fsvc a{display:flex!important;align-items:center;min-height:44px;padding:.35rem 0!important;border-bottom:1px solid rgba(80,140,155,.22);color:var(--muted)!important;font:600 .98rem/1.25 var(--body)!important;text-decoration:none}
footer .fsvc .fsvc-h{grid-column:1/-1;min-height:0;border:0;padding:0 0 .55rem!important;font:700 .78rem/1 var(--head)!important;letter-spacing:.16em;text-transform:uppercase;color:#62A0AF!important}
footer nav[aria-label=Footer] a:hover,footer .fsvc a:hover{color:var(--sun)!important}
footer nav a:focus-visible,footer .fsvc a:focus-visible{outline:2px solid var(--sun);outline-offset:2px}
footer .made{order:3;justify-self:start}
footer small{order:4;font-size:.85rem!important;color:var(--muted)}
@media (min-width:600px) and (max-width:899px){footer .fsvc{grid-template-columns:repeat(2,minmax(0,1fr))}footer nav[aria-label=Footer]{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (min-width:900px){
  footer .wrap{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,2fr);grid-template-rows:auto 1fr;column-gap:16px!important;row-gap:.6rem!important}
  footer .made{grid-column:1;grid-row:1}
  footer small{grid-column:1;grid-row:2;align-self:start}
  footer:not(:has(.made)) small{grid-row:1}
  footer nav[aria-label=Footer]{grid-column:2;grid-row:1/3;grid-template-columns:minmax(0,1fr);padding-top:1.33rem!important} /* = the Services label above the list, so the first rows line up */
  footer .made,footer small{margin-top:1.33rem}
  footer .made + nav + small{margin-top:0}
  footer .fsvc{grid-column:3;grid-row:1/3;grid-template-columns:repeat(2,minmax(0,1fr))}
}
.reelbtn::after{content:"";position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%)}
/* current page in the main nav: paper on blue passes AA (lilac on blue did not) */
#main-nav a[aria-current="page"]{color:var(--paper)}"""

JS = r"""(()=>{
const fits=[...document.querySelectorAll("[data-fit]")],trks=[...document.querySelectorAll("[data-track]")];
if(!fits.length&&!trks.length)return;
/* split every text node in a heading into word spans, keeping the inline markup around them */
function prep(h){
  if(h._words)return h._words;
  {const cs=getComputedStyle(h),ls=parseFloat(cs.letterSpacing)||0;h.style.setProperty("--fls",(ls/parseFloat(cs.fontSize)).toFixed(4)+"em");} /* keep the heading's own tracking */
  const walk=n=>{[...n.childNodes].forEach(c=>{
    if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);const f=document.createDocumentFragment();
      parts.forEach(p=>{if(!p)return;if(/^\s+$/.test(p)){const sp=document.createElement("span");sp.className="fsp";sp.textContent=" ";f.appendChild(sp);}else{const s=document.createElement("span");s.className="fw";s.textContent=p;f.appendChild(s);}});
      c.replaceWith(f);}
    else if(c.nodeType===1&&c.tagName==="BR"){const sp=document.createElement("span");sp.className="fsp";sp.textContent=" ";c.replaceWith(sp);}
    /* an animated word (.spot) is kept whole: page scripts rebuild its letters, so it carries its own size */
    else if(c.nodeType===1&&c.classList.contains("spot")){c.classList.add("fw");}
    else if(c.nodeType===1&&!c.classList.contains("fw")&&!c.classList.contains("sr"))walk(c);});};
  walk(h);
  /* a word that was split across markup (e.g. "made" + ".") stays together: join spans with no space between */
  h._words=[...h.querySelectorAll(".fw")];return h._words;
}
function gaps(ws){ /* true where a space comes before word i */
  return ws.map((w,i)=>{if(!i)return false;let n=w;while(n&&!n.previousSibling)n=n.parentNode;const p=n&&n.previousSibling;return !!p&&p.nodeType===1&&p.classList.contains("fsp");});
}
function fit(h){
  const ws=prep(h);if(!ws.length)return;
  const [mn,mx,ml]=(h.dataset.fit||"34,190,1").split(",").map(Number);
  h.querySelectorAll("br.fbr").forEach(b=>b.remove());
  const W=h.clientWidth-parseFloat(getComputedStyle(h).paddingLeft)-parseFloat(getComputedStyle(h).paddingRight);
  if(W<40)return;
  /* measure every word at 100px on one line */
  const sps=[...h.querySelectorAll(".fsp")];
  /* each space takes the size of the next word, so word spacing scales with the line */
  const sizeSpaces=()=>sps.forEach(s=>{const w=ws.find(x=>s.compareDocumentPosition(x)&4);s.style.fontSize=w?w.style.fontSize:"0px";});
  h.classList.add("fit-on");ws.forEach(w=>w.style.fontSize="100px");sps.forEach(s=>s.style.fontSize="100px");
  const r=ws.map(w=>w.getBoundingClientRect());
  const gp=gaps(ws);
  const lineW=(a,b)=>r[b].right-r[a].left; /* words a..b inclusive, spaces included */
  const n=ws.length,starts=[0];for(let i=1;i<n;i++)if(gp[i])starts.push(i);
  /* candidate break points are only where there is a space */
  const S=starts.length;let best=null;
  for(let k=Math.min(ml||1,S);k<=Math.min(4,S);k++){
    /* balanced split into k lines over break points: minimise the largest line width */
    const memo=new Map();
    const go=(i,left)=>{const key=i+","+left;if(memo.has(key))return memo.get(key);
      const end=n-1;let res;
      if(left===1){const w=lineW(starts[i],end);res={cost:w,cuts:[]};}
      else{res={cost:Infinity,cuts:[]};for(let j=i+1;j<=S-left+1;j++){const w=lineW(starts[i],starts[j]-1);const sub=go(j,left-1);const c=Math.max(w,sub.cost);if(c<res.cost)res={cost:c,cuts:[j,...sub.cuts]};}}
      memo.set(key,res);return res;};
    const g=go(0,k);
    const idx=[0,...g.cuts.map(j=>starts[j])],lines=idx.map((a,q)=>[a,(q+1<idx.length?idx[q+1]:n)-1]);
    const sizes=lines.map(([a,b])=>100*W/lineW(a,b));
    const lo=Math.min(...sizes);
    if(lo>=mn||k===Math.min(4,S)){best={lines,sizes};break;}
  }
  best.lines.forEach(([a,b],q)=>{const fs=Math.min(mx,best.sizes[q]);for(let i=a;i<=b;i++)ws[i].style.fontSize=fs.toFixed(2)+"px";
    if(q){const br=document.createElement("br");br.className="fbr";
      /* break outside any wrapper the line starts in (a <br> inside an inline-block would only break inside it) */
      let at=ws[a];const prev=n=>{let p=n.previousSibling;while(p&&p.nodeType===3&&!p.textContent.trim())p=p.previousSibling;return p;};
      while(at.parentNode!==h&&!prev(at))at=at.parentNode;at.before(br);}});
  /* second pass: correct for rounding so each line lands on the edge to the pixel */
  sizeSpaces();
  for(let pass=0;pass<2;pass++){const r2=ws.map(w=>w.getBoundingClientRect());
    best.lines.forEach(([a,b],q)=>{if(best.sizes[q]>mx)return;const w=r2[b].right-r2[a].left;if(!w)return;const k=W/w;
      for(let i=a;i<=b;i++)ws[i].style.fontSize=(parseFloat(ws[i].style.fontSize)*k).toFixed(3)+"px";});sizeSpaces();}
  /* fit-on stays: lines are set with <br>s, and nowrap stops a line that fits to the pixel from wrapping on rounding */
}
function track(el){
  const t=document.querySelector(el.dataset.track);el.style.letterSpacing="";el.style.marginRight="";el.classList.remove("trk-on");
  if(!t||!el.offsetParent)return;
  const rng=document.createRange();const tw=(()=>{const ws=t.querySelectorAll(".fw");if(ws.length){let l=1e9,rr=-1e9;ws.forEach(w=>{const b=w.getBoundingClientRect();l=Math.min(l,b.left);rr=Math.max(rr,b.right);});return rr-l;}rng.selectNodeContents(t);const b=rng.getBoundingClientRect();return b.width;})();
  el.classList.add("trk-on");
  rng.selectNodeContents(el);let w=rng.getBoundingClientRect().width;
  const cs=getComputedStyle(el),fs=parseFloat(cs.fontSize),ls0=parseFloat(cs.letterSpacing)||0;
  const chars=[...el.textContent.trim()].length;
  let ls=ls0+(tw-w)/Math.max(1,chars);
  if(ls<fs*.02||ls>fs*.8){el.classList.remove("trk-on");return;} /* too long or too short to track nicely: leave it */
  el.style.letterSpacing=ls.toFixed(3)+"px";
  rng.selectNodeContents(el);w=rng.getBoundingClientRect().width-ls; /* trailing space after the last letter doesn't count */
  ls+= (tw-w)/Math.max(1,chars);el.style.letterSpacing=ls.toFixed(3)+"px";el.style.marginRight=(-ls).toFixed(3)+"px";
}
let raf=0;
function run(){fits.forEach(fit);trks.forEach(track);}
const again=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(run);};
run();
(document.fonts?document.fonts.ready:Promise.resolve()).then(run);
let lw=innerWidth;addEventListener("resize",()=>{if(innerWidth!==lw){lw=innerWidth;again();}});
window.gridFit=run;
})();"""

MARK_CSS = ("/* gridpass:start */", "/* gridpass:end */")
MARK_JS = ("<!-- gridpass:start -->", "<!-- gridpass:end -->")


def apply(html, extra_css=""):
    """Insert (or refresh) the grid pass CSS before </head> and the script before </body>."""
    html = re.sub(r"<style id=\"gridpass\">.*?</style>\n?", "", html, flags=re.S)
    html = re.sub(re.escape(MARK_JS[0]) + r".*?" + re.escape(MARK_JS[1]) + r"\n?", "", html, flags=re.S)
    style = '<style id="gridpass">\n%s\n%s\n</style>\n' % (CSS, extra_css.strip())
    i = html.index("</head>")
    html = html[:i] + style + html[i:]
    j = html.rindex("</body>")
    html = html[:j] + "%s\n<script>\n%s\n</script>\n%s\n" % (MARK_JS[0], JS, MARK_JS[1]) + html[j:]
    return html
