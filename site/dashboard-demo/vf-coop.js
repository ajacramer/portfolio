/* ---------- Co-op advertising & event sponsorship ---------- */
/* blues for co-op advertising, teals for event sponsorship (Aja: blue and teal shades instead of grey) */
VF.COOPC = {'Billboards': '#7FB8E6', 'Guide advertising': '#3D8FC2', 'Digital advertising': '#4F7FD6', 'Other co-op': '#8C9BE0',
  'Annual luncheon': '#19D3C2', 'Golf outing': '#5BE3D6', "Women's event": '#A6F0E8'};
VF.COOPG = {'Co-op advertising': '#3D8FC2', 'Event sponsorship': '#19D3C2'};
VF.nice = (s) => String(s).replace(/'/g, '’');

dash.calc('coopYears', {
  title: 'Co-op & sponsorship revenue by year',
  description: 'Each year’s total, split into co-op advertising and event sponsorship, with its goal; the latest year also carries the same months of the year before.',
  inputs: ['coopmonthly', 'coopgoals'],
  fn: (rows, goals) => {
    const years = [...new Set(rows.map((r) => r.year))].sort();
    if (!years.length) return [];
    const latest = years[years.length - 1];
    const thru = Math.max(1, ...rows.filter((r) => r.year === latest && r.revenue !== 0).map((r) => r.m));
    const sum = (f) => rows.filter(f).reduce((s, r) => s + r.revenue, 0);
    return years.map((y) => {
      const g = (goals || []).find((x) => String(x.year) === y) || {};
      const o = {year: y, total: Math.round(sum((r) => r.year === y)), coop: Math.round(sum((r) => r.year === y && r.group === 'Co-op advertising')),
        events: Math.round(sum((r) => r.year === y && r.group === 'Event sponsorship')), goal: g.goal || null, stretch: g.stretch || null, budget: g.budget || null,
        thru: y === latest ? thru : 12, latest: y === latest};
      const prev = String(+y - 1);
      if (years.includes(prev)) o.prior_same = Math.round(sum((r) => r.year === prev && r.m <= o.thru));
      return o;
    });
  }
});

/* Headline band: total so far against the goal */
dash.draw('coopband', (el) => {
  const d = dash.data('coopYears');
  el.replaceChildren();
  if (d.status !== 'ok' || !d.data || !d.data.length) { VF.fail(el, dash.data('coopmonthly').status); return; }
  el.classList.remove('dash-skeleton');
  const r = d.data[d.data.length - 1];
  const mo = dash.data('coopmonthly').data.filter((x) => x.year === r.year);
  const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const left = mk('div', 'vf-cb-main');
  left.append(mk('p', 'vf-kpi-label', r.year + ' co-op & sponsorship revenue · through ' + VF.MON3[r.thru - 1]));
  const big = mk('div', 'vf-cb-big'); big.dataset.fit = 'w'; big.dataset.fitMax = '180'; VF.countTo(big, r.total, VF.money); left.append(big);
  const target = r.goal || r.budget;
  if (target) {
    const top = Math.max(r.total, r.stretch || 0, target) * 1.04;
    const bar = mk('div', 'vf-cb-bar'); bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', VF.money(r.total) + ' of the ' + VF.money(target) + ' goal' + (r.stretch ? ', stretch goal ' + VF.money(r.stretch) : '') + '.');
    const fill = mk('div', 'vf-cb-fill'); fill.style.width = (100 * r.total / top) + '%'; bar.appendChild(fill);
    const mark = (v, cls, label) => { const m = mk('div', 'vf-cb-mark ' + cls); m.style.left = (100 * v / top) + '%'; m.append(mk('span', null, label)); bar.appendChild(m); };
    mark(target, 'vf-cb-goal', 'Goal ' + VF.moneyS(target));
    if (r.stretch) mark(r.stretch, 'vf-cb-stretch', 'Stretch ' + VF.moneyS(r.stretch));
    left.append(bar);
    const met = r.total >= target;
    const line = met ? 'Goal met: ' + Math.round(100 * r.total / target) + '% of ' + VF.money(target) + (r.stretch ? (r.total >= r.stretch ? ', stretch goal met too.' : ', ' + VF.money(r.stretch - r.total) + ' to the ' + VF.moneyS(r.stretch) + ' stretch goal.') : '.')
      : VF.money(target - r.total) + ' to the ' + VF.money(target) + ' goal (' + Math.round(100 * r.total / target) + '% there).';
    left.append(mk('p', 'vf-kpi-sub vf-cb-line', line));
  }
  const stats = mk('div', 'vf-cb-stats');
  const stat = (num, lab, cls) => { const s = mk('div', 'vf-cb-stat'); const n = mk('span', 'vf-cb-num' + (cls ? ' ' + cls : ''), num); s.append(n, mk('span', 'vf-kpi-sub', lab)); stats.appendChild(s); };
  if (r.prior_same) { const c = Math.round(1000 * (r.total - r.prior_same) / r.prior_same) / 10; stat((c >= 0 ? '▲ ' : '▼ ') + Math.abs(c) + '%', 'vs ' + VF.money(r.prior_same) + ' by ' + VF.MON3[r.thru - 1] + ' ' + (+r.year - 1), c >= 0 ? 'vf-good' : 'vf-bad'); }
  stat(Math.round(100 * r.events / Math.max(1, r.total)) + '%', 'came from event sponsorships (' + VF.moneyS(r.events) + ')');
  const byM = d3.rollups(mo, (v) => d3.sum(v, (x) => x.revenue), (x) => x.m).sort((a, b) => b[1] - a[1]);
  if (byM.length) stat(VF.MON3[byM[0][0] - 1], 'biggest month · ' + VF.money(byM[0][1]));
  el.append(left, stats);
});

/* The race: revenue added up month by month, one line per year */
dash.draw('coopcum', (el) => {
  const d = dash.data('coopmonthly'), yd = dash.data('coopYears');
  if (!el.__cc) {
    const s = el.__cc = {on: null};
    const bar = document.createElement('div'); bar.className = 'vf-chips vf-chips-sm'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Years to show');
    const stage = document.createElement('div'); stage.className = 'vf-cc-stage';
    el.replaceChildren(bar, stage);
    Object.assign(s, {bar, stage});
  }
  const s = el.__cc, st = s.stage;
  if (d.status !== 'ok' || yd.status !== 'ok') { st.replaceChildren(); s.render = null; VF.fail(st, d.status !== 'ok' ? d.status : yd.status); return; }
  st.classList.remove('dash-skeleton');
  const years = [...new Set(d.data.map((r) => r.year))].sort();
  const latest = years[years.length - 1];
  const info = new Map(yd.data.map((r) => [r.year, r]));
  if (!s.on) s.on = new Set(years.slice(-3));
  const cum = new Map(years.map((y) => {
    const thru = info.get(y) ? info.get(y).thru : 12;
    let t = 0;
    return [y, d3.range(1, thru + 1).map((m) => { t += d3.sum(d.data.filter((r) => r.year === y && r.m === m), (r) => r.revenue); return {m, v: t}; })];
  }));
  const color = (y) => (y === latest ? VF.C[0] : y === String(+latest - 1) ? '#7FC8E0' : '#4F7FD6');
  s.render = () => {
    s.bar.replaceChildren();
    years.forEach((y) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'vf-chip'; b.style.setProperty('--chip', y === latest ? VF.C[0] : y === String(+latest - 1) ? '#7FC8E0' : '#3D8FC2'); b.textContent = y;
      b.setAttribute('aria-pressed', String(s.on.has(y)));
      b.addEventListener('click', () => { if (s.on.has(y) && s.on.size > 1) s.on.delete(y); else s.on.add(y); s.render(); });
      s.bar.appendChild(b);
    });
    const show = years.filter((y) => s.on.has(y));
    const g = info.get(latest) || {};
    const target = g.goal || g.budget;
    const max = Math.max(d3.max(show, (y) => d3.max(cum.get(y), (p) => p.v)) || 1, s.on.has(latest) && g.stretch ? g.stretch : 0, s.on.has(latest) && target ? target : 0);
    st.replaceChildren();
    const w = Math.max(240, st.clientWidth), h = Math.round(Math.max(260, Math.min(360, w * 0.45)));
    const ml = 0, mr = 40, mt = 16, mb = 24;
    const x = d3.scalePoint().domain(d3.range(1, 13)).range([ml, w - mr]);
    const y = d3.scaleLinear().domain([0, max * 1.08]).nice().range([h - mb, mt]);
    const svg = d3.select(st).append('svg').attr('width', w).attr('height', h).attr('role', 'img')
      .attr('aria-label', 'Co-op and sponsorship revenue added up month by month for ' + show.join(', ') + '. ' + latest + ' so far: ' + VF.money(cum.get(latest).slice(-1)[0].v) + '.');
    svg.append('g').selectAll('line').data(y.ticks(4)).join('line').attr('class', 'vf-grid').attr('x1', ml).attr('x2', w - mr).attr('y1', y).attr('y2', y);
    svg.append('g').selectAll('text').data(y.ticks(4)).join('text').attr('class', 'vf-tick').attr('x', 0).attr('y', (v) => y(v) - 5).attr('text-anchor', 'start').attr('paint-order', 'stroke').style('stroke', 'var(--color-panel)').style('stroke-width', 3).style('stroke-linejoin', 'round').text((v) => (v ? VF.moneyS(v) : '$0'));
    svg.append('g').selectAll('text').data(d3.range(1, 13)).join('text').attr('class', 'vf-tick').attr('x', x).attr('y', h - 6).attr('text-anchor', 'middle').text((m) => (w < 460 ? VF.MON3[m - 1][0] : VF.MON3[m - 1]));
    if (s.on.has(latest) && target) {
      [[target, g.goal ? 'Goal' : 'Budget', VF.C[3], '6 5'], [g.stretch, 'Stretch', 'var(--color-fg-muted)', '2 4']].forEach(([v, lab, c, dsh]) => {
        if (!v) return;
        svg.append('line').attr('x1', ml).attr('x2', w - mr).attr('y1', y(v)).attr('y2', y(v)).style('stroke', c).style('stroke-dasharray', dsh).style('stroke-width', 1.5);
        svg.append('text').attr('class', 'vf-tick').attr('x', ml + 6).attr('y', y(v) + (lab === 'Stretch' ? -5 : 13)).style('fill', c).style('font-weight', 700).text(lab + ' ' + VF.moneyS(v));
      });
    }
    const line = d3.line().x((p) => x(p.m)).y((p) => y(p.v)).curve(d3.curveMonotoneX);
    show.slice().sort((a, b) => (a === latest) - (b === latest)).forEach((yy) => {
      const pts = cum.get(yy), hi = yy === latest;
      const p = svg.append('path').attr('d', line(pts)).attr('fill', 'none').style('stroke', color(yy)).style('stroke-width', hi ? 3 : 2).style('opacity', hi ? 1 : 0.8).attr('stroke-linejoin', 'round');
      if (hi) p.attr('filter', VF.glow(svg, 'vfCoopGlow', VF.C[0]));
      if (VF.motion()) { const L = p.node().getTotalLength(); p.style('stroke-dasharray', L + ' ' + L).style('stroke-dashoffset', L).transition().duration(hi ? 1300 : 900).ease(d3.easeCubicOut).style('stroke-dashoffset', 0); }
      const last = pts[pts.length - 1];
      svg.append('circle').attr('cx', x(last.m)).attr('cy', y(last.v)).attr('r', hi ? 5 : 3.5).style('fill', color(yy));
      svg.append('text').attr('class', hi ? 'vf-val vf-val-hi' : 'vf-val').attr('x', x(last.m) + 7).attr('y', y(last.v)).attr('dy', '0.32em').text(yy);
    });
    const tip = d3.select(st).append('div').attr('class', 'vf-tip');
    const rule = svg.append('line').attr('class', 'vf-rule').attr('y1', mt).attr('y2', h - mb).style('opacity', 0).style('stroke-dasharray', '4 4');
    svg.append('rect').attr('x', ml).attr('y', mt).attr('width', w - ml - mr).attr('height', h - mt - mb).attr('fill', 'transparent').style('touch-action', 'pan-y')
      .on('pointermove pointerdown', (ev) => {
        const px = d3.pointer(ev)[0];
        const m = d3.range(1, 13).reduce((a, b) => (Math.abs(x(b) - px) < Math.abs(x(a) - px) ? b : a));
        rule.attr('x1', x(m)).attr('x2', x(m)).style('opacity', 1);
        const pairs = show.slice().reverse().map((yy) => { const p = cum.get(yy).find((q) => q.m === m); return [yy, p ? VF.money(p.v) : '—']; });
        VF.tipRows(tip, 'Through ' + VF.MON3[m - 1], pairs);
        VF.place(tip, st, x(m), mt);
      }).on('pointerleave', () => { tip.style('opacity', 0); rule.style('opacity', 0); });
  };
  s.render();
});

