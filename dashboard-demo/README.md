# Sample membership dashboard (not public)

Source for `site/dashboard-demo/`, the clickable sample linked from `membership-dashboard.html`.

- `src/` holds the dashboard's own files, copied from the Claude artifact, plus `dash-shim.js`, a small stand-in for the artifact runtime (`dash.data`, `dash.draw`, `dash.calc`, `dash.loader`, `dash.params`).
- Every figure is invented sample data. The JSON lives in `site/dashboard-demo/data/`; put new JSON in `data/` here to replace it on the next build.
- Fonts: Barlow and Barlow Condensed, Latin subset WOFF without tabular figures, self-hosted in `site/dashboard-demo/fonts/` (OFL licenses beside them). The files are cached for a year, so a changed font gets a new name (`-v2`, `-v3`).
- `src/vf-demo.css` holds fixes for the hosted copy only (number tracking for the real Barlow Condensed weights).
- Build: `python3 -I build.py` (writes `site/dashboard-demo/index.html` and copies the scripts and styles).
- The folder is served with `X-Robots-Tag: noindex` (netlify.toml) and is left out of the sitemap on purpose.
