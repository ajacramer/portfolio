/* ---------- Extra visual forms: gauge, liquid fill, heatmap, member dots ---------- */
VF.tipRows = (tip, head, pairs) => {
  tip.selectAll('*').remove();
  tip.append('div').attr('class', 'vf-tip-h').text(head);
  pairs.forEach(([a, b]) => { const q = tip.append('div').attr('class', 'vf-tip-r'); q.append('span').text(a); q.append('b').text(b); });
};
VF.fail = (el, status) => {
  el.classList.toggle('dash-skeleton', status === 'loading');
  if (status === 'error' || status === 'missing') { const p = document.createElement('p'); p.className = 'vf-fail'; p.textContent = 'Failed to load'; el.appendChild(p); }
};

/* Hero: segmented goal gauge */
dash.draw('gauge', (el) => {
  const r = VF.kpi();
  el.replaceChildren();
  el.classList.toggle('dash-skeleton', !r && VF.kpiLoading());
  if (!r) return;
  el.setAttribute('aria-label', VF.fmt(r.current) + ' of ' + VF.fmt(r.goal) + ' goal members' + (r.to_goal > 0 ? ', ' + VF.fmt(r.to_goal) + ' to go' : ', goal met'));
  const svg = d3.select(el).append('svg').attr('viewBox', '0 0 220 200').attr('aria-hidden', 'true');
  const glow = VF.glow(svg, 'vfGaugeGlow', VF.HI);
  const N = 25, cx = 110, cy = 118, R = 62, L = 30, W = 10;
  const frac = Math.max(0, Math.min(1, r.current / r.goal));
  const lit = Math.floor(frac * N + 1e-9);
  const col = d3.interpolateRgbBasis([VF.C[4], VF.C[0], VF.C[2]]);
  const segs = d3.range(N).map((i) => ({i, a: -120 + i * 240 / (N - 1), on: i < lit, next: i === lit && frac < 1}));
  const g = svg.append('g').attr('transform', 'translate(' + cx + ',' + cy + ')');
  const pills = g.selectAll('rect').data(segs).join('rect')
    .attr('x', -W / 2).attr('y', -(R + L)).attr('width', W).attr('height', L).attr('rx', W / 2)
    .attr('transform', (d) => 'rotate(' + d.a + ')')
    .attr('class', (d) => (d.next ? 'vf-gauge-next' : null))
    .style('fill', (d) => (d.on ? col(d.i / (N - 1)) : 'var(--color-border-line)'))
    .attr('filter', (d) => (d.on ? glow : null));
  if (!el.__vfDrawn && VF.motion()) {
    pills.filter((d) => d.on).style('fill', 'var(--color-border-line)').transition().delay((d) => 200 + d.i * 45).duration(260).style('fill', (d) => col(d.i / (N - 1)));
  }
  el.__vfDrawn = true;
  /* ambient: a soft light travels along the lit segments every few seconds */
  g.selectAll('rect.vf-sweep').data(segs.filter((d) => d.on)).join('rect').attr('class', 'vf-sweep')
    .attr('x', -W / 2).attr('y', -(R + L)).attr('width', W).attr('height', L).attr('rx', W / 2)
    .attr('transform', (d) => 'rotate(' + d.a + ')').style('fill', '#EAF7FC').style('opacity', 0).style('pointer-events', 'none')
    .style('animation-delay', (d) => (2.4 + d.i * 0.07).toFixed(2) + 's');
  const met = r.to_goal <= 0;
  const t = (y, txt, size, opts) => g.append('text').attr('text-anchor', 'middle').attr('y', y).style('font-family', VF.DISP).style('font-style', 'italic').style('font-weight', 800)
    .style('font-size', size).style('letter-spacing', (opts && opts.ls) || 0).style('fill', (opts && opts.fill) || 'var(--color-fg)').text(txt);
  t(met ? 4 : 8, met ? 'GOAL MET' : VF.fmt(r.to_goal), met ? '30px' : '66px', {fill: met ? VF.C[2] : VF.C[1]});
  t(met ? 26 : 38, met ? VF.fmt(r.current) + ' MEMBERS' : 'TO GOAL', '13px', {ls: '.14em', fill: 'var(--color-fg-muted)'});
  t(met ? 46 : 58, VF.fmt(r.current) + ' / ' + VF.fmt(r.goal), '15px', {ls: '.06em', fill: VF.C[0]});
  const end = (deg) => [Math.sin(deg * Math.PI / 180) * (R + L / 2), -Math.cos(deg * Math.PI / 180) * (R + L / 2) + 26];
  [[-120, '0'], [120, VF.fmt(r.goal)]].forEach(([deg, s]) => g.append('text').attr('class', 'vf-tick').attr('text-anchor', 'middle').attr('x', end(deg)[0]).attr('y', end(deg)[1]).text(s));
});

