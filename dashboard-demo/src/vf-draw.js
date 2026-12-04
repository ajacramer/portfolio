/* Hero */
VF.text('asof', (r) => VF.months[r.as_of] || r.as_of);
VF.text('yr', (r) => r.year);
VF.num('h-big', 'current', VF.fmt);
VF.text('h-lead', (r) => (r.change_abs == null ? null : VF.fmt(r.change_abs)));
VF.text('h-leadword', (r) => (r.change == null ? 'compared with' : r.change > 0 ? 'ahead of' : r.change < 0 ? 'behind' : 'level with'));
VF.text('h-togo', (r) => VF.fmt(r.to_goal));
VF.text('h-goal', (r) => VF.fmt(r.goal));
VF.text('h-goal2', (r) => VF.fmt(r.goal));
dash.draw('goalstate', (el) => {
  const r = VF.kpi(); el.textContent = '';
  const met = r ? r.to_goal <= 0 : false;
  document.querySelectorAll('.vf-if-short').forEach((n) => { n.hidden = met; });
  document.querySelectorAll('.vf-if-met').forEach((n) => { n.hidden = !met; });
});

/* Sentences */
VF.text('n-lowgap', (r) => (r.low_gap_abs == null ? null : VF.fmt(r.low_gap_abs)));
VF.text('n-lowword', (r) => (r.low_gap == null ? 'compared with' : r.low_gap >= 0 ? 'above' : 'below'));
VF.text('n-newmonth', (r) => VF.months[r.ytd_month] || r.ytd_month);
VF.text('n-new', (r) => VF.fmt(r.ytd_new));
VF.text('n-newprior', (r) => (r.prior_ytd_new == null ? null : VF.fmt(r.prior_ytd_new)));

/* Trajectory */
dash.draw('traj', (el) => {
  if (!VF.state(el, ['fluctuation'])) return;
  const rows = dash.data('fluctuation').data;
  const r = VF.kpi();
  const series = [...new Set(rows.map((d) => d.year))].sort();
  const cur = VF.focus();
  const labels = new Map(rows.map((d) => [d.step, d.label]));
  const ticks = [...new Map(rows.filter((d) => /new joins/.test(d.label)).map((d) => [d.step, {x: d.step, label: d.month}])).values()].sort((a, b) => a.x - b.x);
  VF.lines(el, {
    rows: rows.map((d) => ({s: d.year, x: d.step, y: (r && d.year === r.year && d.step === d3.max(rows.filter((q) => q.year === d.year), (q) => q.step)) ? r.current : d.members})), series, current: cur,
    xDomain: [0, d3.max(rows, (d) => d.step)], ticks, yFmt: VF.fmt, goal: r ? r.goal : null,
    tipTitle: (x) => labels.get(x) || '', aria: 'Line chart of member count through each year from ' + series[0] + ' to ' + series[series.length - 1] + ', with ' + cur + ' highlighted and the goal as a dashed line.'
  });
});

/* Lows dumbbell */
dash.draw('dumbbell', (el) => {
  if (!VF.state(el, ['fluctuation'])) return;
  const rows = dash.data('lows').data || [];
  if (!rows.length) { el.replaceChildren(); return; }
  const latest = rows[rows.length - 1].year;
  const cur = VF.focus() || latest;
  const col = (y) => VF.yearCol(y);
  const w = Math.max(260, el.clientWidth);
  const rowH = 40, mt = 6, mb = 26;
  const h = mt + mb + rowH * rows.length;
  el.replaceChildren();
  const svg = d3.select(el).append('svg').attr('width', w).attr('height', h).attr('role', 'img').attr('aria-label', 'Each year’s lowest member count and its latest or year-end count, ' + rows[0].year + ' to ' + latest + '.');
  const glow = VF.glow(svg, 'vfDbGlow', VF.HI);
  const ml = (d3.max(rows, (d) => VF.measure(svg, d.year, 'vf-end vf-end-cur')) || 30) + 12;
  const pad = (d3.max(rows, (d) => VF.measure(svg, VF.fmt(d.latest), 'vf-val')) || 24) + 12;
  const x = d3.scaleLinear().domain([d3.min(rows, (d) => d.low), d3.max(rows, (d) => d.latest)]).nice().range([ml + pad, w - pad]);
  const y = d3.scaleBand().domain(rows.map((d) => d.year)).range([mt, h - mb]).padding(0.3);
  const ticks = x.ticks(w < 420 ? 4 : 6);
  svg.append('g').selectAll('line').data(ticks).join('line').attr('class', 'vf-grid').attr('x1', (d) => x(d)).attr('x2', (d) => x(d)).attr('y1', mt).attr('y2', h - mb);
  svg.append('g').selectAll('text').data(ticks).join('text').attr('class', 'vf-tick').attr('x', (d) => x(d)).attr('y', h - mb + 16).attr('text-anchor', 'middle').text(VF.fmt);
  const g = svg.append('g').selectAll('g').data(rows).join('g').attr('transform', (d) => 'translate(0,' + (y(d.year) + y.bandwidth() / 2) + ')');
  g.append('text').attr('class', (d) => 'vf-end' + (d.year === cur ? ' vf-end-cur' : '')).attr('x', ml - 12).attr('dy', '0.32em').attr('text-anchor', 'end').text((d) => d.year);
  g.append('line').attr('x1', (d) => x(d.low)).attr('x2', (d) => x(d.latest)).style('stroke', (d) => col(d.year)).style('stroke-width', (d) => (d.year === cur ? 5 : 3.5)).style('opacity', (d) => (d.year === cur ? 0.75 : 0.25)).attr('stroke-linecap', 'round');
  g.append('circle').attr('cx', (d) => x(d.low)).attr('r', 6).style('fill', 'var(--color-panel)').style('stroke', 'var(--color-fg-muted)').style('stroke-width', 2.5);
  g.append('circle').attr('cx', (d) => x(d.latest)).attr('r', (d) => (d.year === cur ? 8 : 6.5)).style('fill', (d) => col(d.year)).style('opacity', (d) => (d.year === cur ? 1 : 0.55)).attr('filter', (d) => (d.year === cur ? glow : null));
  g.append('text').attr('class', 'vf-val').attr('x', (d) => x(d.low) - 12).attr('dy', '0.32em').attr('text-anchor', 'end').text((d) => VF.fmt(d.low));
  g.append('text').attr('class', (d) => 'vf-val' + (d.year === cur ? ' vf-val-hi' : '')).attr('x', (d) => x(d.latest) + 13).attr('dy', '0.32em').text((d) => VF.fmt(d.latest));
  const tip = d3.select(el).append('div').attr('class', 'vf-tip');
  g.append('rect').attr('x', 0).attr('y', -y.bandwidth() / 2 - 4).attr('width', w).attr('height', y.bandwidth() + 8).attr('fill', 'transparent').style('touch-action', 'pan-y')
    .on('pointermove pointerdown', (ev, d) => {
      tip.selectAll('*').remove();
      tip.append('div').attr('class', 'vf-tip-h').text(d.year);
      [['Started at', VF.fmt(d.start)], ['Lowest', VF.fmt(d.low) + ' (' + d.low_when + ')'], [d.year === latest ? 'Latest' : 'Year end', VF.fmt(d.latest)], ['Climb from low', '+' + VF.fmt(d.recovered)]].forEach(([a, b]) => { const rr = tip.append('div').attr('class', 'vf-tip-r'); rr.append('span').text(a); rr.append('b').text(b); });
      VF.place(tip, el, x(d.latest), y(d.year) + y.bandwidth());
    }).on('pointerleave', () => tip.style('opacity', 0));
});

