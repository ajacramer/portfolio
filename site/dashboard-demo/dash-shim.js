/* A small stand-in for the dashboard runtime, so the sample dashboard runs as a plain static page.
   It covers what the dashboard scripts use: dash.data, dash.draw, dash.calc, dash.loader, dash.params, dash.setParams. */
(() => {
  const FILES = {
    banked: 'banked.json', coop: 'coop.json', coopgoals: 'coop_goals.json', coopmonthly: 'coop_monthly.json',
    dueslevels: 'dueslevels.json', fluctuation: 'fluctuation.json', mapdata: 'map.json', mapmonths: 'maphistory_m.json',
    mapplaces: 'mapplaces.json', mix: 'mix.json', mixest: 'mixest.json', mixflow: 'mixflow.json', monthly: 'monthly.json',
    newjoins: 'newjoins.json', payments: 'payments.json', retention: 'retention.json', tenure: 'tenure.json'
  };
  const raw = {}, loaders = {}, calcs = {}, draws = new Map(), cache = new Map();
  let params = {}, ready = false, failed = false;

  const rowsOf = (id) => {
    const a = raw[id];
    if (Array.isArray(a)) return a;
    if (a && Array.isArray(a.rows) && !a.headers) return a.rows;
    if (loaders[id]) { const out = loaders[id].fn({answer: a}); return out.rows; }
    return a && a.rows ? a.rows : [];
  };

  const data = (id) => {
    if (cache.has(id)) return cache.get(id);
    let res;
    if (!FILES[id] && !calcs[id]) res = {status: 'missing', data: null};
    else if (failed) res = {status: 'error', data: null};
    else if (!ready) return {status: 'loading', data: null};
    else {
      try {
        if (FILES[id]) res = {status: 'ok', data: rowsOf(id)};
        else {
          const c = calcs[id], ins = (c.inputs || []).map((i) => data(i));
          if (ins.some((d) => d.status !== 'ok')) res = {status: ins.some((d) => d.status === 'error') ? 'error' : 'loading', data: null};
          else res = {status: 'ok', data: c.fn(...ins.map((d) => d.data)) || []};
        }
      } catch (e) { console.error('[dash] ' + id, e); res = {status: 'error', data: null}; }
    }
    cache.set(id, res);
    return res;
  };

  const runOne = (name, el) => {
    const fn = draws.get(name);
    if (!fn) return;
    try { fn(el); } catch (e) { console.error('[dash] draw ' + name, e); }
    el.__dashW = el.clientWidth;
  };
  const runAll = () => document.querySelectorAll('[data-draw]').forEach((el) => runOne(el.dataset.draw, el));

  /* redraw a drawing when its own width changes (resizes, and sections that were hidden becoming visible) */
  let ro = null, pending = new Set(), raf = 0;
  const watch = () => {
    if (!('ResizeObserver' in window)) { let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(runAll, 150); }); return; }
    ro = new ResizeObserver((entries) => {
      entries.forEach((en) => { const el = en.target; const w = el.clientWidth; if (w > 0 && Math.abs(w - (el.__dashW || 0)) > 1) pending.add(el); });
      if (pending.size && !raf) raf = requestAnimationFrame(() => { raf = 0; const els = [...pending]; pending.clear(); els.forEach((el) => runOne(el.dataset.draw, el)); });
    });
    document.querySelectorAll('[data-draw]').forEach((el) => ro.observe(el));
  };

  window.dash = {
    data,
    draw: (name, fn) => {
      if (fn == null) { document.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => runOne(name, el)); return; }
      draws.set(name, typeof fn === 'function' ? fn : (el) => { if (!el.__dashMounted) { el.__dashMounted = true; fn.mount && fn.mount(el); } fn.update && fn.update(el); });
    },
    calc: (id, def) => { calcs[id] = def; },
    loader: (id, def) => { loaders[id] = def; },
    params: () => params,
    setParams: (p) => { params = Object.assign({}, params, p); cache.clear(); runAll(); },
    onData: () => {}, setLink: () => {}, colors: null
  };

  const loading = Promise.all(Object.entries(FILES).map(([id, f]) =>
    fetch('data/' + f).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); }).then((j) => { raw[id] = j; })
  )).then(() => { ready = true; }, (e) => { console.error('[dash]', e); failed = true; });

  const start = () => {
    runAll();
    watch();
    loading.then(() => { cache.clear(); runAll(); document.documentElement.classList.add('dash-ready'); });
  };
  if (document.readyState === 'complete') setTimeout(start);
  else window.addEventListener('load', start);
})();
