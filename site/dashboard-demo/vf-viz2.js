/* ---------- This year from the monthly figures ---------- */
dash.calc('yearStats', {
  title: 'This year so far vs. the same months last year',
  description: 'New members (including reinstated), cancellations and net change for the latest year through its latest month, with the same months of the year before.',
  inputs: ['monthly'],
  fn: (rows) => {
    const mo = rows.filter((r) => r.members != null);
    if (!mo.length) return [];
    const last = mo[mo.length - 1], y = +last.year, m = last.m;
    const sum = (yy, f) => mo.filter((r) => +r.year === yy && r.m <= m).reduce((s, r) => s + (r[f] || 0), 0);
    const added = (yy) => sum(yy, 'new') + sum(yy, 'reinstated');
    const dec = mo.find((r) => +r.year === y - 1 && r.m === 12);
    return [{year: String(y), month: last.month, m, added: added(y), canceled: sum(y, 'canceled'), prior_added: added(y - 1), prior_canceled: sum(y - 1, 'canceled'), start: dec ? dec.members : null, now: last.members}];
  }
});
VF.row2 = (id) => { const d = dash.data(id); return d.status === 'ok' && d.data && d.data.length ? d.data : null; };
VF.multiNow = () => { const p = VF.row2('payments'); if (!p) return null; const full = p.filter((r) => r.payments >= 100); return full.length ? full[full.length - 1] : null; };

/* Hero takeaway chips */
dash.draw('insights', (el) => {
  el.replaceChildren();
  const k = VF.kpi(), ret = VF.row('retNow'), mp = VF.row('mapStats'), dues = VF.row('duesNow'), multi = VF.multiNow();
  const chips = [];
  /* short copy so all six stay on one line (Aja, Dec 3) */
  if (k && k.change != null) chips.push([k.change >= 0 ? 'up' : 'down', VF.signed(k.change, VF.fmt), 'vs last year', k.change >= 0 ? VF.C[2] : VF.C[1]]);
  if (ret) chips.push(['renew', ret.renewal_rate.toFixed(1) + '%', 'renewed', VF.C[0]]);
  if (multi) chips.push(['ahead', multi.multi_year_share.toFixed(0) + '%', 'multi-year', VF.C[0]]);
  if (dues && dues.change_pct != null) chips.push(['dollar', (dues.change_pct >= 0 ? '+' : '−') + Math.round(Math.abs(dues.change_pct)) + '%', 'dues', dues.change_pct >= 0 ? VF.C[2] : VF.C[1]]);
  if (ret) chips.push(['back', VF.fmt(ret.winbacks), 'came back', VF.C[0]]);
  if (mp) chips.push(['pin', mp.top_place, 'Top town', VF.C[0], true]);
  chips.forEach(([ic, num, txt, c, labelFirst]) => {
    const s = document.createElement('span'); s.className = 'vf-insight' + (labelFirst ? ' vf-ins-town' : ''); s.style.setProperty('--ins', c);
    const i = document.createElement('i'); i.appendChild(VF.icon(ic)); i.style.color = c; i.setAttribute('aria-hidden', 'true');
    const n = document.createElement('b'); n.className = 'vf-ins-n'; n.textContent = num;
    const l = document.createElement('span'); l.className = 'vf-ins-l'; l.textContent = txt;
    if (labelFirst) s.append(i, l, ' ', n); else s.append(i, n, ' ', l);
    el.appendChild(s);
  });
});

