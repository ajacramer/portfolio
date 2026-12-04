/* ---------- Calculations on the data files ---------- */
dash.calc('retNow', {
  title: 'This year’s renewal rate',
  description: 'The latest year’s row of the renewal file, with the number of members who left.',
  inputs: ['retention'],
  fn: (ret) => {
    if (!ret.length) return [];
    const r = ret[ret.length - 1];
    return [{...r, left: r.members_then - r.still_members}];
  }
});

dash.calc('duesYear', {
  title: 'Dues revenue by year',
  description: 'Dues revenue booked each year, summed from the monthly figures, and how many months each year has so far.',
  inputs: ['monthly'],
  fn: (months) => {
    const by = new Map();
    months.filter((r) => r.dues != null).forEach((r) => {
      const o = by.get(r.year) || {year: r.year, total: 0, months: 0, last_month: r.month};
      o.total += r.dues; o.months += 1; o.last_month = r.month;
      by.set(r.year, o);
    });
    const out = [...by.values()].map((o) => ({...o, total: Math.round(o.total), partial: o.months < 12})).sort((a, b) => +a.year - +b.year);
    const last = out[out.length - 1];
    if (last && last.partial) {
      const same = months.filter((r) => +r.year === +last.year - 1 && r.dues != null && r.m <= last.months).reduce((s, r) => s + r.dues, 0);
      last.prior_same_months = Math.round(same);
      last.change_pct = same ? Math.round(1000 * (last.total - same) / same) / 10 : null;
    }
    return out;
  }
});

dash.calc('duesGroups', {
  title: 'Members by dues group',
  description: 'Members on the latest roster grouped into standard $275 dues, other dues levels, no dues, and add-on locations.',
  inputs: ['dueslevels'],
  fn: (lv) => {
    const g = [
      {group: 'Standard $275', members: 0},
      {group: 'Other dues levels', members: 0},
      {group: 'Add-on locations', members: 0},
      {group: 'Hotels (no dues)', members: 0},
      {group: 'Gratis', members: 0},
      {group: 'Other no-dues', members: 0}
    ];
    lv.forEach((r) => {
      const i = r.addon ? 2 : r.dues === 275 ? 0 : r.dues > 0 ? 1 : r.kind === 'hotel' ? 3 : r.kind === 'gratis' ? 4 : 5;
      g[i].members += r.members;
    });
    const total = g.reduce((s, r) => s + r.members, 0);
    return g.map((r) => ({...r, share: total ? Math.round(1000 * r.members / total) / 10 : 0}));
  }
});

dash.calc('duesNow', {
  title: 'Dues revenue this year so far',
  description: 'The latest year’s dues revenue to date, and the same months of the year before.',
  inputs: ['duesYear'],
  fn: (years) => (years && years.length ? [years[years.length - 1]] : [])
});

/* ---------- Retention ---------- */
VF.row = (id) => { const d = dash.data(id); return d.status === 'ok' && d.data && d.data[0] ? d.data[0] : null; };
VF.field = (name, id, field, fmt) => dash.draw(name, (el) => {
  const r = VF.row(id);
  if (!r || r[field] == null) { d3.select(el).interrupt(); el.textContent = '—'; el.classList.toggle('dash-skeleton', dash.data(id).status === 'loading'); return; }
  el.classList.remove('dash-skeleton');
  if (typeof r[field] === 'number') VF.countTo(el, r[field], fmt); else el.textContent = fmt(r[field]);
});
VF.field('r-kept', 'retNow', 'still_members', VF.fmt);
VF.field('r-then', 'retNow', 'members_then', VF.fmt);
VF.field('r-from', 'retNow', 'from', String);
VF.field('r-wins', 'retNow', 'winbacks', VF.fmt);
VF.field('r-first', 'retNow', 'first_time', VF.fmt);

