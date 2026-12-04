/* ---------- Members by business type: one streamgraph ---------- */
VF.TYPE_NICE = {'Accom.': 'Accommodations', 'Food & Bev': 'Food & beverage'};
dash.draw('mixstream', (el) => {
  const d = dash.data('mixall');
  if (!el.__ms) {
    el.__ms = {on: null};
    const bar = document.createElement('div'); bar.className = 'vf-chips vf-chips-sm vf-ms-chips'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Pick out a business type');
    const stage = document.createElement('div'); stage.className = 'vf-ms-stage';
    const note = document.createElement('p'); note.className = 'vf-kpi-sub vf-est-note';
    el.replaceChildren(bar, stage, note);
    Object.assign(el.__ms, {bar, stage, note});
  }
  const s = el.__ms, st = s.stage;
  if (d.status !== 'ok' || !d.data || !d.data.length) { st.replaceChildren(); VF.fail(st, d.status); return; }
  st.classList.remove('dash-skeleton'); el.classList.remove('dash-skeleton');
  const {years, est} = VF.mixYears(d);
  const first = years[0], last = years[years.length - 1];
  const blues = ['#35C2EA', '#0A9EDC', '#19D3C2', '#2B7FAE', '#7ADDE9'];
  const col = {}; d.data.forEach((r, i) => { col[r.type] = blues[i % blues.length]; });
  const types = d.data.slice().sort((a, b) => (b[last] || 0) - (a[last] || 0)).map((r) => r.type);
  const rows = years.map((y) => { const o = {y}; d.data.forEach((r) => { o[r.type] = r[y] || 0; }); return o; });
  const nice = (t) => VF.TYPE_NICE[t] || t;
  s.note.textContent = est.size ? VF.yearRuns([...est]) + ' are estimates from the year-end rosters; the bracketed years are the official figures.' : '';
  const render = () => {
    s.bar.replaceChildren();
    types.forEach((t) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'vf-chip'; b.style.setProperty('--chip', VF.C[1]);
      b.setAttribute('aria-pressed', String(s.on === t));
      try { const ic = VF.icon(VF.ICON_TYPE(t)); ic.style.color = s.on === t ? 'var(--color-bg)' : col[t]; b.appendChild(ic); } catch (e) {}
      const sp = document.createElement('span'); sp.textContent = nice(t); b.appendChild(sp);
      b.addEventListener('click', () => { s.on = s.on === t ? null : t; render(); });
      s.bar.appendChild(b);
    });
    st.replaceChildren();
    const w = Math.max(260, st.clientWidth), h = Math.round(Math.max(240, Math.min(340, w * 0.4)));
    /* phones: no column of % values down the right; the chart runs full width and each band's label carries its latest % */
    const compact = w < 560;
    const mr = compact ? 0 : 48, mt = est.size ? 28 : 6, mb = 26;
    const stack = d3.stack().keys(types.slice().reverse()).offset(d3.stackOffsetExpand)(rows);
    const x = d3.scalePoint().domain(years).range([0, w - mr]);
    const y = d3.scaleLinear().range([h - mb, mt]);
    const svg = d3.select(st).append('svg').attr('width', w).attr('height', h).attr('role', 'img')
      .attr('aria-label', 'Share of members by business type, ' + first + ' to ' + last + ': ' + types.map((t) => nice(t) + ' ' + rows[rows.length - 1][t] + '%').join(', ') + '.');
    const off = years.filter((yy) => !est.has(yy));
    if (off.length > 1 && est.size) {
      const xa = x(off[0]), xb = x(off[off.length - 1]);
      svg.append('path').attr('d', 'M' + xa + ',' + (mt - 4) + 'v-5H' + xb + 'v5').style('fill', 'none').style('stroke', VF.C[3]).style('stroke-width', 1.5);
      svg.append('text').attr('class', 'vf-tick').attr('x', (xa + xb) / 2).attr('y', mt - 13).attr('text-anchor', 'middle').style('fill', VF.C[3]).text('Official figures');
    }
    const area = d3.area().x((p) => x(p.data.y)).y0((p) => y(p[0]) - 1).y1((p) => y(p[1]) + 1).curve(d3.curveCatmullRom.alpha(0.5));
    const dim = (k) => s.on && k !== s.on;
    svg.append('g').selectAll('path').data(stack).join('path').attr('d', area)
      .style('fill', (L) => (L.key === s.on ? VF.C[1] : col[L.key])).style('opacity', (L) => (dim(L.key) ? 0.25 : 0.95));
    stack.forEach((L) => {
      if (compact) {
        const p = L[L.length - 1], bhl = y(p[0]) - y(p[1]);
        const txt = nice(L.key) + '  ' + rows[rows.length - 1][L.key] + '%', c = L.key === s.on ? VF.C[1] : col[L.key];
        if (bhl < 18 || VF.measure(svg, txt, 'vf-ms-lbl') > w - 16) return;
        svg.append('text').attr('class', 'vf-ms-lbl').attr('x', w - 8).attr('y', (y(p[0]) + y(p[1])) / 2).attr('dy', '0.32em').attr('text-anchor', 'end')
          .style('fill', d3.hsl(c).l > 0.5 ? '#171B37' : '#EEF6FA').style('opacity', dim(L.key) ? 0.45 : 1).style('pointer-events', 'none').text(txt);
        return;
      }
      let bi = 0, bh = 0; L.forEach((p, i) => { const hh = y(p[0]) - y(p[1]); if (i > 0 && i < L.length - 1 && hh > bh) { bh = hh; bi = i; } });
      const label = nice(L.key), c = L.key === s.on ? VF.C[1] : col[L.key];
      const lw = VF.measure(svg, label, 'vf-ms-lbl');
      if (bh < 18 || lw > Math.min(w * 0.45, 220)) return;
      const lx = Math.max(lw / 2 + 6, Math.min(w - mr - lw / 2 - 6, x(years[bi])));
      svg.append('text').attr('class', 'vf-ms-lbl').attr('x', lx).attr('y', (y(L[bi][0]) + y(L[bi][1])) / 2).attr('dy', '0.32em').attr('text-anchor', 'middle')
        .style('fill', d3.hsl(c).l > 0.5 ? '#171B37' : '#EEF6FA').style('opacity', dim(L.key) ? 0.45 : 1).style('pointer-events', 'none').text(label);
    });
    const ends = compact ? [] : stack.map((L) => { const p = L[L.length - 1]; return {k: L.key, v: rows[rows.length - 1][L.key], ty: (y(p[0]) + y(p[1])) / 2}; }).sort((a, b) => a.ty - b.ty);
    for (let i = 1; i < ends.length; i++) if (ends[i].ty - ends[i - 1].ty < 16) ends[i].ty = ends[i - 1].ty + 16;
    const over = ends.length ? ends[ends.length - 1].ty - (h - mb - 6) : 0;
    if (over > 0) ends.forEach((e) => { e.ty -= over; });
    svg.append('g').selectAll('text').data(ends).join('text').attr('class', (e) => 'vf-val' + (e.k === s.on ? ' vf-val-hi' : '')).attr('x', w - mr + 8).attr('y', (e) => e.ty).attr('dy', '0.32em')
      .style('opacity', (e) => (dim(e.k) ? 0.5 : 1)).text((e) => e.v + '%');
    const every = Math.max(1, Math.ceil(years.length * 44 / Math.max(1, w - mr)));
    const shown = years.filter((yy, i) => i % every === 0 && (yy === last || x(last) - x(yy) > 64));
    if (!shown.includes(last)) shown.push(last);
    svg.append('g').selectAll('text').data(shown).join('text').attr('class', 'vf-tick').attr('x', (yy) => x(yy)).attr('y', h - 6)
      .attr('text-anchor', (yy) => (yy === first ? 'start' : yy === last ? 'end' : 'middle')).text((yy) => yy);
    const tip = d3.select(st).append('div').attr('class', 'vf-tip');
    const rule = svg.append('line').attr('class', 'vf-rule').attr('y1', mt).attr('y2', h - mb).style('opacity', 0);
    svg.append('rect').attr('x', 0).attr('y', mt).attr('width', w - mr).attr('height', h - mt - mb).attr('fill', 'transparent').style('touch-action', 'pan-y')
      .on('pointermove pointerdown', (ev) => {
        const px = d3.pointer(ev)[0];
        const yy = years.reduce((a, b) => (Math.abs(x(b) - px) < Math.abs(x(a) - px) ? b : a));
        const r = rows.find((q) => q.y === yy);
        rule.attr('x1', x(yy)).attr('x2', x(yy)).style('opacity', 1);
        VF.tipRows(tip, yy + (est.has(yy) ? ' (estimate)' : ''), types.map((t) => [nice(t), r[t] + '%']));
        VF.place(tip, st, x(yy), mt);
      }).on('pointerleave', () => { tip.style('opacity', 0); rule.style('opacity', 0); });
  };
  render();
});