/* This-year band: big animated numbers, each with its own small graphic */
dash.draw('ministats', (el) => {
  const ys = VF.row('yearStats'), ret = VF.row('retNow'), pay = VF.row2('payments'), mo = VF.row2('monthly');
  el.replaceChildren();
  if (!ys && !ret) { el.classList.toggle('dash-skeleton', dash.data('monthly').status === 'loading'); return; }
  el.classList.remove('dash-skeleton');
  const once = el.__done; el.__done = true;
  const mon = ys ? (VF.months[ys.month] || ys.month) : '';
  const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const tile = (o) => {
    const d = mk('div', 'vf-mini');
    const lab = mk('p', 'vf-kpi-label vf-mini-lab');
    if (o.icon) lab.append(VF.iconBadge(o.icon, o.color));
    lab.append(o.label);
    d.append(lab);
    const row = mk('div', 'vf-mini-row');
    const num = mk('span', 'vf-mini-num');
    if (once) num.__vfCounted = true;
    VF.countTo(num, o.v, o.fmt || VF.fmt);
    row.append(num);
    if (o.delta) { const dl = mk('span', 'vf-delta ' + (o.delta.good ? 'vf-good' : 'vf-bad'), o.delta.text); row.append(dl); }
    const g = mk('div', 'vf-mini-g'); g.setAttribute('aria-hidden', 'true');
    d.append(row, g, mk('span', 'vf-kpi-sub', o.sub));
    el.appendChild(d);
    const tip = d3.select(d).append('div').attr('class', 'vf-tip');
    const show = (ev, head, pairs) => { VF.tipRows(tip, head, pairs); const [px, py] = d3.pointer(ev, d); VF.place(tip, d, px, Math.max(0, py - 90)); };
    const hide = () => tip.style('opacity', 0);
    if (o.detail) d3.select(row).style('cursor', 'default').on('pointermove pointerdown', (ev) => show(ev, o.label, o.detail)).on('pointerleave', hide);
    o.draw && o.draw(g, once, show, hide);
  };
  const W = () => Math.max(120, Math.min(260, (el.clientWidth || 800) / 4 - 48));
  const monthBars = (field, color) => (g, quiet, show, hide) => {
    if (!mo || !ys) return;
    const valOf = (yy, m) => { const r = mo.find((x) => +x.year === yy && x.m === m); return r ? (field === 'added' ? (r.new || 0) + (r.reinstated || 0) : r[field] || 0) : null; };
    const vals = d3.range(1, 13).map((m) => valOf(+ys.year, m));
    const prevVals = d3.range(1, 13).map((m) => valOf(+ys.year - 1, m));
    const word = field === 'added' ? 'Joined' : 'Canceled';
    const hover = (svg, bw) => svg.append('g').selectAll('rect').data(d3.range(12)).join('rect').attr('x', (i) => i * bw).attr('width', bw).attr('y', 0).attr('height', 80).attr('fill', 'transparent')
      .on('pointermove pointerdown', (ev, i) => show(ev, VF.MON3[i] + ' ' + ys.year, [[word, vals[i] == null ? 'not yet' : VF.fmt(vals[i])], [VF.MON3[i] + ' ' + (+ys.year - 1), prevVals[i] == null ? '—' : VF.fmt(prevVals[i])]]))
      .on('pointerleave', hide);
    const w = W(), h = 80, bw = w / 12;
    const max = d3.max(vals) || 1;
    const svg = d3.select(g).append('svg').attr('width', w).attr('height', h);
    const b = svg.selectAll('rect').data(vals).join('rect').attr('x', (v, i) => i * bw + 1).attr('width', Math.max(2, bw - 3)).attr('rx', 2)
      .style('fill', (v) => (v == null ? 'var(--color-border-line)' : color)).style('opacity', (v) => (v == null ? 0.5 : 1));
    const H = (v) => (v == null ? 2 : Math.max(2, (h - 2) * v / max));
    if (!quiet && VF.motion()) b.attr('y', h).attr('height', 0).transition().delay((v, i) => 300 + i * 40).duration(500).ease(d3.easeCubicOut).attr('y', (v) => h - H(v)).attr('height', H);
    else b.attr('y', (v) => h - H(v)).attr('height', H);
    hover(svg, bw);
  };
  if (ys) {
    const dj = ys.added - ys.prior_added, dc = ys.canceled - ys.prior_canceled;
    tile({label: 'Joined', icon: 'userPlus', color: VF.C[2], v: ys.added, delta: {text: (dj >= 0 ? '▲ ' : '▼ ') + Math.abs(dj), good: dj >= 0}, sub: 'vs ' + VF.fmt(ys.prior_added) + ' by ' + mon + ' last year · by month', draw: monthBars('added', VF.C[2]),
      detail: [['Jan–' + mon + ' ' + ys.year, VF.fmt(ys.added)], ['Jan–' + mon + ' ' + (+ys.year - 1), VF.fmt(ys.prior_added)], ['Difference', VF.signed(dj, VF.fmt)], ['Counts', 'new + reinstated']]});
    tile({label: 'Canceled', icon: 'userMinus', color: VF.C[1], v: ys.canceled, delta: {text: (dc > 0 ? '▲ ' : '▼ ') + Math.abs(dc), good: dc <= 0}, sub: 'vs ' + VF.fmt(ys.prior_canceled) + ' by ' + mon + ' last year · by month', draw: monthBars('canceled', VF.C[1]),
      detail: [['Jan–' + mon + ' ' + ys.year, VF.fmt(ys.canceled)], ['Jan–' + mon + ' ' + (+ys.year - 1), VF.fmt(ys.prior_canceled)], ['Difference', VF.signed(dc, VF.fmt)], ['Net this year', VF.signed(ys.added - ys.canceled, VF.fmt)]]});
  }
  if (ret) {
    const n = ret.winbacks + ret.first_time;
    const retAll = VF.row2('retention'), prevR = retAll && retAll.length > 1 ? retAll[retAll.length - 2] : null;
    const dw = prevR ? ret.winbacks - prevR.winbacks : null;
    tile({label: 'Came back', icon: 'back', color: VF.C[0], v: ret.winbacks, delta: dw == null ? null : {text: (dw >= 0 ? '▲ ' : '▼ ') + Math.abs(dw), good: dw >= 0},
      sub: 'of ' + VF.fmt(n) + ' joiners were former members' + (prevR ? ' · ' + VF.fmt(prevR.winbacks) + ' last year' : ''),
      detail: [['Former members back', VF.fmt(ret.winbacks)], ['First-time members', VF.fmt(ret.first_time)], ['Share who came back', Math.round(100 * ret.winbacks / Math.max(1, n)) + '%'], ['Compared with', ret.from + ' roster']]
        .concat(prevR ? [['Last year (' + prevR.from + ' → ' + prevR.to + ')', VF.fmt(prevR.winbacks) + ' (' + Math.round(100 * prevR.winbacks / Math.max(1, prevR.winbacks + prevR.first_time)) + '%)']] : []),
      draw: (g, quiet, show, hide) => {
      const GW = W(), GH = 80;
      let rows = 1, p = 0;
      for (let k = 1; k <= 16; k++) { const q = Math.min(GW / Math.ceil(n / k), GH / k); if (q > p) { p = q; rows = k; } }
      const cols = Math.ceil(n / rows), px = GW / cols, py = GH / rows, r = Math.min(11, Math.min(px, py) * 0.38);
      const svg = d3.select(g).append('svg').attr('width', GW).attr('height', GH);
      const c = svg.selectAll('circle').data(d3.range(n)).join('circle').attr('cx', (i) => Math.floor(i / rows) * px + px / 2).attr('cy', (i) => (i % rows) * py + py / 2).attr('r', r)
        .style('fill', (i) => (i < ret.winbacks ? VF.C[0] : 'var(--color-border-line)'));
      if (!quiet && VF.motion()) c.filter((i) => i < ret.winbacks).attr('r', 0).transition().delay((i) => 400 + i * 50).duration(300).attr('r', r * 1.15);
      svg.append('rect').attr('width', GW).attr('height', GH).attr('fill', 'transparent')
        .on('pointermove pointerdown', (ev) => { const [mx, my] = d3.pointer(ev); const i = Math.min(cols - 1, Math.floor(mx / px)) * rows + Math.min(rows - 1, Math.floor(my / py)); const back = i < ret.winbacks; show(ev, back ? 'Former member, back again' : 'First-time member', [['One dot', 'one business'], [back ? 'Came back' : 'First time', VF.fmt(back ? ret.winbacks : ret.first_time) + ' of ' + VF.fmt(n)]]); })
        .on('pointerleave', hide);
    }});
  }
  const full = pay ? pay.filter((r) => r.payments >= 100) : [];
  if (full.length) {
    const last = full[full.length - 1], prev = full[full.length - 2], trio = full.slice(-3);
    const dp = prev ? Math.round(last.multi_year_share - prev.multi_year_share) : null;
    tile({label: 'Paying ahead', icon: 'ahead', color: VF.C[0], v: Math.round(last.multi_year_share), fmt: (v) => v + '%', delta: dp == null ? null : {text: (dp >= 0 ? '▲ ' : '▼ ') + Math.abs(dp) + ' pts', good: dp >= 0}, sub: 'of ' + last.year + ' payments covered 2+ years',
      detail: [[last.year + ' payments', VF.fmt(last.payments)], ['Covering 2+ years', VF.fmt(last.multi_year) + ' (' + last.multi_year_share.toFixed(1) + '%)']].concat(prev ? [[prev.year, prev.multi_year_share.toFixed(1) + '%']] : []),
      draw: (g, quiet, show, hide) => {
      const w = Math.min(150, W()), h = 74, bw = w / trio.length;
      const svg = d3.select(g).append('svg').attr('width', w).attr('height', h + 12);
      const max = d3.max(trio, (r) => r.multi_year_share) || 1;
      const H = (r) => Math.max(2, (h - 4) * r.multi_year_share / max);
      const b = svg.selectAll('rect').data(trio).join('rect').attr('x', (r, i) => i * bw + 4).attr('width', bw - 10).attr('rx', 3)
        .style('fill', (r) => (r === last ? VF.C[0] : 'var(--cds-chart-muted)'));
      if (!quiet && VF.motion()) b.attr('y', h).attr('height', 0).transition().delay((r, i) => 300 + i * 120).duration(600).ease(d3.easeBackOut).attr('y', (r) => h - H(r)).attr('height', H);
      else b.attr('y', (r) => h - H(r)).attr('height', H);
      svg.selectAll('text').data(trio).join('text').attr('class', 'vf-tick').style('font-size', '10px').attr('x', (r, i) => i * bw + bw / 2 - 1).attr('y', h + 11).attr('text-anchor', 'middle').text((r) => "'" + String(r.year).slice(2));
      svg.append('g').selectAll('rect').data(trio).join('rect').attr('x', (r, i) => i * bw).attr('width', bw).attr('y', 0).attr('height', h + 12).attr('fill', 'transparent')
        .on('pointermove pointerdown', (ev, r) => show(ev, r.year, [['Paid for 2+ years', VF.fmt(r.multi_year) + ' of ' + VF.fmt(r.payments)], ['Share', r.multi_year_share.toFixed(1) + '%']]))
        .on('pointerleave', hide);
    }});
  }
});