/* Renewal rate as a liquid fill */
dash.draw('r-liquid', (el) => {
  const d = dash.data('retNow');
  el.replaceChildren();
  const r = d.status === 'ok' && d.data && d.data[0];
  if (!r) { VF.fail(el, d.status === 'ok' ? 'ok' : dash.data('retention').status); return; }
  el.classList.remove('dash-skeleton');
  const v = r.renewal_rate, frac = Math.max(0, Math.min(1, v / 100));
  const S = 128, C0 = 64, RR = 58, level = C0 + RR - 2 * RR * frac;
  const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + S + ' ' + S).attr('role', 'img').attr('aria-label', 'Renewal rate ' + v.toFixed(1) + '%');
  const id = 'vfLiq-' + (el.id || 'x');
  svg.append('defs').append('clipPath').attr('id', id).append('circle').attr('cx', C0).attr('cy', C0).attr('r', RR - 4);
  svg.append('circle').attr('cx', C0).attr('cy', C0).attr('r', RR).style('fill', 'none').style('stroke', VF.C[2]).style('stroke-width', 2).style('opacity', 0.7);
  const wave = (amp, len, off) => {
    const pts = d3.range(-S, 2 * S + 1, 4).map((x) => [x, level + amp * Math.sin((x + off) / len * 2 * Math.PI)]);
    return 'M' + pts.map((p) => p.join(',')).join('L') + 'L' + 2 * S + ',' + S + 'L' + -S + ',' + S + 'Z';
  };
  const g = svg.append('g').attr('clip-path', 'url(#' + id + ')');
  g.append('rect').attr('x', 0).attr('y', 0).attr('width', S).attr('height', S).style('fill', 'var(--color-bg)').style('opacity', 0.5);
  g.append('path').attr('class', 'vf-wave vf-wave-b').attr('d', wave(4, 64, 20)).style('fill', VF.C[0]).style('opacity', 0.45);
  g.append('path').attr('class', 'vf-wave').attr('d', wave(5, 64, 0)).style('fill', VF.C[2]).style('opacity', 0.85);
  svg.append('text').attr('x', C0).attr('y', C0 + 4).attr('text-anchor', 'middle').attr('class', 'vf-liq-num').text(v.toFixed(1) + '%');
  svg.append('text').attr('x', C0).attr('y', C0 + 22).attr('text-anchor', 'middle').attr('class', 'vf-liq-lbl').text('RENEWED');
});