/* ---------- Growth: the year as a waterfall ---------- */
dash.draw('flowfall', function vfFlowfall(el) {
  if (!VF.state(el, ['monthly'])) return;
  const ff = dash.data('flowFocus'), fl = dash.data('flow');
  const r = ff.status === 'ok' && ff.data && ff.data[0];
  if (!r || r.start == null || fl.status !== 'ok') { el.replaceChildren(); return; }
  const months = (fl.data || []).filter((q) => String(q.year) === String(r.year)).sort((a, b) => a.m - b.m);
  if (!months.length) { el.replaceChildren(); return; }
  const prevYear = String(+r.year - 1);
  const steps = [{k: 'total', lab: 'Dec ' + "'" + prevYear.slice(2), v: r.start}];
  let run = r.start;
  months.forEach((q) => {
    steps.push({k: 'lost', q, a: run, b: run - q.lost}); run -= q.lost;
    steps.push({k: 'gained', q, a: run, b: run + q.gained}); run += q.gained;
  });
  const endV = r.end != null ? r.end : run;
  steps.push({k: 'total', lab: r.is_latest ? 'Now' : 'Dec ' + "'" + String(r.year).slice(2), v: endV, end: true});
  const vals = steps.flatMap((s) => (s.k === 'total' ? [s.v] : [s.a, s.b]));
  const lo = Math.floor((d3.min(vals) - 20) / 25) * 25, hi = Math.ceil((d3.max(vals) + 15) / 25) * 25;
  /* the chart grows so its card ends level with the month-by-month table beside it */
  const w = Math.max(260, el.clientWidth), h = VF.fillTo(el, Math.round(Math.max(240, Math.min(320, w * 0.44))), 240, 640, () => vfFlowfall(el));
  const mt = 22, mb = 26;
  el.replaceChildren();
  const svg = d3.select(el).append('svg').attr('width', w).attr('height', h).attr('role', 'img')
    .attr('aria-label', r.year + ' as a waterfall: started at ' + VF.fmt(r.start) + ', ' + VF.fmt(r.lost) + ' canceled and ' + VF.fmt(r.gained) + ' joined, ' + (r.is_latest ? 'now ' : 'ended at ') + VF.fmt(endV) + '.');
  const x = d3.scaleBand().domain(d3.range(steps.length)).range([0, w]).paddingInner(0.2);
  const y = d3.scaleLinear().domain([lo, hi]).range([h - mb, mt]);
  const ticks = y.ticks(4);
  svg.append('g').selectAll('line').data(ticks).join('line').attr('class', 'vf-grid').attr('x1', 0).attr('x2', w).attr('y1', y).attr('y2', y);
  const bw = x.bandwidth(), motion = el.__vfYear !== r.year && VF.motion();
  const under = [];
  el.__vfYear = r.year;
  steps.forEach((s, i) => {
    const bx = x(i);
    if (s.k === 'total') {
      const rect = svg.append('rect').attr('x', bx).attr('width', bw).attr('rx', Math.min(4, bw / 3)).style('fill', VF.C[0]).attr('y', y(s.v)).attr('height', y(lo) - y(s.v));
      svg.append('path').attr('d', 'M' + bx + ',' + (y(lo) - 5) + 'l' + bw / 3 + ',-5l' + bw / 3 + ',5l' + bw / 3 + ',-5').style('fill', 'none').style('stroke', 'var(--color-panel)').style('stroke-width', 2.5);
      svg.append('text').attr('class', 'vf-val vf-val-hi').attr('x', bx + bw / 2).attr('y', y(s.v) - 7).attr('text-anchor', s.end ? 'end' : 'start').attr('dx', s.end ? bw / 2 : -bw / 2).text(VF.fmt(s.v));
      under.push({x: bx + (s.end ? bw : 0), anc: s.end ? 'end' : 'start', t: s.lab, pri: 1});
      if (motion) rect.attr('y', y(lo)).attr('height', 0).transition().delay(s.end ? 150 + steps.length * 45 : 0).duration(500).ease(d3.easeCubicOut).attr('y', y(s.v)).attr('height', y(lo) - y(s.v));
      return;
    }
    const top = Math.max(s.a, s.b), bot = Math.min(s.a, s.b), n = Math.abs(s.a - s.b);
    if (n > 0) {
      const rect = svg.append('rect').attr('x', bx).attr('width', bw).attr('rx', Math.min(2, bw / 4)).style('fill', s.k === 'lost' ? VF.C[1] : VF.C[2]).attr('y', y(top)).attr('height', Math.max(2, y(bot) - y(top)));
      if (motion) rect.style('opacity', 0).transition().delay(120 + i * 45).duration(260).style('opacity', 1);
    }
    if (i < steps.length - 1) svg.append('line').attr('x1', bx + bw).attr('x2', x(i + 1)).attr('y1', y(s.b)).attr('y2', y(s.b)).style('stroke', 'var(--color-fg-muted)').style('stroke-dasharray', '2 2').style('opacity', 0.55);
    if (s.k === 'lost' && n >= 15) svg.append('text').attr('class', 'vf-val').attr('x', bx + bw / 2).attr('y', y(bot) + 14).attr('text-anchor', 'middle').style('fill', VF.C[1]).style('font-weight', 800).attr('paint-order', 'stroke').style('stroke', 'var(--color-panel)').style('stroke-width', 4).style('stroke-linejoin', 'round').text('−' + n);
    if (s.k === 'gained' && n >= 15) svg.append('text').attr('class', 'vf-val').attr('x', bx + bw / 2).attr('y', y(top) - 6).attr('text-anchor', 'middle').style('fill', VF.C[2]).style('font-weight', 800).attr('paint-order', 'stroke').style('stroke', 'var(--color-panel)').style('stroke-width', 4).style('stroke-linejoin', 'round').text('+' + n);
    if (s.k === 'gained') under.push({x: bx - (x.step() - bw) / 2, anc: 'middle', t: w < 520 ? s.q.month[0] : s.q.month, pri: 0});
  });
  const taken = [];
  under.sort((a, b) => b.pri - a.pri).forEach((u) => {
    const t = svg.append('text').attr('class', 'vf-tick').attr('x', u.x).attr('y', h - 6).attr('text-anchor', u.anc).text(u.t);
    const b = t.node().getBBox();
    if (taken.some((o) => b.x < o.x + o.width + 4 && b.x + b.width + 4 > o.x)) { t.remove(); return; }
    taken.push(b);
  });
  const tip = d3.select(el).append('div').attr('class', 'vf-tip');
  const hl = svg.insert('rect', ':first-child').attr('y', mt).attr('height', h - mt - mb).attr('rx', 6).style('fill', 'var(--color-fg)').style('opacity', 0);
  months.forEach((q, mi) => {
    const i = 1 + mi * 2, x0 = x(i) - (x.step() - bw) / 2, ww = x.step() * 2;
    const endOf = steps[i + 1].b;
    svg.append('rect').attr('x', x0).attr('width', ww).attr('y', mt).attr('height', h - mt - mb).attr('fill', 'transparent').style('touch-action', 'pan-y')
      .on('pointermove pointerdown', () => {
        hl.attr('x', x0).attr('width', ww).style('opacity', 0.06);
        VF.tipRows(tip, (VF.months[q.month] || q.month) + ' ' + q.year, [['Canceled', '−' + VF.fmt(q.lost)], ['Joined', '+' + VF.fmt(q.gained)], ['Members after', VF.fmt(endOf)]]);
        VF.place(tip, el, x0 + ww, mt);
      }).on('pointerleave', () => { tip.style('opacity', 0); hl.style('opacity', 0); });
  });
});