/* Scorecard: this year's checks, each with a progress ring and status pill */
dash.draw('goals', (el) => {
  el.replaceChildren();
  const k = VF.kpi(), ys = VF.row('yearStats'), dues = VF.row('duesNow'), retAll = VF.row2('retention');
  const items = [];
  if (k) items.push({t: 'Reach ' + VF.fmt(k.goal) + ' members', v: VF.fmt(k.current) + ' / ' + VF.fmt(k.goal), frac: k.current / k.goal, state: k.current >= k.goal ? 'done' : 'prog'});
  if (ys) items.push({t: 'More new members than last year', v: VF.fmt(ys.added) + ' vs ' + VF.fmt(ys.prior_added), frac: ys.added / Math.max(1, ys.prior_added), state: ys.added > ys.prior_added ? 'done' : 'behind'});
  if (ys) items.push({t: 'Fewer cancellations than last year', v: VF.fmt(ys.canceled) + ' vs ' + VF.fmt(ys.prior_canceled), frac: ys.prior_canceled / Math.max(1, ys.canceled), state: ys.canceled <= ys.prior_canceled ? 'done' : 'behind'});
  if (retAll && retAll.length > 1) { const a = retAll[retAll.length - 1], b = retAll[retAll.length - 2]; items.push({t: 'Renewal rate at or above last year', v: a.renewal_rate.toFixed(1) + '% vs ' + b.renewal_rate.toFixed(1) + '%', frac: a.renewal_rate / b.renewal_rate, state: a.renewal_rate >= b.renewal_rate ? 'done' : 'behind'}); }
  if (dues && dues.change_pct != null) items.push({t: 'Dues revenue ahead of last year', v: (dues.change_pct >= 0 ? '+' : '−') + Math.abs(dues.change_pct).toFixed(1) + '%', frac: 1 + dues.change_pct / 100, state: dues.change_pct >= 0 ? 'done' : 'behind'});
  if (!items.length) { el.classList.toggle('dash-skeleton', VF.kpiLoading()); return; }
  el.classList.remove('dash-skeleton');
  const lab = {done: ['check', 'Done', VF.C[2]], prog: ['clock', 'In progress', VF.C[3]], behind: ['alert', 'Behind', VF.C[1]]};
  items.forEach((it) => {
    const li = document.createElement('li');
    const [ic, word, c] = lab[it.state];
    const svg = d3.select(li).append('svg').attr('viewBox', '0 0 36 36').attr('class', 'vf-goal-ring').attr('aria-hidden', 'true');
    const f = Math.max(0, Math.min(1, it.frac));
    svg.append('circle').attr('cx', 18).attr('cy', 18).attr('r', 14).style('fill', 'none').style('stroke', 'var(--color-border-line)').style('stroke-width', 4);
    svg.append('path').attr('transform', 'translate(18,18)').attr('d', d3.arc().innerRadius(12).outerRadius(16).cornerRadius(2).startAngle(0).endAngle(2 * Math.PI * f)()).style('fill', c);
    if (it.state === 'done') svg.append('text').attr('x', 18).attr('y', 18).attr('dy', '0.35em').attr('text-anchor', 'middle').style('fill', 'var(--color-fg)').style('font-size', '13px').style('font-weight', 800).text('✓');
    const t = document.createElement('span'); t.className = 'vf-goal-t'; t.textContent = it.t;
    const v = document.createElement('b'); v.className = 'vf-goal-v'; v.textContent = it.v;
    const p = document.createElement('span'); p.className = 'vf-pill'; p.style.setProperty('--pill', c); p.append(VF.icon(ic), word);
    li.append(t, v, p); el.appendChild(li);
  });
});