/* Month-by-year heatmap of cancellations or new members */
dash.draw('heatmap', (el) => {
  const d = dash.data('monthly');
  if (!el.__h) {
    el.__h = {metric: 'canceled'};
    const bar = document.createElement('div'); bar.className = 'vf-chips'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Show');
    const mk = (key, label, color) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'vf-chip'; b.style.setProperty('--chip', color); b.dataset.k = key; const i = document.createElement('i'); i.style.background = color; b.append(i, label); b.addEventListener('click', () => { el.__h.metric = key; if (el.__h.render) el.__h.render(); }); return b; };
    bar.append(mk('canceled', 'Cancellations', VF.C[1]), mk('new', 'New members', VF.C[2]));
    const stage = document.createElement('div'); stage.className = 'vf-heat-stage';
    const key = document.createElement('div'); key.className = 'vf-heat-key';
    el.replaceChildren(bar, stage, key);
    Object.assign(el.__h, {bar, stage, key});
  }
  const h = el.__h, st = h.stage;
  h.render = () => {
  h.bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === h.metric)));
  st.replaceChildren(); h.key.replaceChildren();
  if (d.status !== 'ok') { VF.fail(st, d.status); return; }
  st.classList.remove('dash-skeleton');
  const rows = d.data.filter((r) => r.members != null);
  const years = [...new Set(rows.map((r) => String(r.year)))].sort();
  const M = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const color = h.metric === 'canceled' ? VF.C[1] : VF.C[2];
  const val = (r) => (r[h.metric] == null ? 0 : r[h.metric]);
  const max = d3.max(rows, val) || 1;
  const sc = d3.scaleLinear().domain([0, max]).range([0.12, 1]);
  const w = Math.max(240, st.clientWidth);
  const lw = 40, top = 18, gap = 3, cw = (w - lw) / 12, ch = Math.max(16, Math.min(26, cw * 0.55)), brk = 20;
  const yOf = (y) => top + years.indexOf(y) * (ch + gap) + (+y >= 2022 && years.includes('2021') ? brk : 0);
  const H = yOf(years[years.length - 1]) + ch + 4;
  const svg = d3.select(st).append('svg').attr('width', w).attr('height', H).attr('role', 'img')
    .attr('aria-label', 'Heatmap of ' + (h.metric === 'canceled' ? 'cancellations' : 'new members') + ' by month, ' + years[0] + ' to ' + years[years.length - 1] + '. The busiest month was ' + max + '.');
  svg.append('g').selectAll('text').data(M).join('text').attr('class', 'vf-tick').attr('x', (m, i) => lw + i * cw + cw / 2).attr('y', 12).attr('text-anchor', 'middle').text((m) => m);
  svg.append('g').selectAll('text').data(years).join('text').attr('class', 'vf-tick').attr('x', lw - 8).attr('y', (y) => yOf(y) + ch / 2).attr('dy', '0.32em').attr('text-anchor', 'end').text((y) => y);
  const cells = svg.append('g').selectAll('rect').data(rows).join('rect')
    .attr('x', (r) => lw + (r.m - 1) * cw + gap / 2).attr('y', (r) => yOf(String(r.year))).attr('width', Math.max(1, cw - gap)).attr('height', ch).attr('rx', 4)
    .style('fill', (r) => (val(r) ? color : 'var(--color-border-line)')).style('fill-opacity', (r) => (val(r) ? sc(val(r)) : 0.35));
  if (years.includes('2021') && years.includes('2022')) {
    const ly = yOf('2022') - brk / 2 - gap / 2;
    svg.append('line').attr('x1', lw).attr('x2', w).attr('y1', ly).attr('y2', ly).style('stroke', VF.C[3]).style('stroke-width', 1.5).style('stroke-dasharray', '5 4');
    const lab = svg.append('text').attr('class', 'vf-val vf-val-hi').attr('x', w).attr('y', ly - 4).attr('text-anchor', 'end').style('fill', VF.C[3]).style('font-size', '11px').text('2022 · every renewal moves to January');
    lab.attr('paint-order', 'stroke').style('stroke', 'var(--color-panel)').style('stroke-width', 4);
  }
  const tip = d3.select(st).append('div').attr('class', 'vf-tip');
  cells.on('pointermove pointerdown', (ev, r) => {
    VF.tipRows(tip, (VF.months[r.month] || r.month) + ' ' + r.year, [['Canceled', r.canceled == null ? '—' : VF.fmt(r.canceled)], ['New', r.new == null ? '—' : VF.fmt(r.new)], ['Members at month end', VF.fmt(r.members)]]);
    VF.place(tip, st, lw + (r.m - 1) * cw + cw / 2, Math.max(0, yOf(String(r.year)) - 70));
  }).on('pointerleave', () => tip.style('opacity', 0));
  const lo = document.createElement('span'); lo.textContent = 'Fewer';
  const hi = document.createElement('span'); hi.textContent = 'More (busiest: ' + max + ')';
  const strip = document.createElement('div'); strip.className = 'vf-heat-ramp';
  [0.14, 0.35, 0.55, 0.78, 1].forEach((o) => { const c = document.createElement('i'); c.style.background = color; c.style.opacity = o; strip.appendChild(c); });
  h.key.append(lo, strip, hi);
  };
  h.render();
});

