/* ---------- Where members are, month by month ---------- */
VF.MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
VF.monLabel = (dt) => VF.MON3[+dt.slice(5, 7) - 1] + ' ' + dt.slice(0, 4);

dash.draw('maphist', (el) => {
  const d = dash.data('mapmonths'), pl = dash.data('mapplaces');
  if (!el.__m) {
    const m = el.__m = {i: null, from: null, to: null, timer: null};
    const top = document.createElement('div'); top.className = 'vf-map-range';
    const mkSel = (lab) => { const w = document.createElement('label'); w.className = 'vf-sel'; const s = document.createElement('span'); s.textContent = lab; const sel = document.createElement('select'); w.append(s, sel); return [w, sel]; };
    const [wf, selFrom] = mkSel('From'), [wt, selTo] = mkSel('To');
    top.append(wf, wt);
    const bar = document.createElement('div'); bar.className = 'vf-map-bar';
    const play = document.createElement('button'); play.type = 'button'; play.className = 'vf-chip vf-play';
    const range = document.createElement('input'); range.type = 'range'; range.className = 'vf-range'; range.setAttribute('aria-label', 'Month');
    const out = document.createElement('span'); out.className = 'vf-map-year'; out.setAttribute('aria-live', 'polite');
    bar.append(wf, wt, play, range, out);
    const stage = document.createElement('div'); stage.className = 'vf-map-stage';
    const foot = document.createElement('div'); foot.className = 'vf-map-foot';
    const stripLab = document.createElement('p'); stripLab.className = 'vf-kpi-label vf-strip-head'; stripLab.style.margin = '22px 0 8px'; stripLab.textContent = 'Joined and canceled each month';
    const strip = document.createElement('div'); strip.className = 'vf-map-strip';
    const legend = document.createElement('ul'); legend.className = 'vf-legend vf-map-legend';
    [['Members in that town', 'background:' + VF.C[0] + ';border-radius:50%'], ['Joined that month', 'border:2.5px solid ' + VF.C[2] + ';border-radius:50%;width:8px;height:8px'], ['Left that month', 'border:2.5px dashed ' + VF.C[1] + ';border-radius:50%;width:8px;height:8px']].forEach(([t, css]) => {
      const li = document.createElement('li'); const sw = document.createElement('span'); sw.className = 'vf-sw'; sw.style.cssText = css; li.append(sw, t); legend.appendChild(li);
    });
    const stats = document.createElement('div'); stats.className = 'vf-map-stats'; stats.setAttribute('aria-hidden', 'true');
    el.replaceChildren(bar, legend, stage, stats, foot, stripLab, strip);
    Object.assign(m, {selFrom, selTo, play, range, out, stage, foot, strip, stats});
    m.stop = () => { if (m.timer) { clearInterval(m.timer); m.timer = null; } VF.playFace(play, false); };
    range.addEventListener('input', () => { m.stop(); m.i = +range.value; if (m.render) m.render(); });
    play.addEventListener('click', () => {
      if (m.timer) { m.stop(); return; }
      if (!m.frames) return;
      if (m.i == null || m.i >= m.frames.length - 1) m.i = -1;
      VF.playFace(play, true);
      const step = () => { if (!el.isConnected) { m.stop(); return; } m.i += 1; if (m.i >= m.frames.length - 1) { m.i = m.frames.length - 1; m.stop(); } if (m.render) m.render(true); };
      step();
      m.timer = setInterval(step, VF.motion() ? 420 : 900);
    });
    const onRange = () => { m.stop(); m.from = selFrom.value; m.to = selTo.value; if (+m.from > +m.to) { if (document.activeElement === selFrom) { m.to = m.from; selTo.value = m.to; } else { m.from = m.to; selFrom.value = m.from; } } m.i = null; if (m.setup) m.setup(); };
    selFrom.addEventListener('change', onRange); selTo.addEventListener('change', onRange);
    m.stop();
  }
  const m = el.__m, st = m.stage;
  if (d.status !== 'ok' || pl.status !== 'ok') {
    m.stop(); m.render = null; m.setup = null; st.replaceChildren(); m.foot.replaceChildren(); m.strip.replaceChildren();
    VF.fail(st, d.status !== 'ok' ? d.status : pl.status);
    return;
  }
  st.classList.remove('dash-skeleton');
  const rows = d.data;
  const place = new Map(pl.data.map((p) => [p.place, p]));
  const byDate = d3.group(rows, (r) => r.date);
  const allDates = [...byDate.keys()].sort();
  const lastDate = allDates[allDates.length - 1];
  const years = [...new Set(allDates.map((x) => x.slice(0, 4)))];
  /* opens on 2022 onward (the one-renewal-date era); earlier years stay in the From menu */
  if (m.from == null || !years.includes(m.from)) m.from = years.includes('2022') ? '2022' : years[0];
  if (m.to == null || !years.includes(m.to)) m.to = years[years.length - 1];
  [[m.selFrom, m.from], [m.selTo, m.to]].forEach(([sel, v]) => { sel.replaceChildren(...years.map((y) => { const o = document.createElement('option'); o.value = y; o.textContent = y; return o; })); sel.value = v; });
  const k = Math.cos(40.2 * Math.PI / 180);
  const px = VF.MONTCO.map(([a, b]) => [a * k, -b]);
  const x0 = d3.min(px, (p) => p[0]), x1 = d3.max(px, (p) => p[0]), y0 = d3.min(px, (p) => p[1]), y1 = d3.max(px, (p) => p[1]);
  const wide = !!(window.matchMedia && window.matchMedia('(min-width: 761px)').matches);
  const ar = (y1 - y0) / (x1 - x0);
  const fitW = wide ? Math.round((Math.max(360, window.innerHeight * 0.7) - 36) / ar + 36) : Infinity;
  const w = Math.max(240, Math.min(st.clientWidth, fitW));
  const pad = 18, s = (w - 2 * pad) / (x1 - x0), h = Math.round((y1 - y0) * s + 2 * pad);
  const P = (lon, lat) => [pad + (lon * k - x0) * s, pad + (-lat - y0) * s];
  const outline = 'M' + VF.MONTCO.map(([a, b]) => P(a, b).join(',')).join('L') + 'Z';
  st.replaceChildren();
  const svg = d3.select(st).append('svg').attr('width', w).attr('height', h).attr('role', 'img');
  const defs = svg.append('defs');
  const rg = defs.append('radialGradient').attr('id', 'vfHeatH');
  rg.append('stop').attr('offset', '0%').style('stop-color', VF.C[0]).style('stop-opacity', 0.5);
  rg.append('stop').attr('offset', '45%').style('stop-color', VF.C[4]).style('stop-opacity', 0.2);
  rg.append('stop').attr('offset', '100%').style('stop-color', VF.C[4]).style('stop-opacity', 0);
  defs.append('clipPath').attr('id', 'vfCountyClipH').append('path').attr('d', outline);
  svg.append('path').attr('class', 'vf-county').attr('d', outline);
  const gHeat = svg.append('g').attr('clip-path', 'url(#vfCountyClipH)');
  const gDots = svg.append('g');
  const gLab = svg.append('g');
  const big = svg.append('text').attr('class', 'vf-map-big').attr('x', pad).attr('y', h - pad - 44);
  const sub = svg.append('text').attr('class', 'vf-map-sub').attr('x', pad).attr('y', h - pad - 24);
  const sub2 = svg.append('text').attr('class', 'vf-map-sub').attr('x', pad).attr('y', h - pad - 6);
  const tip = d3.select(st).append('div').attr('class', 'vf-tip');
  const inPlaces = pl.data.filter((p) => p.in_county && p.lat != null);
  const cell = new Map(rows.map((r) => [r.place + '|' + r.date, r]));
  const rad = d3.scaleSqrt().domain([0, d3.max(rows.filter((r) => (place.get(r.place) || {}).in_county), (r) => r.members) || 1]).range([0, Math.max(16, w / 17)]);
  const key = (t) => t.place;
  m.setup = () => {
    m.frames = allDates.filter((x) => x.slice(0, 4) >= m.from && x.slice(0, 4) <= m.to);
    if (!m.frames.length) m.frames = allDates.slice(-1);
    m.range.min = 0; m.range.max = m.frames.length - 1; m.range.step = 1;
    if (m.i == null || m.i > m.frames.length - 1) m.i = m.frames.length - 1;
    drawStrip();
    m.render(false);
  };
  let stripBars = null;
  /* upright version for wide screens: months run top (oldest) to bottom (latest), joins to the right, losses to the left */
  const drawStripV = () => {
    const fr = m.frames.map((dt, i) => { const rs = byDate.get(dt) || []; return {dt, i, j: d3.sum(rs, (r) => r.joined || 0), l: d3.sum(rs, (r) => r.left || 0), first: dt === allDates[0]}; });
    const sw = Math.max(200, m.strip.clientWidth || 260), sh = Math.max(320, h - 48);
    const lw = 40, mt = 24, mb = 4, mid = lw + (sw - lw) / 2;
    const y = d3.scaleBand().domain(fr.map((f) => f.dt)).range([mt, sh - mb]).padding(fr.length > 60 ? 0.12 : 0.22);
    const x = d3.scaleLinear().domain([0, d3.max(fr, (f) => Math.max(f.j, f.l)) || 1]).range([0, (sw - lw) / 2 - 4]);
    m.strip.replaceChildren();
    const svg2 = d3.select(m.strip).append('svg').attr('width', sw).attr('height', sh).attr('role', 'img')
      .attr('aria-label', 'Businesses that joined (right) and left (left) each month from ' + VF.monLabel(fr[0].dt) + ' to ' + VF.monLabel(fr[fr.length - 1].dt) + '. Busiest month for joins: ' + VF.monLabel(fr.reduce((a, b) => (b.j > a.j ? b : a)).dt) + '; for losses: ' + VF.monLabel(fr.reduce((a, b) => (b.l > a.l ? b : a)).dt) + '.');
    svg2.append('line').attr('x1', mid).attr('x2', mid).attr('y1', mt).attr('y2', sh - mb).attr('class', 'vf-zero');
    svg2.append('text').attr('class', 'vf-tick').attr('x', mid - 6).attr('y', 12).attr('text-anchor', 'end').style('fill', VF.C[1]).style('font-weight', 700).text('◀ Canceled');
    svg2.append('text').attr('class', 'vf-tick').attr('x', mid + 6).attr('y', 12).attr('text-anchor', 'start').style('fill', VF.C[2]).style('font-weight', 700).text('Joined ▶');
    const g = svg2.append('g').selectAll('g').data(fr).join('g').style('cursor', 'pointer');
    const bh = y.bandwidth(), rr = Math.min(2, bh / 2);
    g.append('rect').attr('y', (f) => y(f.dt)).attr('height', bh).attr('x', mid + 1).attr('width', (f) => x(f.j)).attr('rx', rr).style('fill', VF.C[2]);
    g.append('rect').attr('y', (f) => y(f.dt)).attr('height', bh).attr('x', (f) => mid - 1 - x(f.l)).attr('width', (f) => x(f.l)).attr('rx', rr).style('fill', VF.C[1]);
    const yrs = d3.groups(fr, (f) => f.dt.slice(0, 4)).map(([yy, fs]) => ({yy, y0: y(fs[0].dt), y1: y(fs[fs.length - 1].dt) + bh}));
    const half = y.step() * y.padding() / 2;
    const avg = d3.mean(yrs, (o) => o.y1 - o.y0) || sh;
    const every = Math.max(1, Math.ceil(18 / avg)), lastK = yrs.length - 1;
    const gy = svg2.append('g');
    yrs.forEach((o, kk) => {
      if (kk) gy.append('line').attr('x1', 0).attr('x2', sw).attr('y1', o.y0 - half).attr('y2', o.y0 - half).style('stroke', 'var(--cds-chart-grid)');
      if ((lastK - kk) % every !== 0 || o.y1 - o.y0 < 12) return;
      gy.append('text').attr('class', 'vf-tick').attr('x', 0).attr('y', (o.y0 + o.y1) / 2).attr('dy', '0.32em').text(o.yy);
    });
    const tip2 = d3.select(m.strip).append('div').attr('class', 'vf-tip');
    g.append('rect').attr('x', 0).attr('width', sw).attr('y', (f) => y(f.dt) - y.step() * y.padding() / 2).attr('height', y.step()).attr('fill', 'transparent')
      .on('pointermove', (ev, f) => { VF.tipRows(tip2, VF.monLabel(f.dt), f.first ? [['First roster on file', '']] : [['Joined', '+' + VF.fmt(f.j)], ['Canceled', '−' + VF.fmt(f.l)]]); VF.place(tip2, m.strip, mid, Math.max(0, y(f.dt) - 70)); })
      .on('pointerleave', () => tip2.style('opacity', 0))
      .on('click', (ev, f) => { m.stop(); m.i = f.i; m.render(true); });
    stripBars = g;
  };
  const drawStrip = () => {
    if (wide) { drawStripV(); return; }
    const sw = Math.max(240, m.strip.clientWidth || w), sh = Math.round(Math.max(190, Math.min(260, sw * 0.3))), mid = Math.round((sh - 18) / 2);
    const fr = m.frames.map((dt, i) => { const rs = byDate.get(dt) || []; return {dt, i, j: d3.sum(rs, (r) => r.joined || 0), l: d3.sum(rs, (r) => r.left || 0), first: dt === allDates[0]}; });
    const x = d3.scaleBand().domain(fr.map((f) => f.dt)).range([0, sw]).padding(fr.length > 60 ? 0.12 : 0.22);
    const y = d3.scaleLinear().domain([0, d3.max(fr, (f) => Math.max(f.j, f.l)) || 1]).range([0, mid - 14]);
    m.strip.replaceChildren();
    const svg2 = d3.select(m.strip).append('svg').attr('width', sw).attr('height', sh).attr('role', 'img')
      .attr('aria-label', 'Businesses that joined (up) and left (down) each month from ' + VF.monLabel(fr[0].dt) + ' to ' + VF.monLabel(fr[fr.length - 1].dt) + '. Busiest month for joins: ' + VF.monLabel(fr.reduce((a, b) => (b.j > a.j ? b : a)).dt) + '; for losses: ' + VF.monLabel(fr.reduce((a, b) => (b.l > a.l ? b : a)).dt) + '.');
    svg2.append('line').attr('x1', 0).attr('x2', sw).attr('y1', mid).attr('y2', mid).attr('class', 'vf-zero');
    svg2.append('text').attr('class', 'vf-tick').attr('x', 2).attr('y', 12).style('fill', VF.C[2]).style('font-weight', 700).text('▲ Joined');
    svg2.append('text').attr('class', 'vf-tick').attr('x', 2).attr('y', sh - 22).style('fill', VF.C[1]).style('font-weight', 700).text('▼ Canceled');
    const g = svg2.append('g').selectAll('g').data(fr).join('g').style('cursor', 'pointer');
    g.append('rect').attr('x', (f) => x(f.dt)).attr('width', x.bandwidth()).attr('y', (f) => mid - y(f.j) - 1).attr('height', (f) => y(f.j)).attr('rx', Math.min(2, x.bandwidth() / 2)).style('fill', VF.C[2]);
    g.append('rect').attr('x', (f) => x(f.dt)).attr('width', x.bandwidth()).attr('y', mid + 1).attr('height', (f) => y(f.l)).attr('rx', Math.min(2, x.bandwidth() / 2)).style('fill', VF.C[1]);
    const yrs = d3.groups(fr, (f) => f.dt.slice(0, 4)).map(([yy, fs]) => ({yy, x0: x(fs[0].dt), x1: x(fs[fs.length - 1].dt) + x.bandwidth()}));
    const gy = svg2.append('g');
    const half = x.step() * x.padding() / 2;
    const full = yrs.filter((o) => o.x1 - o.x0 >= 14);
    const avg = d3.mean(full.length ? full : yrs, (o) => o.x1 - o.x0) || sw;
    const short = avg < 40;
    const tw = (short ? 3 : 4) * 7.4;
    const every = Math.max(1, Math.ceil((tw + 8) / avg));
    const lastK = yrs.length - 1;
    yrs.forEach((o, k) => {
      if (k) gy.append('line').attr('x1', o.x0 - half).attr('x2', o.x0 - half).attr('y1', sh - 15).attr('y2', sh - 1).style('stroke', 'var(--cds-chart-grid)');
      if ((lastK - k) % every !== 0 || o.x1 - o.x0 < 14) return;
      const cx = Math.max(tw / 2, Math.min(sw - tw / 2, (o.x0 + o.x1) / 2));
      gy.append('text').attr('class', 'vf-tick').attr('x', cx).attr('y', sh - 2).attr('text-anchor', 'middle').text(short ? "'" + o.yy.slice(2) : o.yy);
    });
    const tip2 = d3.select(m.strip).append('div').attr('class', 'vf-tip');
    g.append('rect').attr('x', (f) => x(f.dt) - x.step() * x.padding() / 2).attr('width', x.step()).attr('y', 0).attr('height', sh).attr('fill', 'transparent')
      .on('pointermove', (ev, f) => { VF.tipRows(tip2, VF.monLabel(f.dt), f.first ? [['First roster on file', '']] : [['Joined', '+' + VF.fmt(f.j)], ['Canceled', '−' + VF.fmt(f.l)]]); VF.place(tip2, m.strip, x(f.dt) + x.bandwidth() / 2, 0); })
      .on('pointerleave', () => tip2.style('opacity', 0))
      .on('click', (ev, f) => { m.stop(); m.i = f.i; m.render(true); });
    stripBars = g;
  };
  m.render = (animate) => {
    const i = Math.max(0, Math.min(m.frames.length - 1, m.i));
    const dt = m.frames[i], prevDt = allDates[allDates.indexOf(dt) - 1];
    m.range.value = i;
    const today = dt === lastDate;
    m.out.textContent = today ? 'Today' : VF.monLabel(dt);
    const yr = byDate.get(dt) || [];
    const first = dt === allDates[0];
    const towns = inPlaces.map((p) => { const c = cell.get(p.place + '|' + dt); return {place: p.place, lon: p.lon, lat: p.lat, n: c ? c.members : 0, j: c ? c.joined || 0 : 0, l: c ? c.left || 0 : 0}; });
    const all = d3.sum(yr, (r) => r.members), inside = d3.sum(towns, (t) => t.n);
    const J = d3.sum(yr, (r) => r.joined || 0), L = d3.sum(yr, (r) => r.left || 0);
    svg.attr('aria-label', 'Map of Montgomery County, ' + (today ? 'today' : VF.monLabel(dt)) + ': ' + inside + ' members in the county' + (first ? '' : ', ' + J + ' joined and ' + L + ' left across all locations since ' + VF.monLabel(prevDt)) + '.');
    const dur = animate && VF.motion() ? 380 : 0;
    const hot = new Set(towns.filter((t) => t.n > 0).sort((a, b) => b.n - a.n).slice(0, 6).map((t) => t.place));
    gHeat.selectAll('circle').data(towns, key).join('circle').attr('cx', (t) => P(t.lon, t.lat)[0]).attr('cy', (t) => P(t.lon, t.lat)[1]).attr('fill', 'url(#vfHeatH)')
      .classed('vf-breathe', (t) => hot.has(t.place)).style('animation-delay', (t, i) => ((i % 5) * 0.9).toFixed(1) + 's')
      .transition().duration(dur).attr('r', (t) => (t.n ? rad(t.n) * 3 + 10 : 0));
    const dots = gDots.selectAll('g').data(towns, key).join((en) => {
      const g = en.append('g').attr('transform', (t) => 'translate(' + P(t.lon, t.lat) + ')').style('cursor', 'pointer');
      g.append('circle').attr('class', 'vf-lost').attr('r', 0).style('fill', 'none').style('stroke', VF.C[1]).style('stroke-width', 2.5);
      g.append('circle').attr('class', 'vf-dot').attr('r', 0).style('fill', VF.C[0]).style('fill-opacity', 0.88).style('stroke', 'var(--color-bg)').style('stroke-width', 1);
      g.append('circle').attr('class', 'vf-ring').attr('r', 0).style('fill', 'none').style('stroke', VF.C[2]).style('stroke-width', 2.5);
      return g;
    });
    dots.select('.vf-dot').transition().duration(dur).attr('r', (t) => (t.n ? Math.max(2.5, rad(t.n)) : 0));
    dots.select('.vf-ring').transition().duration(dur).attr('r', (t) => (t.j && !first ? Math.max(2.5, rad(t.n)) + 3 : 0)).style('stroke-width', (t) => Math.min(6, 1.5 + t.j));
    const lost = dots.select('.vf-lost').interrupt();
    if (dur) lost.attr('r', (t) => (t.l && !first ? Math.max(2.5, rad(t.n)) + 3 : 0)).style('opacity', (t) => (t.l && !first ? 1 : 0)).style('stroke-dasharray', null).transition().duration(900).ease(d3.easeCubicOut).attr('r', (t) => (t.l && !first ? Math.max(2.5, rad(t.n)) + 13 : 0)).style('opacity', 0);
    else lost.attr('r', (t) => (t.l && !first ? Math.max(2.5, rad(t.n)) + 7 : 0)).style('opacity', 0.85).style('stroke-dasharray', '3 3');
    const placed = [];
    const lab = towns.filter((t) => t.n > 0).sort((a, b) => b.n - a.n).filter((t) => {
      if (placed.length >= Math.max(5, Math.floor(w / 80))) return false;
      const [cx, cy] = P(t.lon, t.lat), rr = Math.max(2.5, rad(t.n));
      const txt = t.place + ' ' + t.n, tw = txt.length * 6.8;
      let bx = cx + rr + 6; if (bx + tw > w - 4) bx = cx - rr - 6 - tw;
      const box = {x: bx, y: cy - 8, w: tw, h: 16};
      if (placed.some((b) => !(box.x > b.x + b.w || box.x + box.w < b.x || box.y > b.y + b.h || box.y + box.h < b.y))) return false;
      placed.push(box); t.lx = bx; t.ly = cy + 4; t.txt = txt;
      return true;
    });
    gLab.selectAll('text').data(lab, key).join('text').attr('class', 'vf-map-lbl').attr('x', (t) => t.lx).attr('y', (t) => t.ly).text((t) => t.txt);
    big.text(VF.fmt(all));
    sub.text((today ? 'members today' : 'members in ' + VF.monLabel(dt)) + ' · ' + VF.fmt(inside) + ' in Montco');
    sub2.text(first ? 'first roster on file' : '+' + VF.fmt(J) + ' joined · −' + VF.fmt(L) + ' left since ' + VF.monLabel(prevDt));
    if (m.stats) {
      const sb = document.createElement('b'); sb.textContent = VF.fmt(all);
      const s1 = document.createElement('span'); s1.textContent = today ? 'members today' : 'members in ' + VF.monLabel(dt);
      const s1b = document.createElement('span'); s1b.textContent = VF.fmt(inside) + ' in Montco';
      const s2 = document.createElement('span'); s2.textContent = first ? 'first roster on file' : '+' + VF.fmt(J) + ' joined · −' + VF.fmt(L) + ' left since ' + VF.monLabel(prevDt);
      m.stats.replaceChildren(sb, s1, s1b, s2);
    }
    const f0 = m.frames[0];
    dots.on('pointermove pointerdown', (ev, t) => {
      const c0 = cell.get(t.place + '|' + f0);
      VF.tipRows(tip, t.place + ' · ' + (today ? 'today' : VF.monLabel(dt)), [['Members', VF.fmt(t.n)]].concat(first ? [] : [['Joined this month', '+' + VF.fmt(t.j)], ['Left this month', '−' + VF.fmt(t.l)]]).concat(dt === f0 ? [] : [[VF.monLabel(f0) + ' → ' + (today ? 'today' : VF.monLabel(dt)), (c0 ? c0.members : 0) + ' → ' + t.n]]));
      const [cx, cy] = P(t.lon, t.lat);
      VF.place(tip, st, cx, Math.max(0, cy - 110));
    }).on('pointerleave', () => tip.style('opacity', 0));
    const outs = yr.filter((r) => !(place.get(r.place) || {}).in_county);
    const nf = d3.sum(outs.filter((r) => r.place === 'Location not found'), (r) => r.members);
    const oc = d3.sum(outs.filter((r) => r.place !== 'Location not found'), (r) => r.members);
    m.foot.replaceChildren();
    const mk = (label, val, c) => { const sp = document.createElement('span'); sp.className = 'vf-map-chip'; const ic = document.createElement('i'); ic.style.background = c; const b = document.createElement('b'); b.textContent = val; sp.append(ic, b, ' ' + label); return sp; };
    m.foot.append(mk('outside the county', VF.fmt(oc), '#4F7FD6'));
    if (nf) m.foot.append(mk('location not found yet', VF.fmt(nf), 'var(--cds-chart-muted)'));
    if (stripBars) stripBars.style('opacity', (f) => (f.i === i ? 1 : 0.4));
  };
  m.setup();
});