/* Dot columns: one dot per new member, by month; picked year bright, the year before faint */
dash.draw('dotcols', (el) => {
  if (!VF.state(el, ['monthly', 'fluctuation'])) return;
  const all = dash.data('monthly').data.filter((r) => r.members != null);
  const Y = VF.focus(), P = String(+Y - 1);
  const val = (r) => (r ? (r.new || 0) + (r.reinstated || 0) : 0);
  const cur = d3.range(1, 13).map((m) => all.find((r) => String(r.year) === Y && r.m === m));
  const prv = d3.range(1, 13).map((m) => all.find((r) => String(r.year) === P && r.m === m));
  const maxN = d3.max(cur.concat(prv), val) || 1;
  const w = Math.max(240, el.clientWidth);
  const ml = 4, cw = (w - ml) / 12, pitch = Math.max(7, Math.min(11, cw / 3.2)), rad = pitch * 0.36;
  const mt = 22, mb = 22, H = mt + maxN * pitch + mb;
  el.replaceChildren();
  const svg = d3.select(el).append('svg').attr('width', w).attr('height', H).attr('role', 'img')
    .attr('aria-label', 'New members each month in ' + Y + ' (bright) and ' + P + ' (faint), one dot per member. ' + Y + ' total ' + d3.sum(cur, val) + ', ' + P + ' total ' + d3.sum(prv, val) + '.');
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const base = H - mb;
  M.forEach((mName, i) => {
    const cx = ml + i * cw + cw / 2;
    const g = svg.append('g');
    const n0 = val(prv[i]), n1 = val(cur[i]);
    g.selectAll('circle.p').data(d3.range(n0)).join('circle').attr('class', 'p').attr('cx', cx - pitch * 0.6).attr('cy', (j) => base - pitch / 2 - j * pitch).attr('r', rad).style('fill', 'none').style('stroke', 'var(--cds-chart-muted)').style('stroke-width', 1.2);
    const c = g.selectAll('circle.c').data(d3.range(n1)).join('circle').attr('class', 'c').attr('cx', cx + pitch * 0.6).attr('cy', (j) => base - pitch / 2 - j * pitch).attr('r', rad).style('fill', VF.yearCol(Y));
    if (!el.__vfDrawn && VF.motion()) c.attr('r', 0).transition().delay((j) => i * 60 + j * 25).duration(200).attr('r', rad);
    if (cur[i]) g.append('text').attr('class', 'vf-val vf-val-hi').attr('x', cx + pitch * 0.6).attr('y', base - n1 * pitch - 6).attr('text-anchor', 'middle').text(n1);
    g.append('text').attr('class', 'vf-tick').attr('x', cx).attr('y', H - 4).attr('text-anchor', 'middle').text(w < 480 ? mName[0] : mName);
    g.append('rect').attr('x', cx - cw / 2).attr('y', 0).attr('width', cw).attr('height', H).attr('fill', 'transparent')
      .on('pointermove pointerdown', () => { VF.tipRows(tip, mName, [[Y, cur[i] ? VF.fmt(n1) : '—'], [P, VF.fmt(n0)]]); VF.place(tip, el, cx, Math.max(0, base - Math.max(n0, n1) * pitch - 70)); })
      .on('pointerleave', () => tip.style('opacity', 0));
  });
  el.__vfDrawn = true;
  const tip = d3.select(el).append('div').attr('class', 'vf-tip');
});
dash.draw('dotcols-key', (el) => {
  el.replaceChildren();
  if (dash.data('fluctuation').status !== 'ok') return;
  const Y = VF.focus();
  const a = document.createElement('li'); const sa = document.createElement('span'); sa.className = 'vf-sw'; sa.style.background = VF.yearCol(Y); sa.style.borderRadius = '50%'; a.append(sa, Y + ' · one dot per new member');
  const b = document.createElement('li'); const sb = document.createElement('span'); sb.className = 'vf-sw'; sb.style.border = '1.5px solid var(--cds-chart-muted)'; sb.style.borderRadius = '50%'; b.append(sb, String(+Y - 1));
  el.append(a, b);
});