/* Every current member as a dot, shaded by when they joined */
VF.ERAS = [
  {name: '2001 or earlier', lo: -Infinity, hi: 2001, c: '#C9F2FC'},
  {name: '2002–2011', lo: 2002, hi: 2011, c: '#86DDF5'},
  {name: '2012–2016', lo: 2012, hi: 2016, c: '#35C2EA'},
  {name: '2017–2021', lo: 2017, hi: 2021, c: '#1A8CC4'},
  {name: '2022 on', lo: 2022, hi: Infinity, c: '#2A5E99'},
  {name: 'Join date not on file', lo: NaN, hi: NaN, c: '#3FB5C4'}
];
dash.draw('memberdots', (el) => {
  const d = dash.data('tenure');
  if (!el.__d) {
    el.__d = {sel: null};
    const key = document.createElement('div'); key.className = 'vf-chips vf-dots-key'; key.setAttribute('role', 'group'); key.setAttribute('aria-label', 'Highlight members who joined in');
    const stage = document.createElement('div'); stage.className = 'vf-dots-stage';
    el.replaceChildren(key, stage);
    Object.assign(el.__d, {key, stage});
  }
  const s = el.__d, st = s.stage;
  st.replaceChildren(); s.key.replaceChildren();
  if (d.status !== 'ok') { VF.fail(st, d.status); return; }
  st.classList.remove('dash-skeleton');
  const eraOf = (y) => VF.ERAS.findIndex((e) => +y >= e.lo && +y <= e.hi);
  const counts = VF.ERAS.map(() => 0);
  const dots = [];
  d.data.slice().sort((a, b) => a.year - b.year).forEach((r) => { const k = eraOf(r.year); counts[k] += r.members; for (let j = 0; j < r.members; j++) dots.push({k, year: r.year, since: r.since}); });
  /* members with no join date on file still count, so the grid totals today's member count */
  const kk = VF.kpi(), noDate = VF.ERAS.length - 1;
  for (let j = dots.length; kk && j < kk.current; j++) { dots.push({k: noDate, year: null, since: 'date not on file'}); counts[noDate] += 1; }
  const w = Math.max(260, st.clientWidth), pitch = w < 420 ? 10 : 12, rad = pitch * 0.36;
  const cols = Math.floor(w / pitch), H = Math.ceil(dots.length / cols) * pitch;
  const svg = d3.select(st).append('svg').attr('width', w).attr('height', H).attr('role', 'img')
    .attr('aria-label', dots.length + ' current members as dots by the year they joined: ' + VF.ERAS.map((e, i) => counts[i] + ' ' + e.name).join(', ') + '.');
  const circ = svg.append('g').selectAll('circle').data(dots).join('circle')
    .attr('cx', (p, i) => (i % cols) * pitch + pitch / 2).attr('cy', (p, i) => Math.floor(i / cols) * pitch + pitch / 2).attr('r', rad)
    .style('fill', (p) => VF.ERAS[p.k].c);
  if (!el.__vfDrawn && VF.motion()) circ.attr('r', 0).transition().delay((p, i) => i * 2).duration(300).attr('r', rad);
  el.__vfDrawn = true;
  const tip = d3.select(st).append('div').attr('class', 'vf-tip');
  circ.on('pointermove pointerdown', (ev, p) => {
    VF.tipRows(tip, 'Joined ' + (p.since || p.year), [[VF.ERAS[p.k].name, VF.fmt(counts[p.k]) + ' members']]);
    const [x, y] = d3.pointer(ev, st); VF.place(tip, st, x, Math.max(0, y - 60));
  }).on('pointerleave', () => tip.style('opacity', 0));
  const apply = () => { circ.style('opacity', (p) => (s.sel == null || p.k === s.sel ? 1 : 0.12)); s.key.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.k === s.sel))); };
  VF.ERAS.forEach((e, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vf-chip'; b.dataset.k = i; b.style.setProperty('--chip', e.c);
    const sw = document.createElement('i'); sw.style.background = e.c;
    const n = document.createElement('b'); n.textContent = VF.fmt(counts[i]);
    b.append(sw, n, ' ' + e.name);
    b.addEventListener('click', () => { s.sel = s.sel === i ? null : i; apply(); });
    s.key.appendChild(b);
  });
  apply();
});