/* New joins */
dash.draw('joins', (el) => {
  if (!VF.state(el, ['newjoins'])) return;
  const rows = dash.data('newjoins').data;
  const series = [...new Set(rows.map((d) => d.year))].sort();
  const cur = VF.focus();
  const months = new Map(rows.map((d) => [d.m, d.month]));
  const ticks = [...months.entries()].sort((a, b) => a[0] - b[0]).map(([m, label]) => ({x: m, label}));
  /* the headline count is the official figure: the line's point for that month uses it, so chart and sentence agree */
  const k = VF.kpi();
  const yv = (d) => (k && k.ytd_new != null && String(d.year) === String(k.year) && String(d.month).slice(0, 3) === String(k.ytd_month || '').slice(0, 3) ? k.ytd_new : d.total);
  VF.lines(el, {
    rows: rows.map((d) => ({s: d.year, x: d.m, y: yv(d)})), series, current: cur,
    xDomain: [1, d3.max(rows, (d) => d.m)], ticks, yFmt: VF.fmt, yZero: true, delta: true,
    tipTitle: (x) => 'New members through ' + (VF.months[months.get(x)] || months.get(x)),
    aria: 'Line chart of the running total of new members by month for each year from ' + series[0] + ' to ' + series[series.length - 1] + ', with ' + cur + ' highlighted.'
  });
});

/* Year chips (one drawing, used in several sections) */
dash.draw('yearchips', (el) => {
  el.replaceChildren();
  const years = VF.years();
  if (!years.length) return;
  const f = VF.focus(), latest = VF.latest();
  years.forEach((y) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'vf-chip';
    b.setAttribute('aria-pressed', String(y === f));
    b.style.setProperty('--chip', VF.yearCol(y));
    const i = document.createElement('i'); i.style.background = VF.yearCol(y);
    b.append(i, document.createTextNode(y === latest ? y + ' · this year' : y));
    b.addEventListener('click', () => dash.setParams({focus: y === latest ? '' : y}));
    el.appendChild(b);
  });
});

/* Ins & outs: the equation */
VF.flowNum = (name, field, fmt) => dash.draw(name, (el) => {
  const d = dash.data('flowFocus');
  const r = d.status === 'ok' && d.data && d.data[0];
  if (!r) { d3.select(el).interrupt(); el.textContent = '—'; el.classList.toggle('dash-skeleton', dash.data('fluctuation').status === 'loading'); return; }
  el.classList.remove('dash-skeleton');
  if (typeof r[field] === 'number') {
    if (el.__vfYear !== r.year) { el.__vfCounted = false; el.__vfYear = r.year; }
    VF.countTo(el, r[field], fmt);
  } else el.textContent = fmt(r[field]);
});
VF.flowNum('f-year', 'year', String);
VF.flowNum('f-start', 'start', VF.fmt);
VF.flowNum('f-lost', 'lost', VF.fmt);
VF.flowNum('f-gained', 'gained', VF.fmt);
VF.flowNum('f-end', 'end', VF.fmt);
dash.draw('f-endlbl', (el) => {
  const d = dash.data('flowFocus');
  const r = d.status === 'ok' && d.data && d.data[0];
  el.textContent = r ? (r.is_latest ? 'Members now' : 'Ended the year') : '—';
});