/* ---------- History: the long view with its story written on ---------- */
dash.draw('longnotes', (el) => {
  if (!VF.state(el, ['monthly'])) return;
  const P = dash.data('monthly').data.filter((r) => r.members != null).map((r) => ({...r, t: new Date(r.date + '-15')}));
  if (P.length < 2) { el.replaceChildren(); return; }
  const w = Math.max(260, el.clientWidth), h = Math.round(Math.max(280, Math.min(400, w * 0.42)));
  const mt = 44, mb = 26;
  el.replaceChildren();
  const peak = P.reduce((a, r) => (r.members > a.members ? r : a));
  const later = P.filter((r) => r.date > peak.date);
  const low = later.length ? later.reduce((a, r) => (r.members < a.members ? r : a)) : null;
  const last = P[P.length - 1];
  const svg = d3.select(el).append('svg').attr('width', w).attr('height', h).attr('role', 'img')
    .attr('aria-label', 'Members at each month end from ' + P[0].date + ' to ' + last.date + '. Peak ' + VF.fmt(peak.members) + ' in ' + peak.date + (low ? ', low ' + VF.fmt(low.members) + ' in ' + low.date : '') + ', now ' + VF.fmt(last.members) + '.');
  const x = d3.scaleTime().domain(d3.extent(P, (p) => p.t)).range([0, w]);
  const y = d3.scaleLinear().domain([0, Math.ceil(peak.members * 1.12 / 100) * 100]).range([h - mb, mt]);
  const t0 = x.domain()[0], t1 = x.domain()[1];
  const inRange = (d) => d >= t0 && d <= t1;
  const pa = new Date('2020-03-01'), pb = new Date('2021-06-30');
  if (inRange(pa)) svg.append('rect').attr('x', x(pa)).attr('width', x(d3.min([pb, t1])) - x(pa)).attr('y', mt).attr('height', h - mt - mb).style('fill', 'color-mix(in srgb, var(--c1) 9%, transparent)');
  const ticks = y.ticks(4);
  svg.append('g').selectAll('line').data(ticks).join('line').attr('class', 'vf-grid').attr('x1', 0).attr('x2', w).attr('y1', y).attr('y2', y);
  const yl = svg.append('g').selectAll('text').data(ticks.filter((v) => v > 0)).join('text').attr('class', 'vf-tick').attr('x', 0).attr('y', (v) => y(v) - 5).text(VF.fmt);
  const rc = new Date('2022-01-01');
  if (inRange(rc)) svg.append('line').attr('x1', x(rc)).attr('x2', x(rc)).attr('y1', mt).attr('y2', h - mb).style('stroke', VF.C[3]).style('stroke-width', 1.5).style('stroke-dasharray', '5 4');
  const gr = svg.append('defs').append('linearGradient').attr('id', 'vfLongGrad').attr('x1', 0).attr('x2', 0).attr('y1', 0).attr('y2', 1);
  gr.append('stop').attr('offset', '0%').style('stop-color', VF.C[0]).style('stop-opacity', 0.32);
  gr.append('stop').attr('offset', '100%').style('stop-color', VF.C[0]).style('stop-opacity', 0);
  svg.append('path').attr('d', d3.area().x((p) => x(p.t)).y0(y(0)).y1((p) => y(p.members))(P)).style('fill', 'url(#vfLongGrad)');
  const path = svg.append('path').attr('d', d3.line().x((p) => x(p.t)).y((p) => y(p.members))(P)).style('fill', 'none').style('stroke', VF.C[0]).style('stroke-width', 2.5).attr('stroke-linejoin', 'round');
  const yrs = d3.range(+P[0].year, +last.year + 1);
  const every = Math.max(1, Math.ceil(yrs.length * 44 / w));
  svg.append('g').selectAll('text').data(yrs.filter((yy, i) => i % every === 0)).join('text').attr('class', 'vf-tick').attr('x', (yy) => x(new Date(yy + '-01-15'))).attr('y', h - 6)
    .attr('text-anchor', (yy, i) => (i === 0 ? 'start' : 'middle')).text((yy) => yy);
  const boxes = [];
  yl.each(function () { const b = this.getBBox(); boxes.push(b); });
  const pts = P.map((p) => [x(p.t), y(p.members)]);
  const hitsLine = (b) => pts.some(([px, py]) => {
    if (px < b.x - 3 || px > b.x + b.width + 3) return false;
    return py > b.y - 4 && py < b.y + b.height + 4;
  });
  const clear = (b) => b.x >= 0 && b.x + b.width <= w && b.y >= 0 && b.y + b.height <= h - mb - 2 && !hitsLine(b)
    && !boxes.some((o) => b.x < o.x + o.width + 4 && b.x + b.width + 4 > o.x && b.y < o.y + o.height + 3 && b.y + b.height + 3 > o.y);
  const g = svg.append('g').style('pointer-events', 'none');
  const place = (ax, ay, lines, color, cands) => {
    const t = g.append('text').style('fill', color).attr('class', 'vf-ln-lbl');
    lines.forEach((l, i) => t.append('tspan').attr('dy', i ? '1.15em' : 0).style('font-weight', i ? 600 : 800).text(l));
    let chosen = null;
    for (const [dx, dy, anc] of cands) {
      t.attr('text-anchor', anc).attr('x', ax + dx).attr('y', ay + dy); t.selectAll('tspan').attr('x', ax + dx);
      const b = t.node().getBBox();
      if (clear(b)) { chosen = b; break; }
    }
    if (!chosen) { t.remove(); return null; }
    boxes.push(chosen);
    return chosen;
  };
  const around = [[10, -14, 'start'], [-10, -14, 'end'], [10, 24, 'start'], [-10, 24, 'end'], [-10, -32, 'end'], [10, -32, 'start'], [0, -32, 'middle'], [0, 38, 'middle'],
    [-16, -50, 'end'], [16, -50, 'start'], [14, 44, 'start'], [-14, 44, 'end'], [-24, 6, 'end'], [24, 6, 'start'], [-30, -66, 'end'], [30, 60, 'start']];
  const dot = (p, c) => { svg.append('circle').attr('cx', x(p.t)).attr('cy', y(p.members)).attr('r', 5).style('fill', c).style('stroke', 'var(--color-panel)').style('stroke-width', 2); boxes.push({x: x(p.t) - 6, y: y(p.members) - 6, width: 12, height: 12}); };
  const mo = (r) => (VF.months[r.month] || r.month).slice(0, 3) + ' ' + r.year;
  dot(peak, VF.C[3]); dot(last, VF.C[0]); if (low) dot(low, VF.C[1]);
  place(x(last.t), y(last.members), ['Today ' + VF.fmt(last.members)], VF.C[0], [[-10, -14, 'end'], [-10, 24, 'end'], [-14, -32, 'end'], [-14, 40, 'end']]);
  place(x(peak.t), y(peak.members), ['Peak ' + VF.fmt(peak.members), mo(peak)], VF.C[3], around);
  if (low) place(x(low.t), y(low.members), ['Low ' + VF.fmt(low.members), mo(low)], VF.C[1], around.map(([dx, dy, a]) => [dx, Math.abs(dy), a]).concat(around));
  const tops = () => d3.range(0, 6).flatMap((k) => [[6, 14 + k * 17, 'start'], [-6, 14 + k * 17, 'end']]);
  if (inRange(pa)) place(x(pa), mt, ['Pandemic'], 'var(--color-fg-muted)', tops());
  if (inRange(rc)) place(x(rc), mt, ['Jan 2022:', 'one renewal date'], VF.C[3], tops());
  const tip = d3.select(el).append('div').attr('class', 'vf-tip');
  const rule = svg.append('line').attr('class', 'vf-rule').attr('y1', mt).attr('y2', h - mb).style('opacity', 0);
  const bis = d3.bisector((p) => p.t).center;
  svg.append('rect').attr('x', 0).attr('y', mt).attr('width', w).attr('height', h - mt - mb).attr('fill', 'transparent').style('touch-action', 'pan-y')
    .on('pointermove pointerdown', (ev) => {
      const p = P[bis(P, x.invert(d3.pointer(ev)[0]))];
      rule.attr('x1', x(p.t)).attr('x2', x(p.t)).style('opacity', 1);
      VF.tipRows(tip, (VF.months[p.month] || p.month) + ' ' + p.year, [['Members', VF.fmt(p.members)]].concat(p.new != null ? [['Joined', '+' + VF.fmt((p.new || 0) + (p.reinstated || 0))], ['Canceled', '−' + VF.fmt(p.canceled || 0)]] : []));
      VF.place(tip, el, x(p.t), mt);
    }).on('pointerleave', () => { tip.style('opacity', 0); rule.style('opacity', 0); });
  if (!el.__vfDrawn && VF.motion()) { const L = path.node().getTotalLength(); path.style('stroke-dasharray', L + ' ' + L).style('stroke-dashoffset', L).transition().duration(1600).ease(d3.easeCubicOut).style('stroke-dashoffset', 0).on('end', function () { d3.select(this).style('stroke-dasharray', null); }); }
  el.__vfDrawn = true;
});