/* Business-type share: official chart years, plus estimated years */
dash.calc('mixall', {
  title: 'Members by business type, every year',
  description: 'Official shares, with the estimated years filling the years the official chart does not cover. est lists the estimated years.',
  inputs: ['mix', 'mixest'],
  fn: (mix, est) => {
    const by = new Map();
    const estYears = new Set();
    mix.forEach((r) => { const o = {type: r.type}; Object.keys(r).filter((k) => /^\d{4}$/.test(k) && r[k] != null).forEach((k) => { o[k] = r[k]; }); by.set(r.type, o); });
    (est || []).forEach((r) => {
      const o = by.get(r.type) || {type: r.type};
      if (o[r.year] == null) { o[r.year] = r.share; estYears.add(String(r.year)); }
      by.set(r.type, o);
    });
    const e = [...estYears].sort().join(',');
    return [...by.values()].map((o) => ({...o, est: e}));
  }
});
VF.yearRuns = (ys) => {
  const s = ys.map(Number).sort((a, b) => a - b), out = [];
  s.forEach((y) => { const l = out[out.length - 1]; if (l && y === l[1] + 1) l[1] = y; else out.push([y, y]); });
  return out.map(([a, b]) => (a === b ? String(a) : a + '–' + b)).join(' and ');
};
VF.mixYears = (d) => {
  const ys = new Set();
  d.data.forEach((r) => Object.keys(r).forEach((k) => { if (/^\d{4}$/.test(k)) ys.add(k); }));
  const est = new Set(((d.data[0] && d.data[0].est) || '').split(',').filter(Boolean));
  return {years: [...ys].sort(), est};
};
dash.draw('mixhead', (el) => {
  const d = dash.data('mixall');
  if (d.status !== 'ok' || !d.data.length) return;
  const {years, est} = VF.mixYears(d);
  el.replaceChildren();
  const h = document.createElement('th'); h.textContent = 'Business type'; el.appendChild(h);
  years.forEach((y) => { const th = document.createElement('th'); th.textContent = y + (est.has(y) ? '*' : ''); el.appendChild(th); });
});
dash.draw('mixtable', (el) => {
  const d = dash.data('mixall');
  el.replaceChildren();
  if (d.status !== 'ok') return;
  const {years} = VF.mixYears(d);
  const max = d3.max(d.data, (r) => d3.max(years, (y) => r[y] || 0)) || 1;
  d.data.forEach((r) => {
    const tr = document.createElement('tr');
    const th = document.createElement('td'); th.textContent = r.type; tr.appendChild(th);
    years.forEach((y) => {
      const td = document.createElement('td'); td.className = 'vf-cell';
      td.textContent = r[y] == null ? '—' : r[y] + '%';
      if (r[y] != null) td.style.background = 'color-mix(in srgb, ' + VF.C[0] + ' ' + Math.round(8 + 40 * r[y] / max) + '%, transparent)';
      tr.appendChild(td);
    });
    el.appendChild(tr);
  });
});
