window.VF = {};
VF.fmt = d3.format(',');
VF.money = d3.format('$,.0f');
VF.moneyS = (v) => '$' + d3.format('.3~s')(v).replace('k', 'K');
VF.months = {Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December', Start: 'the start of the year'};
/* VFTCB Membership Brand, Night palette: blues, teal and greys, with pink kept for what needs attention */
VF.C = ['#35C2EA', '#FF6FA9', '#19D3C2', '#A9E6F4', '#0A9EDC', '#7FC8E0'];
VF.HI = VF.C[0];
VF.DISP = 'var(--font-anthropic-serif)';
/* year comparisons: this year in pink (Aja's call), past years in blues and teal */
VF.yearColor = (y) => ({'2022': '#4F7FD6', '2023': VF.C[4], '2024': '#7FC8E0', '2025': VF.C[2]})[y] || VF.C[5];
VF.coopColors = VF.C.slice(0, 5);
VF.motion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
VF.kpi = () => { const k = dash.data('kpi'); return k.status === 'ok' && k.data && k.data[0] ? k.data[0] : null; };
VF.years = () => { const d = dash.data('fluctuation'); return d.status === 'ok' ? [...new Set(d.data.map((r) => r.year))].sort() : []; };
VF.latest = () => { const y = VF.years(); return y[y.length - 1]; };
VF.focus = () => { const y = VF.years(); const p = (dash.params() || {}).focus; return y.includes(p) ? p : y[y.length - 1]; };
VF.yearCol = (y) => (y === VF.latest() ? VF.C[1] : VF.yearColor(y));
VF.countTo = (el, v, fmt) => {
  d3.select(el).interrupt();
  el.dataset.final = typeof v === 'number' ? fmt(v) : String(v);
  if (!el.__vfCounted && VF.motion() && typeof v === 'number') {
    el.__vfCounted = true;
    d3.select(el).transition().duration(1300).ease(d3.easeCubicOut).tween('text', () => { const i = d3.interpolateNumber(0, v); return (t) => { el.textContent = fmt(t === 1 ? v : Math.round(i(t))); }; });
  } else { el.__vfCounted = true; el.textContent = fmt(v); }
};
VF.num = (name, field, fmt) => dash.draw(name, (el) => {
  const r = VF.kpi();
  if (!r || r[field] == null) { d3.select(el).interrupt(); el.textContent = '—'; el.classList.toggle('dash-skeleton', !r && VF.kpiLoading()); return; }
  el.classList.remove('dash-skeleton');
  VF.countTo(el, r[field], fmt);
});
VF.kpiLoading = () => ['fluctuation', 'newjoins', 'coop'].map((id) => dash.data(id).status).includes('loading');
VF.text = (name, fn) => dash.draw(name, (el) => {
  const r = VF.kpi();
  if (!r) { el.textContent = '—'; el.classList.toggle('dash-skeleton', VF.kpiLoading()); return; }
  el.classList.remove('dash-skeleton');
  const v = fn(r, el);
  el.textContent = v == null ? '—' : v;
});
VF.signed = (v, f) => (v > 0 ? '+' : v < 0 ? '−' : '±') + f(Math.abs(v));
VF.tone = (el, v) => { el.classList.toggle('vf-good', v > 0); el.classList.toggle('vf-bad', v < 0); el.classList.toggle('vf-flat', v === 0); };
VF.state = (el, ids) => {
  const st = ids.map((id) => dash.data(id).status);
  if (st.every((s) => s === 'ok')) { el.classList.remove('dash-skeleton'); return true; }
  el.replaceChildren();
  if (st.includes('loading')) { el.classList.add('dash-skeleton'); return false; }
  el.classList.remove('dash-skeleton');
  if (st.includes('error') || st.includes('missing')) { const p = document.createElement('p'); p.className = 'vf-fail'; p.textContent = 'Failed to load'; el.appendChild(p); }
  return false;
};
VF.measure = (svg, str, cls) => { const n = svg.append('text').attr('class', cls).text(str); const l = n.node().getComputedTextLength(); n.remove(); return l; };
VF.place = (tip, el, px, py) => {
  const w = el.clientWidth, tw = tip.node().offsetWidth;
  let left = px + 14; if (left + tw > w) left = Math.max(0, px - 14 - tw);
  tip.style('left', left + 'px').style('top', Math.max(0, py) + 'px').style('opacity', 1);
};
VF.glow = (svg, id, color) => {
  const f = svg.append('defs').append('filter').attr('id', id).attr('x', '-20%').attr('y', '-20%').attr('width', '140%').attr('height', '140%');
  f.append('feGaussianBlur').attr('stdDeviation', 3.5).attr('result', 'b');
  const m = f.append('feMerge'); m.append('feMergeNode').attr('in', 'b'); m.append('feMergeNode').attr('in', 'SourceGraphic');
  return 'url(#' + id + ')';
};
/* Fill to the card beside: when a chart's card sits next to another card, return the chart height that makes
   both cards end level (clamped to lo..hi). Layout offsets are used, so the reveal animation can't skew it.
   When the neighbour's content changes size later (its data arrives), redraw() runs again. */
VF.fillTo = (el, h0, lo, hi, redraw) => {
  const card = el.closest('.vf-card'), row = card && card.parentElement;
  if (!card || !row || card.offsetWidth >= row.clientWidth * 0.8) return h0;
  const nb = [...row.children].find((c) => c !== card && c.classList.contains('vf-card') && Math.abs(c.offsetTop - card.offsetTop) < 4);
  const last = nb && nb.lastElementChild;
  if (!last) return h0;
  const natOf = () => last.offsetTop + last.offsetHeight + parseFloat(getComputedStyle(nb).paddingBottom || 0);
  if (redraw && !el.__vfFillObs && window.ResizeObserver) {
    let prev = natOf();
    el.__vfFillObs = new ResizeObserver(() => { const n = natOf(); if (Math.abs(n - prev) > 6) { prev = n; redraw(); } });
    el.__vfFillObs.observe(last);
  }
  const lc = card.lastElementChild;
  const after = lc && lc !== el ? Math.max(0, lc.offsetTop + lc.offsetHeight - (el.offsetTop + el.offsetHeight)) : 0;
  const avail = natOf() - el.offsetTop - after - parseFloat(getComputedStyle(card).paddingBottom || 0);
  return avail > 0 ? Math.round(Math.max(lo, Math.min(hi, avail))) : h0;
};

/* Multi-line chart: rows [{s, x, y}] */
VF.lines = function (el, o) {
  const w = Math.max(260, el.clientWidth);
  const h = Math.round(Math.max(250, Math.min(390, w * 0.5)));
  el.replaceChildren();
  const svg = d3.select(el).append('svg').attr('width', w).attr('height', h).attr('role', 'img').attr('aria-label', o.aria);
  const glow = VF.glow(svg, 'vfGlow-' + el.id, VF.yearCol(o.current));
  const vals = o.rows.map((r) => r.y).concat(o.goal != null ? [o.goal] : []);
  const y = d3.scaleLinear().domain(o.yZero ? [0, d3.max(vals)] : d3.extent(vals)).nice();
  const yTicks = y.ticks(w < 420 ? 4 : 6);
  const last = (s) => { const p = o.rows.filter((r) => r.s === s); return p[p.length - 1]; };
  const endTxt = (s) => s + '  ' + o.yFmt(last(s).y);
  const ml = 0; /* grid lock: the plot starts on the card's content edge; y labels sit inside, above their gridline */
  /* phones: no column of year labels down the right (the year buttons above are the key) */
  const compact = w < 560;
  const mr = compact ? 8 : (d3.max(o.series, (s) => (last(s) ? VF.measure(svg, endTxt(s), 'vf-end vf-end-cur') : 0)) || 0) + 18;
  const mt = 16, mb = 28;
  const x = d3.scaleLinear().domain(o.xDomain).range([ml, w - mr]);
  y.range([h - mb, mt]);
  const color = (s) => VF.yearCol(s);
  const grad = svg.select('defs').append('linearGradient').attr('id', 'vfArea-' + el.id).attr('x1', 0).attr('x2', 0).attr('y1', 0).attr('y2', 1);
  grad.append('stop').attr('offset', '0%').style('stop-color', color(o.current)).style('stop-opacity', 0.22);
  grad.append('stop').attr('offset', '100%').style('stop-color', color(o.current)).style('stop-opacity', 0);
  svg.append('g').selectAll('line').data(yTicks).join('line').attr('class', 'vf-grid').attr('x1', ml).attr('x2', w - mr).attr('y1', (d) => y(d)).attr('y2', (d) => y(d));
  svg.append('g').selectAll('text').data(yTicks).join('text').attr('class', 'vf-tick').attr('x', 0).attr('y', (d) => y(d) - 5).attr('text-anchor', 'start').attr('paint-order', 'stroke').style('stroke', 'var(--color-panel)').style('stroke-width', 3).style('stroke-linejoin', 'round').text(o.yFmt);
  const lw = (d3.max(o.ticks, (t) => VF.measure(svg, t.label, 'vf-tick')) || 20) + 12;
  const every = Math.max(1, Math.ceil(o.ticks.length * lw / Math.max(1, w - ml - mr)));
  svg.append('g').selectAll('text').data(o.ticks.filter((t, i) => i % every === 0)).join('text').attr('class', 'vf-tick').attr('x', (d) => x(d.x)).attr('y', h - mb + 18).attr('text-anchor', 'middle').text((d) => d.label);
  const curRows = o.rows.filter((r) => r.s === o.current);
  if (curRows.length) svg.append('path').attr('d', d3.area().x((d) => x(d.x)).y0(h - mb).y1((d) => y(d.y))(curRows)).attr('fill', 'url(#vfArea-' + el.id + ')');
  if (o.goal != null) {
    svg.append('line').attr('class', 'vf-ref').attr('x1', ml).attr('x2', w - mr).attr('y1', y(o.goal)).attr('y2', y(o.goal));
    svg.append('text').attr('class', 'vf-ref-label').attr('x', ml + 6).attr('y', y(o.goal) - 7).text('GOAL · ' + o.yFmt(o.goal));
  }
  const others = o.series.filter((s) => s !== o.current);
  const line = d3.line().x((d) => x(d.x)).y((d) => y(d.y));
  const order = others.concat(o.series.includes(o.current) ? [o.current] : []);
  const paths = svg.append('g').selectAll('path').data(order).join('path')
    .attr('fill', 'none').attr('stroke-linejoin', 'round').attr('stroke-linecap', 'round')
    .attr('d', (s) => line(o.rows.filter((r) => r.s === s)))
    .attr('filter', (s) => (s === o.current ? glow : null))
    .style('stroke', color).style('stroke-width', (s) => (s === o.current ? 3.6 : 1.8)).style('opacity', (s) => (s === o.current ? 1 : 0.4));
  svg.append('g').selectAll('circle').data(curRows).join('circle')
    .attr('cx', (d) => x(d.x)).attr('cy', (d) => y(d.y)).attr('r', 3).style('fill', 'var(--color-panel)').style('stroke', color(o.current)).style('stroke-width', 2);
  const lp = last(o.current);
  if (lp) { svg.append('circle').attr('class', 'vf-pulse').attr('cx', x(lp.x)).attr('cy', y(lp.y)).attr('r', 6).style('fill', color(o.current)); svg.append('circle').attr('cx', x(lp.x)).attr('cy', y(lp.y)).attr('r', 6).style('fill', color(o.current)).attr('filter', glow); }
  if (compact && lp) svg.append('text').attr('class', 'vf-end vf-end-cur').attr('x', x(lp.x) - 10).attr('y', y(lp.y) - 12).attr('text-anchor', 'end')
    .attr('paint-order', 'stroke').style('stroke', 'var(--color-panel)').style('stroke-width', 4).style('stroke-linejoin', 'round').text(o.current + ' · ' + o.yFmt(lp.y));
  const ends = compact ? [] : o.series.map((s) => ({s, p: last(s)})).filter((e) => e.p).map((e) => ({...e, ty: y(e.p.y)})).sort((a, b) => a.ty - b.ty);
  for (let i = 1; i < ends.length; i++) if (ends[i].ty - ends[i - 1].ty < 15) ends[i].ty = ends[i - 1].ty + 15;
  const over = ends.length ? ends[ends.length - 1].ty - (h - mb) : 0;
  if (over > 0) ends.forEach((e) => { e.ty -= over; });
  svg.append('g').selectAll('line').data(ends.filter((e) => x(e.p.x) < w - mr - 2)).join('line')
    .attr('x1', (e) => x(e.p.x) + 6).attr('y1', (e) => y(e.p.y)).attr('x2', w - mr + 4).attr('y2', (e) => e.ty)
    .style('stroke', color).style('stroke-dasharray', '2 3').style('opacity', 0.7);
  svg.append('g').selectAll('text').data(ends).join('text')
    .attr('class', (e) => 'vf-end' + (e.s === o.current ? ' vf-end-cur' : ''))
    .attr('x', w - mr + 8).attr('y', (e) => e.ty).attr('dy', '0.32em').text((e) => endTxt(e.s));
  if (el.__vfFocus !== o.current && VF.motion()) {
    el.__vfFocus = o.current;
    const cp = paths.filter((s) => s === o.current).node();
    if (cp) { const L = cp.getTotalLength(); d3.select(cp).style('stroke-dasharray', L + ' ' + L).style('stroke-dashoffset', L).transition().duration(1400).ease(d3.easeCubicOut).style('stroke-dashoffset', 0).on('end', function () { d3.select(this).style('stroke-dasharray', null); }); }
  }
  el.__vfDrawn = true;
  const tip = d3.select(el).append('div').attr('class', 'vf-tip');
  const rule = svg.insert('line', 'g').attr('class', 'vf-rule').attr('y1', mt).attr('y2', h - mb).style('opacity', 0);
  const xs = Array.from(new Set(o.rows.map((r) => r.x))).sort((a, b) => a - b);
  svg.append('rect').attr('x', ml).attr('y', mt).attr('width', Math.max(0, w - ml - mr)).attr('height', h - mt - mb).attr('fill', 'transparent').style('touch-action', 'pan-y')
    .on('pointermove pointerdown', (ev) => {
      const [px] = d3.pointer(ev); const xv = x.invert(px);
      const near = xs.reduce((a, b) => (Math.abs(b - xv) < Math.abs(a - xv) ? b : a));
      const pts = o.rows.filter((r) => r.x === near).sort((a, b) => b.y - a.y);
      rule.attr('x1', x(near)).attr('x2', x(near)).style('opacity', 1);
      tip.selectAll('*').remove();
      tip.append('div').attr('class', 'vf-tip-h').text(o.tipTitle(near));
      const rr = tip.selectAll('div.vf-tip-r').data(pts).join('div').attr('class', 'vf-tip-r');
      const lab = rr.append('span').style('font-weight', (d) => (d.s === o.current ? 800 : 600)); lab.append('i').attr('class', 'vf-tip-sw').style('background', (d) => color(d.s)); lab.append('span').text((d) => d.s);
      rr.append('b').text((d) => o.yFmt(d.y) + (o.delta ? (() => { const pv = o.rows.filter((r) => r.s === d.s && r.x < d.x).pop(); return pv ? '  (+' + VF.fmt(d.y - pv.y) + ')' : ''; })() : ''));
      VF.place(tip, el, x(near), mt);
    })
    .on('pointerleave', () => { tip.style('opacity', 0); rule.style('opacity', 0); });
};