/* Where this year's money came from, by category, against last year */
dash.draw('coopmix', (el) => {
  const d = dash.data('coopmonthly'), yd = dash.data('coopYears');
  el.replaceChildren();
  if (d.status !== 'ok' || yd.status !== 'ok' || !yd.data.length) { VF.fail(el, d.status !== 'ok' ? d.status : yd.status); return; }
  el.classList.remove('dash-skeleton');
  const r = yd.data[yd.data.length - 1], prev = String(+r.year - 1);
  const cats = Object.keys(VF.COOPC);
  const tot = (y, c, thru) => d3.sum(d.data.filter((x) => x.year === y && x.category === c && x.m <= thru), (x) => x.revenue);
  const rows = cats.map((c) => ({c, v: tot(r.year, c, 12), p: tot(prev, c, r.thru)})).filter((x) => x.v || x.p).sort((a, b) => b.v - a.v);
  const max = d3.max(rows, (x) => Math.max(x.v, x.p)) || 1;
  const ol = document.createElement('ol'); ol.className = 'vf-cm';
  rows.forEach((x, i) => {
    const li = document.createElement('li');
    const top = document.createElement('div'); top.className = 'vf-cm-top';
    const sw = VF.icon(VF.ICON_COOP[x.c] || 'other'); sw.style.color = VF.COOPC[x.c];
    const nm = document.createElement('span'); nm.textContent = VF.nice(x.c);
    const v = document.createElement('b'); v.textContent = VF.moneyS(x.v);
    const ch = document.createElement('em');
    if (x.p) { const c = Math.round(100 * (x.v - x.p) / x.p); ch.textContent = (c >= 0 ? '▲' : '▼') + Math.abs(c) + '%'; ch.className = c >= 0 ? 'vf-good' : 'vf-bad'; } else { ch.textContent = 'new'; ch.className = 'vf-good'; }
    top.append(sw, nm, v, ch);
    const tr = document.createElement('div'); tr.className = 'vf-cm-track';
    const ghost = document.createElement('div'); ghost.className = 'vf-cm-ghost'; ghost.style.width = (100 * x.p / max) + '%';
    const f = document.createElement('div'); f.className = 'vf-cm-fill'; f.style.width = (100 * x.v / max) + '%'; f.style.background = VF.COOPC[x.c]; f.style.animationDelay = (0.15 + i * 0.07) + 's';
    tr.append(ghost, f);
    li.title = x.c + ': ' + VF.money(x.v) + ' in ' + r.year + ', ' + VF.money(x.p) + ' by ' + VF.MON3[r.thru - 1] + ' ' + prev;
    li.append(top, tr); ol.appendChild(li);
  });
  el.appendChild(ol);
  const k = document.createElement('p'); k.className = 'vf-kpi-sub'; k.style.margin = '12px 0 0';
  k.textContent = 'Bars: ' + r.year + '. Outline: ' + prev + ' through ' + VF.MON3[r.thru - 1] + '.';
  el.appendChild(k);
});