dash.draw('retline', function vfRetline(el) {
  if (!VF.state(el, ['retention'])) return;
  const rows = dash.data('retention').data;
  /* the chart grows so its card ends level with the member-dots card beside it */
  const w = Math.max(260, el.clientWidth), h = VF.fillTo(el, Math.round(Math.max(220, Math.min(300, w * 0.42))), 220, 560, () => vfRetline(el));
  el.replaceChildren();
  const svg = d3.select(el).append('svg').attr('width', w).attr('height', h).attr('role', 'img').attr('aria-label', 'Line chart of the yearly renewal rate from ' + rows[0].year + ' to ' + rows[rows.length - 1].year + '.');
  const y = d3.scaleLinear().domain([Math.min(60, d3.min(rows, (r) => r.renewal_rate) - 5), 100]).nice();
  const yt = y.ticks(4);
  const ml = 0, mt = 24, mb = 24, mr = 0;
  y.range([h - mb, mt]);
  const x = d3.scalePoint().domain(rows.map((r) => r.year)).range([ml, w - mr]).padding(0.4);
  const covid = rows.filter((r) => r.year === '2020' || r.year === '2021');
  if (covid.length === 2) {
    svg.append('rect').attr('x', x('2020') - x.step() / 2).attr('width', x.step() * 2).attr('y', mt).attr('height', h - mt - mb).style('fill', 'var(--color-fg)').style('opacity', 0.05);
    svg.append('text').attr('class', 'vf-tick').attr('x', x('2020') + x.step() / 2).attr('y', mt - 6).attr('text-anchor', 'middle').text('Pandemic');
  }
  svg.append('g').selectAll('line').data(yt).join('line').attr('class', 'vf-grid').attr('x1', ml).attr('x2', w - mr).attr('y1', (d) => y(d)).attr('y2', (d) => y(d));
  svg.append('g').selectAll('text').data(yt).join('text').attr('class', 'vf-tick').attr('x', 0).attr('y', (d) => y(d) - 5).attr('text-anchor', 'start').attr('paint-order', 'stroke').style('stroke', 'var(--color-panel)').style('stroke-width', 3).style('stroke-linejoin', 'round').text((d) => d + '%');
  const lw = (d3.max(rows, (r) => VF.measure(svg, r.year, 'vf-tick')) || 30) + 6;
  const every = Math.max(1, Math.ceil(lw / x.step()));
  const n = rows.length;
  svg.append('g').selectAll('text').data(rows.filter((r, i) => (n - 1 - i) % every === 0)).join('text').attr('class', 'vf-tick').attr('x', (r) => x(r.year)).attr('y', h - mb + 17).attr('text-anchor', 'middle').text((r) => r.year);
  const g = svg.append('defs').append('linearGradient').attr('id', 'vfRetGrad').attr('x1', 0).attr('x2', 0).attr('y1', 0).attr('y2', 1);
  g.append('stop').attr('offset', '0%').style('stop-color', VF.C[2]).style('stop-opacity', 0.3);
  g.append('stop').attr('offset', '100%').style('stop-color', VF.C[2]).style('stop-opacity', 0);
  svg.append('path').attr('d', d3.area().x((r) => x(r.year)).y0(h - mb).y1((r) => y(r.renewal_rate))(rows)).attr('fill', 'url(#vfRetGrad)');
  const path = svg.append('path').attr('d', d3.line().x((r) => x(r.year)).y((r) => y(r.renewal_rate))(rows)).attr('fill', 'none').style('stroke', VF.C[2]).style('stroke-width', 3).attr('stroke-linejoin', 'round');
  if (!el.__vfDrawn && VF.motion()) { const L = path.node().getTotalLength(); path.style('stroke-dasharray', L + ' ' + L).style('stroke-dashoffset', L).transition().duration(1200).ease(d3.easeCubicOut).style('stroke-dashoffset', 0); }
  el.__vfDrawn = true;
  const last = rows[rows.length - 1];
  svg.append('circle').attr('class', 'vf-pulse').attr('cx', x(last.year)).attr('cy', y(last.renewal_rate)).attr('r', 5).style('fill', VF.C[2]);
  svg.append('g').selectAll('circle').data(rows).join('circle').attr('cx', (r) => x(r.year)).attr('cy', (r) => y(r.renewal_rate)).attr('r', (r) => (r === last ? 5 : 3.5)).style('fill', (r) => (r === last ? VF.C[2] : 'var(--color-panel)')).style('stroke', VF.C[2]).style('stroke-width', 2);
  svg.append('text').attr('class', 'vf-val vf-val-hi').attr('x', x(last.year)).attr('y', y(last.renewal_rate) - 12).attr('text-anchor', 'middle').text(last.renewal_rate.toFixed(1) + '%');
  const tip = d3.select(el).append('div').attr('class', 'vf-tip');
  svg.append('g').selectAll('rect').data(rows).join('rect').attr('x', (r) => x(r.year) - x.step() / 2).attr('width', x.step()).attr('y', mt).attr('height', h - mt - mb).attr('fill', 'transparent').style('touch-action', 'pan-y')
    .on('pointermove pointerdown', (ev, r) => {
      tip.selectAll('*').remove();
      tip.append('div').attr('class', 'vf-tip-h').text(r.from + ' → ' + r.to);
      [['Renewal rate', r.renewal_rate.toFixed(1) + '%'], ['Still members', VF.fmt(r.still_members) + ' of ' + VF.fmt(r.members_then)], ['First-time members', VF.fmt(r.first_time)], ['Returning members', VF.fmt(r.winbacks)]].forEach(([a, b]) => { const q = tip.append('div').attr('class', 'vf-tip-r'); q.append('span').text(a); q.append('b').text(b); });
      VF.place(tip, el, x(r.year), mt);
    }).on('pointerleave', () => tip.style('opacity', 0));
});
