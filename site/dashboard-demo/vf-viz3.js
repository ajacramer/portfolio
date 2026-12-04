/* ---------- Dues revenue by month, one year at a time ---------- */
dash.draw('duesmonth', function vfDuesMonth(el) {
  const d = dash.data('monthly');
  if (!el.__y) {
    el.__y = {year: null};
    const bar = document.createElement('div'); bar.className = 'vf-chips'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Pick a year');
    const stage = document.createElement('div'); stage.className = 'vf-dm-stage';
    /* two views: one year at a time (bars), or every year at once (radial calendar) */
    const view = document.createElement('div'); view.className = 'vf-chips vf-chips-sm vf-dm-view'; view.setAttribute('role', 'group'); view.setAttribute('aria-label', 'View');
    [['bars', 'One year at a time'], ['ring', 'All years']].forEach(([k, lab]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'vf-chip'; b.dataset.v = k; b.style.setProperty('--chip', VF.C[0]); b.textContent = lab;
      b.addEventListener('click', () => { el.__y.mode = k; vfDuesMonth(el); });
      view.appendChild(b);
    });
    el.replaceChildren(view, bar, stage);
    Object.assign(el.__y, {bar, stage, view, mode: 'bars'});
  }
  const s = el.__y, st = s.stage;
  if (d.status !== 'ok') { st.replaceChildren(); VF.fail(st, d.status); return; }
  st.classList.remove('dash-skeleton');
  const rows = d.data.filter((r) => r.dues != null);
  const years = [...new Set(rows.map((r) => String(r.year)))].sort().slice(-8);
  if (s.year == null || !years.includes(s.year)) s.year = years[years.length - 1];
  s.view.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === s.mode)));
  const ringView = s.mode === 'ring';
  s.bar.style.display = ringView ? 'none' : '';
  if (s.head) s.head.style.display = ringView ? 'none' : '';
  if (ringView && VF.duesRing) { VF.duesRing(st, rows, years); el.__vfDrawn = true; return; }
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  /* the axis tops out at $15K; a year that runs higher, or whose dashed comparison does, gets a taller axis */
  const CAP = 15000;
  const topFor = (Y) => { const v = d3.max(rows.filter((r) => String(r.year) === Y || String(r.year) === String(+Y - 1)), (r) => r.dues) || 0; return v <= CAP ? CAP : Math.ceil(v / 5000) * 5000; };
  const card = el.closest('.vf-card');
  const beside = !!(card && card.parentElement && card.getBoundingClientRect().width < card.parentElement.clientWidth * 0.8);
  const used = card ? st.getBoundingClientRect().top - card.getBoundingClientRect().top : 0;
  let avail = 0;
  if (beside) {
    const nb = [...card.parentElement.children].find((c) => c !== card && c.classList.contains('vf-card'));
    const last = nb && nb.lastElementChild;
    if (last) {
      const nat = last.getBoundingClientRect().bottom - nb.getBoundingClientRect().top + parseFloat(getComputedStyle(nb).paddingBottom || 0);
      avail = nat - used - parseFloat(getComputedStyle(card).paddingBottom || 0) - 4;
    }
  }
  const w = Math.max(240, st.clientWidth), h = Math.round(avail > 0 ? Math.max(200, Math.min(440, avail)) : Math.max(200, Math.min(280, w * 0.42)));
  const ml = 44, mr = 0, mt = 32, mb = 24;
  const x = d3.scaleBand().domain(M).range([ml, w - mr]).paddingInner(0.18);
  const y = d3.scaleLinear().domain([0, topFor(s.year)]).range([h - mb, mt]);
  st.replaceChildren();
  const svg = d3.select(st).append('svg').attr('width', w).attr('height', h).attr('role', 'img');
  const defs = svg.append('defs');
  const gr = defs.append('linearGradient').attr('id', 'vfDmGrad').attr('x1', 0).attr('x2', 0).attr('y1', 0).attr('y2', 1);
  gr.append('stop').attr('offset', '0%').style('stop-color', VF.C[0]).style('stop-opacity', 0.55);
  gr.append('stop').attr('offset', '100%').style('stop-color', VF.C[0]).style('stop-opacity', 0.03);
  const glow = VF.glow(svg, 'vfDmGlow', VF.C[0]);
  const gGrid = svg.append('g'), gTicks = svg.append('g');
  const drawAxis = () => {
    gGrid.selectAll('line').data(y.ticks(4)).join('line').attr('class', 'vf-grid').attr('x1', ml).attr('x2', w - mr).attr('y1', y).attr('y2', y);
    gTicks.selectAll('text').data(y.ticks(4)).join('text').attr('class', 'vf-tick').attr('x', 0).attr('y', y).attr('dy', '0.32em').attr('text-anchor', 'start').attr('paint-order', 'stroke').style('stroke', 'var(--color-panel)').style('stroke-width', 3).style('stroke-linejoin', 'round').text((v) => (v ? VF.moneyS(v) : '$0'));
  };
  svg.append('g').selectAll('text').data(M).join('text').attr('class', 'vf-tick').attr('x', (m) => x(m) + x.bandwidth() / 2).attr('y', h - 6).attr('text-anchor', 'middle').text((m) => (w < 460 ? m[0] : m));
  const gBars = svg.append('g'), gTops = svg.append('g'), gGhost = svg.append('g');
  const best = svg.append('g').attr('class', 'vf-dm-best');
  best.append('line').attr('x1', ml).attr('x2', w - mr).style('stroke', VF.C[3]).style('stroke-dasharray', '5 5').style('stroke-width', 1.5);
  const bestTag = best.append('g'); bestTag.append('rect').attr('rx', 9).attr('height', 20).style('fill', VF.C[3]); bestTag.append('text').attr('dy', '0.35em').style('fill', 'var(--color-bg)').style('font-size', '12px').style('font-weight', 800);
  const tip = d3.select(st).append('div').attr('class', 'vf-tip');
  const render = (animate) => {
    const Y = s.year, P = String(+Y - 1);
    y.domain([0, topFor(Y)]);
    drawAxis();
    const cur = M.map((m, i) => ({m, i, v: (rows.find((r) => String(r.year) === Y && r.m === i + 1) || {}).dues}));
    const prv = M.map((m, i) => ({m, i, v: (rows.find((r) => String(r.year) === P && r.m === i + 1) || {}).dues}));
    const have = cur.filter((c) => c.v != null);
    const tot = d3.sum(have, (c) => c.v), ptot = d3.sum(prv.filter((p, i) => cur[i].v != null), (p) => p.v || 0);
    svg.attr('aria-label', 'Dues revenue each month of ' + Y + ', total ' + VF.money(tot) + (ptot ? ', against ' + VF.money(ptot) + ' in the same months of ' + P : '') + '.');
    s.bar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.y === Y)));
    const dur = animate && VF.motion() ? 650 : 0;
    gGhost.selectAll('line').data(prv, (p) => p.m).join('line').attr('x1', (p) => x(p.m) - 3).attr('x2', (p) => x(p.m) + x.bandwidth() + 3)
      .style('stroke', VF.C[5]).style('stroke-width', 2).style('stroke-dasharray', '4 3').attr('stroke-linecap', 'round')
      .transition().duration(dur).attr('y1', (p) => (p.v == null ? y(0) : y(p.v))).attr('y2', (p) => (p.v == null ? y(0) : y(p.v))).style('opacity', (p) => (p.v == null ? 0 : 0.85));
    gBars.selectAll('rect').data(cur, (c) => c.m).join((en) => en.append('rect').attr('y', y(0)).attr('height', 0))
      .attr('x', (c) => x(c.m)).attr('width', x.bandwidth()).attr('rx', 6).attr('fill', 'url(#vfDmGrad)')
      .transition().duration(dur).ease(d3.easeCubicOut).attr('y', (c) => (c.v == null ? y(0) : y(Math.max(0, c.v)))).attr('height', (c) => (c.v == null ? 0 : Math.max(0, y(0) - y(c.v))));
    gTops.selectAll('rect').data(cur, (c) => c.m).join((en) => en.append('rect').attr('y', y(0)).attr('height', 3))
      .attr('x', (c) => x(c.m)).attr('width', x.bandwidth()).attr('rx', 1.5).style('fill', VF.C[0]).attr('filter', glow)
      .transition().duration(dur).ease(d3.easeCubicOut).attr('y', (c) => (c.v == null ? y(0) : y(Math.max(0, c.v)) - 1.5)).style('opacity', (c) => (c.v == null ? 0 : 1));
    const b = have.reduce((a, c) => (c.v > a.v ? c : a), have[0]);
    if (b) {
      best.style('opacity', 1).transition().duration(dur).attr('transform', 'translate(0,' + y(b.v) + ')');
      const txt = 'Best: ' + b.m + ' ' + VF.moneyS(b.v), tw = txt.length * 7.4 + 18;
      bestTag.attr('transform', 'translate(' + Math.max(ml + 4, w - mr - tw - 4) + ',-14)'); bestTag.select('rect').attr('width', tw).attr('y', -10 + 4); bestTag.select('text').attr('x', 8).attr('y', 4).text(txt);
    } else best.style('opacity', 0);
    const over = svg.selectAll('rect.vf-dm-hit').data(cur, (c) => c.m).join('rect').attr('class', 'vf-dm-hit').attr('x', (c) => x(c.m)).attr('width', x.bandwidth()).attr('y', mt).attr('height', h - mt - mb).attr('fill', 'transparent');
    over.on('pointermove pointerdown', (ev, c) => { VF.tipRows(tip, c.m + ' ' + Y, [['Dues', c.v == null ? '—' : VF.money(c.v)], [P, prv[c.i].v == null ? '—' : VF.money(prv[c.i].v)]]); VF.place(tip, st, x(c.m) + x.bandwidth() / 2, mt); })
      .on('pointerleave', () => tip.style('opacity', 0));
    s.sum.textContent = VF.money(tot);
    s.cmp.textContent = ptot ? (tot >= ptot ? '▲ ' : '▼ ') + Math.abs(Math.round(1000 * (tot - ptot) / ptot) / 10) + '% vs same months of ' + P : '';
    s.cmp.className = 'vf-dm-cmp ' + (tot >= ptot ? 'vf-good' : 'vf-bad');
    s.leg.textContent = 'Dashed marks: ' + P + ', same month';
  };
  if (!s.sum) {
    const head = document.createElement('div'); head.className = 'vf-dm-head';
    s.sum = document.createElement('span'); s.sum.className = 'vf-dm-sum';
    s.cmp = document.createElement('span'); s.cmp.className = 'vf-dm-cmp';
    s.leg = document.createElement('span'); s.leg.className = 'vf-dm-leg';
    head.append(s.sum, s.cmp, s.leg);
    el.insertBefore(head, st);
    s.head = head;
  }
  s.bar.replaceChildren();
  years.forEach((yy) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'vf-chip'; b.dataset.y = yy; b.style.setProperty('--chip', VF.C[0]); b.textContent = yy;
    b.addEventListener('click', () => { s.year = yy; render(true); });
    s.bar.appendChild(b);
  });
  render(!el.__vfDrawn);
  el.__vfDrawn = true;
});