/* Every year: stacked co-op advertising and event sponsorship, with each year's goal */
dash.draw('coopyears', (el) => {
  const yd = dash.data('coopYears'), d = dash.data('coopmonthly');
  el.replaceChildren();
  if (yd.status !== 'ok' || !yd.data.length) { VF.fail(el, yd.status); return; }
  el.classList.remove('dash-skeleton');
  const rows = yd.data;
  const all = d3.range(+rows[0].year, +rows[rows.length - 1].year + 1).map(String);
  const by = new Map(rows.map((r) => [r.year, r]));
  let fill = 0;
  const card = el.closest('.vf-card');
  if (card && card.parentElement && card.getBoundingClientRect().width < card.parentElement.clientWidth * 0.8) {
    const nb = [...card.parentElement.children].find((c) => c !== card && c.classList.contains('vf-card') && Math.abs(c.getBoundingClientRect().top - card.getBoundingClientRect().top) < 4);
    const last = nb && nb.lastElementChild;
    if (last) {
      const nat = last.getBoundingClientRect().bottom - nb.getBoundingClientRect().top + parseFloat(getComputedStyle(nb).paddingBottom || 0);
      fill = nat - (el.getBoundingClientRect().top - card.getBoundingClientRect().top) - parseFloat(getComputedStyle(card).paddingBottom || 0) - 4;
    }
  }
  const w = Math.max(240, el.clientWidth), h = Math.round(fill > 0 ? Math.max(250, Math.min(560, fill)) : Math.max(250, Math.min(330, w * 0.42)));
  const ml = 48, mr = 0, mt = 24, mb = 24;
  const x = d3.scaleBand().domain(all).range([ml, w - mr]).padding(0.3);
  const max = d3.max(rows, (r) => Math.max(r.total, r.goal || 0, r.budget || 0)) || 1;
  const y = d3.scaleLinear().domain([0, max * 1.12]).nice().range([h - mb, mt]);
  const svg = d3.select(el).append('svg').attr('width', w).attr('height', h).attr('role', 'img')
    .attr('aria-label', 'Co-op and sponsorship revenue each year: ' + rows.map((r) => r.year + ' ' + VF.moneyS(r.total) + (r.latest ? ' so far' : '')).join(', ') + '. No sheet for 2020.');
  svg.append('g').selectAll('line').data(y.ticks(4)).join('line').attr('class', 'vf-grid').attr('x1', ml).attr('x2', w - mr).attr('y1', y).attr('y2', y);
  svg.append('g').selectAll('text').data(y.ticks(4)).join('text').attr('class', 'vf-tick').attr('x', 0).attr('y', y).attr('dy', '0.32em').attr('text-anchor', 'start').text((v) => (v ? VF.moneyS(v) : '$0'));
  svg.append('g').selectAll('text').data(all).join('text').attr('class', 'vf-tick').attr('x', (yy) => x(yy) + x.bandwidth() / 2).attr('y', h - 6).attr('text-anchor', 'middle').text((yy) => yy);
  const tip = d3.select(el).append('div').attr('class', 'vf-tip');
  const dur = VF.motion() ? 800 : 0;
  all.forEach((yy, i) => {
    const r = by.get(yy), bx = x(yy), bw = x.bandwidth();
    if (!r) { svg.append('text').attr('class', 'vf-tick').attr('x', bx + bw / 2).attr('y', y(0) - 8).attr('text-anchor', 'middle').text('no sheet'); return; }
    const segs = [['Co-op advertising', r.coop, 0], ['Event sponsorship', r.events, r.coop]];
    segs.forEach(([k, v, b0], j) => {
      svg.append('rect').attr('x', bx).attr('width', bw).attr('rx', 4).style('fill', VF.COOPG[k]).style('opacity', r.latest ? 1 : 0.72)
        .attr('y', y(0)).attr('height', 0).transition().delay(i * 70 + j * 120).duration(dur).ease(d3.easeCubicOut)
        .attr('y', y(b0 + v) + (j ? 0 : 1)).attr('height', Math.max(0, y(b0) - y(b0 + v) - 1));
    });
    const tgt = r.goal || r.budget;
    if (tgt) svg.append('line').attr('x1', bx - 4).attr('x2', bx + bw + 4).attr('y1', y(tgt)).attr('y2', y(tgt)).style('stroke', VF.C[3]).style('stroke-width', 2).style('stroke-dasharray', '4 3');
    svg.append('text').attr('class', r.latest ? 'vf-val vf-val-hi' : 'vf-val').attr('x', bx + bw / 2).attr('y', y(Math.max(r.total, tgt || 0)) - 8).attr('text-anchor', 'middle').text(VF.moneyS(r.total));
    const cats = Object.keys(VF.COOPC).map((c) => [c, d.status === 'ok' ? d3.sum(d.data.filter((q) => q.year === yy && q.category === c), (q) => q.revenue) : 0]).filter((p) => p[1]);
    svg.append('rect').attr('x', bx - x.step() * x.padding() / 2).attr('width', x.step()).attr('y', mt).attr('height', h - mt - mb).attr('fill', 'transparent')
      .on('pointermove pointerdown', () => {
        VF.tipRows(tip, yy + (r.latest ? ' (through ' + VF.MON3[r.thru - 1] + ')' : ''), [['Total', VF.money(r.total)]].concat(tgt ? [[r.goal ? 'Goal' : 'Budget', VF.money(tgt)]] : []).concat(cats.map(([c, v]) => [c, VF.money(v)])));
        VF.place(tip, el, bx + bw / 2, mt);
      }).on('pointerleave', () => tip.style('opacity', 0));
  });
  const L = rows[rows.length - 1], lx = x(L.year), lw2 = x.bandwidth();
  const inBar = (txt, v0, v1, fill) => { if (y(v0) - y(v1) < 34) return; svg.append('text').attr('x', lx + lw2 / 2).attr('y', (y(v0) + y(v1)) / 2).attr('dy', '0.32em').attr('text-anchor', 'middle').style('font-size', '12px').style('font-weight', 800).style('fill', fill).style('pointer-events', 'none').text(txt); };
  inBar('Events', L.coop, L.coop + L.events, 'var(--color-bg)');
  inBar('Co-op ads', 0, L.coop, 'var(--color-bg)');
  const tL = L.goal || L.budget;
  if (tL) svg.append('text').attr('class', 'vf-tick').attr('x', lx - 8).attr('y', y(tL)).attr('dy', '0.32em').attr('text-anchor', 'end').style('font-weight', 700).style('fill', VF.C[3]).text('goal');
});