/* ---------- Dues by month, all years at once: a radial calendar (one ring per year, inner = oldest) ---------- */
VF.duesRing = (st, rows, years) => {
  st.replaceChildren();
  const w = Math.max(240, Math.min(460, st.clientWidth));
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const R = w / 2 - 24, r0 = R * 0.3, band = (R - r0) / years.length;
  const gap = band < 14 ? 0.5 : 0.32, span = 2 * Math.PI - gap;
  const a0 = (m) => gap / 2 + m * span / 12;
  const ramp = d3.scaleLinear().domain([0, 0.3, 0.6, 1]).range(['#2E4FB0', '#0A9EDC', '#35C2EA', '#A6F0E8']).interpolate(d3.interpolateRgb);
  const vmax = d3.max(rows.filter((r) => years.includes(String(r.year))), (r) => r.dues) || 1;
  const col = (v) => ramp(Math.max(0, Math.min(1, v / vmax)));
  const svg = d3.select(st).append('svg').attr('viewBox', '0 0 ' + w + ' ' + w).attr('width', w).attr('height', w).attr('role', 'img')
    .attr('aria-label', 'Dues revenue by month for ' + years[0] + ' to ' + years[years.length - 1] + ' as rings, oldest year in the middle.');
  svg.style('display', 'block').style('margin', '0 auto');
  const g = svg.append('g').attr('transform', 'translate(' + w / 2 + ',' + w / 2 + ')');
  const arc = d3.arc().padAngle(0.014).cornerRadius(2);
  const tip = d3.select(st).append('div').attr('class', 'vf-tip');
  years.forEach((yy, yi) => M.forEach((m, mi) => {
    const r = rows.find((q) => String(q.year) === yy && q.m === mi + 1);
    if (!r || r.dues == null) return;
    const neg = r.dues <= 0;
    const d = {innerRadius: r0 + yi * band + 1, outerRadius: r0 + (yi + 1) * band - 1, startAngle: a0(mi), endAngle: a0(mi + 1)};
    g.append('path').attr('d', arc(d)).style('fill', neg ? 'color-mix(in srgb, var(--c1) 30%, transparent)' : col(r.dues)).style('stroke', neg ? VF.C[1] : 'none').style('stroke-width', neg ? 1 : 0)
      .on('pointermove pointerdown', (ev) => { VF.tipRows(tip, m + ' ' + yy, [['Dues', VF.money(r.dues)]]); const [px, py] = d3.pointer(ev, st); VF.place(tip, st, px, Math.max(0, py - 60)); })
      .on('pointerleave', () => tip.style('opacity', 0));
  }));
  years.forEach((yy, yi) => {
    if (band < 14 && !(yi === 0 || yy === '2022' || yi === years.length - 1)) return;
    g.append('text').attr('class', 'vf-tick').attr('x', 0).attr('y', -(r0 + (yi + 0.5) * band)).attr('dy', '0.35em').attr('text-anchor', 'middle')
      .style('font-size', Math.max(12, Math.min(12.8, band * 0.85)) + 'px').style('font-weight', yy === '2022' ? 800 : 600).style('fill', yy === '2022' ? VF.C[3] : null).text("'" + yy.slice(2));
  });
  const i22 = years.indexOf('2022');
  if (i22 > 0) g.append('circle').attr('r', r0 + i22 * band).style('fill', 'none').style('stroke', VF.C[3]).style('stroke-width', 1.5).style('stroke-dasharray', '4 4').style('pointer-events', 'none');
  M.forEach((m, mi) => { const a = (a0(mi) + a0(mi + 1)) / 2; g.append('text').attr('class', 'vf-tick').attr('x', Math.sin(a) * (R + 14)).attr('y', -Math.cos(a) * (R + 14)).attr('dy', '0.35em').attr('text-anchor', 'middle').text(m[0]); });
  const small = r0 < 56;
  g.append('text').attr('class', 'vf-ring-c').attr('text-anchor', 'middle').attr('dy', '-0.1em').text(small ? years[0] : years[0] + ' inside');
  g.append('text').attr('class', 'vf-ring-c').attr('text-anchor', 'middle').attr('dy', '1.2em').text(small ? '→ ' + years[years.length - 1] : years[years.length - 1] + ' outside');
  const key = document.createElement('div'); key.className = 'vf-heat-key vf-ring-key';
  const lo = document.createElement('span'); lo.textContent = 'Less';
  const strip = document.createElement('div'); strip.className = 'vf-heat-ramp';
  [0.05, 0.3, 0.55, 0.8, 1].forEach((t) => { const c = document.createElement('i'); c.style.background = ramp(t); strip.appendChild(c); });
  const hi = document.createElement('span'); hi.textContent = 'More dues';
  const ng = document.createElement('span'); ng.className = 'vf-ring-neg'; ng.textContent = 'None or refunds';
  const ln = document.createElement('span'); ln.className = 'vf-ring-22'; ln.textContent = '2022: one renewal date';
  key.append(lo, strip, hi, ng, ln);
  st.appendChild(key);
};