/* Month-by-month log table with status pills */
dash.draw('monthlog', (el) => {
  el.replaceChildren();
  const d = dash.data('monthly');
  if (d.status !== 'ok' || dash.data('fluctuation').status !== 'ok') return;
  const Y = VF.focus();
  const rows = d.data.filter((r) => String(r.year) === Y && r.members != null);
  const mx = d3.max(rows, (r) => Math.max((r.new || 0) + (r.reinstated || 0), r.canceled || 0)) || 1;
  rows.forEach((r) => {
    const add = (r.new || 0) + (r.reinstated || 0), net = add - (r.canceled || 0);
    const st = net > 0 ? ['Growing', VF.C[2]] : net === 0 ? ['Steady', VF.C[5]] : r.m <= 3 ? ['Renewals', VF.C[5]] : ['Watch', VF.C[1]];
    const tr = document.createElement('tr');
    tr.style.setProperty('--j', (add / mx).toFixed(3)); tr.style.setProperty('--l', ((r.canceled || 0) / mx).toFixed(3));
    const heads = ['Month', 'Joined', 'Lost', 'Net', 'Total'];
    [r.month, '+' + add, r.canceled ? '−' + r.canceled : '0', VF.signed(net, VF.fmt), VF.fmt(r.members)].forEach((t, k) => { const td = document.createElement('td'); td.dataset.label = heads[k]; td.textContent = t; tr.appendChild(td); });
    const td = document.createElement('td'); const p = document.createElement('span'); p.className = 'vf-pill'; p.style.setProperty('--pill', st[1]); p.textContent = st[0]; td.appendChild(p); tr.appendChild(td);
    el.appendChild(tr);
  });
});
dash.draw('monthlog-year', (el) => { el.textContent = dash.data('fluctuation').status === 'ok' ? VF.focus() : '—'; });