/* The three events, year by year */
dash.draw('coopevents', (el) => {
  const d = dash.data('coopmonthly');
  el.replaceChildren();
  if (d.status !== 'ok') { VF.fail(el, d.status); return; }
  el.classList.remove('dash-skeleton');
  const years = [...new Set(d.data.map((r) => r.year))].sort();
  const all = d3.range(+years[0], +years[years.length - 1] + 1).map(String);
  const evs = ['Annual luncheon', 'Golf outing', "Women's event"];
  const max = d3.max(evs, (c) => d3.max(years, (y) => d3.sum(d.data.filter((r) => r.year === y && r.category === c), (r) => r.revenue))) || 1;
  const tip = d3.select(el).append('div').attr('class', 'vf-tip');
  evs.forEach((c, ci) => {
    const vals = all.map((y) => ({y, v: years.includes(y) ? d3.sum(d.data.filter((r) => r.year === y && r.category === c), (r) => r.revenue) : null}));
    const have = vals.filter((p) => p.v);
    if (!have.length) return;
    const last = have[have.length - 1], first = have[0];
    const box = document.createElement('div'); box.className = 'vf-ev';
    const head = document.createElement('div'); head.className = 'vf-ev-head';
    const nm = document.createElement('span'); const ic = VF.icon(VF.ICON_COOP[c] || 'other'); ic.style.color = VF.COOPC[c]; nm.append(ic, VF.nice(c));
    const v = document.createElement('b'); v.textContent = VF.moneyS(last.v); v.style.color = VF.COOPC[c];
    head.append(nm, v);
    const sub = document.createElement('span'); sub.className = 'vf-kpi-sub';
    sub.textContent = have.length > 1 ? last.y + ' · ' + (last.v >= first.v ? '▲ ' : '▼ ') + Math.abs(Math.round(100 * (last.v - first.v) / first.v)) + '% since ' + first.y : 'first held in ' + last.y;
    box.append(head, sub);
    el.appendChild(box);
    const w = Math.max(200, el.clientWidth), h = 46, bw = w / all.length;
    const svg = d3.select(box).append('svg').attr('width', w).attr('height', h + 14).attr('role', 'img').attr('aria-label', c + ' revenue by year: ' + have.map((p) => p.y + ' ' + VF.moneyS(p.v)).join(', ') + '.');
    vals.forEach((p, i) => {
      const bh = p.v ? Math.max(2, (h - 2) * p.v / max) : 2;
      svg.append('rect').attr('x', i * bw + 2).attr('width', Math.max(2, bw - 5)).attr('rx', 3).attr('y', h - bh).attr('height', bh)
        .style('fill', p.v ? VF.COOPC[c] : 'var(--color-border-line)').style('opacity', p.y === last.y ? 1 : p.v ? 0.45 : 0.4);
      svg.append('text').attr('class', 'vf-tick').style('font-size', '10px').attr('x', i * bw + bw / 2).attr('y', h + 12).attr('text-anchor', 'middle').text("'" + p.y.slice(2));
      svg.append('rect').attr('x', i * bw).attr('width', bw).attr('y', 0).attr('height', h + 14).attr('fill', 'transparent')
        .on('pointermove pointerdown', (ev) => { VF.tipRows(tip, c + ' · ' + p.y, [['Revenue', p.v ? VF.money(p.v) : (years.includes(p.y) ? '$0' : 'no sheet')]]); const [px, py] = d3.pointer(ev, el); VF.place(tip, el, px, Math.max(0, py - 70)); })
        .on('pointerleave', () => tip.style('opacity', 0));
    });
  });
});
