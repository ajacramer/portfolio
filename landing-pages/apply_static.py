#!/usr/bin/env python3
"""Adds the grid pass (gridpass.py) to the hand-built pages: home and the case studies.

  python3 -I apply_static.py ../site

Safe to run again after editing gridpass.py or the CSS below: it replaces its own earlier copy.
"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gridpass

CASE_STUDIES = ["vftcb-membership", "vftcb-presentation", "vftcb-signup", "vftcb-coop", "vftcb-renewal",
                "freedom-from-hunger", "beyond-barriers", "last-chance-getaways"]

# shared by home and the case studies
CSS_ALL = """
:root{--teal-text:#62A0AF}
/* on teal-tinted and blue panels the label tint goes one step lighter */
.story,.smlist2,.skcap,.pcard .step{--teal-text:#8FC3CF}
.ppath .strip span{color:rgba(191,198,214,.78)}
/* body copy at least 16px, readable measure */
li.rise>div>p,.scard .sd,ol.pipe>li>p,ol.insights>li>p,.box li,.smtext .smtip,.tw p,ol.pr4 li p,ul.mrules li p,ul.why4 li p,figure.rise>figcaption{font-size:1rem!important}
.box li{line-height:1.5}
.mtip,.tc{font-size:.875rem}
.pcard .src{font-size:.875rem;line-height:1.5}
.sec-head>p,.sec-head>p.tip,.wrap>.rise>p{max-width:65ch}
/* small teal and lilac text on blue/navy: lighter tints of the same colors so they pass AA */
.dd2 .lbl[style*="--sun"]{color:#CDBDFF!important}
.dd2 .note{color:#CDBDFF}
.pcard .step small{color:#8FC3CF}
/* range sliders: bigger hit area */
input[type=range]{padding-block:14px;margin-block:-14px;background-clip:content-box}
"""

CSS_CASE = """
/* page title fitted to the left column; kicker tracked to the same width */
.intro h1[data-fit]{max-width:none!important}
.intro .kicker{font-size:.875rem!important;line-height:1.35!important}
"""

CSS_HOME = """
/* Work sits first now; its heading gets the full width so it can be fitted on one line */
.work .sec-head{grid-template-columns:minmax(0,1fr)}
.sec-head h2[data-fit],.contact h2[data-fit]{max-width:none}
.about h2[data-fit]{max-width:34rem} /* same measure as the About paragraphs, so the stack ends on their edge */
/* service links: arrow follows the last word instead of floating at the card edge; taller tap area */
.svc-links li{padding:.3rem 0}
.svc-links a{display:inline;padding:.65rem 0;line-height:1.45;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.svc-links a:after{display:inline-block;margin-left:.45rem}
/* subtext on the card grid: lede across the first two card columns, the local line in the third, first baselines shared */
@media (min-width:981px){
  .svc-intro{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:1rem;align-items:baseline}
  .svc .sec-head .svc-intro p{max-width:none;margin:0}
  .svc-intro>p:first-child{grid-column:1/3;font-size:1.3rem;line-height:1.5}
  .svc-intro .svc-local{grid-column:3}
  .svc-intro .svc-local .br-d{display:none}
}
/* service cards: three equal columns on the grid, headings/copy/links on shared rows */
@media (min-width:981px){
  .svc-grid{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto auto 1fr}
  .svc-card{display:grid;grid-row:span 3;grid-template-rows:subgrid;row-gap:.7rem;align-content:start}
}
"""


def main(site):
    for name in ["index"] + CASE_STUDIES:
        fn = os.path.join(site, name + ".html")
        s = open(fn, encoding="utf-8").read()
        if name == "index":
            extra = CSS_ALL + CSS_HOME
        else:
            extra = CSS_ALL + CSS_CASE
            s = re.sub(r'(<section class="intro">.*?)<h1>', r'\1<h1 data-fit="40,120">', s, count=1, flags=re.S)
            s = re.sub(r'(<section class="intro">.*?)<p class="kicker">', r'\1<p class="kicker" data-track=".intro h1">', s, count=1, flags=re.S)
        # teal text: the brand teal (#508C9B) is 4.19:1 on navy, under AA for small labels.
        # Text uses --teal-text instead (a lighter tint); fills and borders keep --teal.
        s = re.sub(r"(?<![-\w])color:var\(--teal\)", "color:var(--teal-text)", s)
        # small teal labels on blue in figure captions
        s = s.replace("text-transform:uppercase;color:var(--teal);margin-bottom:.55rem}", "text-transform:uppercase;color:#8FC3CF;margin-bottom:.55rem}")
        open(fn, "w", encoding="utf-8").write(gridpass.apply(s, extra))
        print("grid pass:", fn)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site"))
