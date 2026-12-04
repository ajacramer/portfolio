/* ---------- Retention tiles: animated rings ---------- */
VF.ringStat = (el, frac, mid, label, color, aria) => {
  el.replaceChildren();
  const S = 128, R = 50;
  const svg = d3.select(el).append('svg').attr('viewBox', '0 0 ' + S + ' ' + S).attr('role', 'img').attr('aria-label', aria);
  const g = svg.append('g').attr('transform', 'translate(64,64)');
  const arc = d3.arc().innerRadius(R - 7).outerRadius(R + 7).cornerRadius(7).startAngle(0);
  g.append('path').attr('d', arc({endAngle: 2 * Math.PI})).style('fill', 'var(--color-border-line)').style('opacity', 0.55);
  const f = Math.max(0.015, Math.min(1, frac));
  const p = g.append('path').style('fill', color).attr('filter', VF.glow(svg, 'vfRing-' + (el.id || 'x'), color));
  if (!el.__vfDrawn && VF.motion()) p.transition().delay(250).duration(1300).ease(d3.easeCubicOut).attrTween('d', () => (t) => arc({endAngle: 2 * Math.PI * f * t}));
  else p.attr('d', arc({endAngle: 2 * Math.PI * f}));
  el.__vfDrawn = true;
  g.append('text').attr('class', 'vf-liq-num').attr('text-anchor', 'middle').attr('y', 6).text(mid);
  g.append('text').attr('class', 'vf-liq-lbl').attr('text-anchor', 'middle').attr('y', 22).text(label);
};
dash.draw('ring-wins', (el) => {
  const r = VF.row('retNow');
  if (!r) { el.replaceChildren(); el.classList.toggle('dash-skeleton', dash.data('retention').status === 'loading'); return; }
  el.classList.remove('dash-skeleton');
  const n = r.winbacks + r.first_time, f = n ? r.winbacks / n : 0;
  VF.ringStat(el, f, Math.round(100 * f) + '%', 'OF JOINERS', VF.C[0], r.winbacks + ' of ' + n + ' joiners this year were former members');
});
dash.draw('ring-ten', (el) => {
  const t = VF.row('tenureStats'), k = VF.kpi();
  if (!t || !k) { el.replaceChildren(); el.classList.toggle('dash-skeleton', dash.data('tenure').status === 'loading'); return; }
  el.classList.remove('dash-skeleton');
  const f = t.ten_plus / k.current;
  VF.ringStat(el, f, Math.round(100 * f) + '%', 'OF MEMBERS', VF.C[0], t.ten_plus + ' of ' + k.current + ' members have been with us 10 or more years');
});

/* ---------- Paying ahead: money already banked for future years ---------- */
dash.draw('banked', (el) => {
  const d = dash.data('banked');
  el.replaceChildren();
  if (d.status !== 'ok' || !d.data || !d.data.length) { VF.fail(el, d.status); return; }
  el.classList.remove('dash-skeleton');
  const rows = d.data.slice().sort((a, b) => +a.for_year - +b.for_year);
  const next = rows[0], later = rows.slice(1);
  const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  el.append(mk('p', 'vf-kpi-label', 'Already collected toward ' + next.for_year + ' dues'));
  const big = mk('div', 'vf-bank-num'); el.append(big);
  VF.countTo(big, next.total, VF.money);
  const dy = dash.data('duesYear'), fullYears = dy.status === 'ok' ? (dy.data || []).filter((r) => !r.partial) : [];
  const ref = fullYears[fullYears.length - 1];
  if (ref && ref.total) el.append(mk('p', 'vf-bank-ctx', 'That’s ' + Math.round(100 * next.total / ref.total) + '% of a full year of dues (' + ref.year + ': ' + VF.moneyS(ref.total) + ') in the bank before renewal season starts.'));
  const parts = [{k: 'Multi-year memberships', v: next.from_multi_year, c: VF.C[0]}, {k: 'Renewals paid early', v: next.from_early_renewals, c: '#1F9AA6'}].filter((p) => p.v > 0);
  const bar = mk('div', 'vf-bank-bar'); bar.setAttribute('role', 'img');
  bar.setAttribute('aria-label', parts.map((p) => p.k + ' ' + VF.money(p.v)).join(', '));
  parts.forEach((p, i) => {
    const s = mk('div'); s.style.background = p.c; s.style.flexGrow = '0'; s.style.flexBasis = '0%';
    bar.appendChild(s);
    const pct = 100 * p.v / next.total;
    if (VF.motion() && !el.__vfDrawn) requestAnimationFrame(() => requestAnimationFrame(() => { s.style.transition = 'flex-basis 1.1s cubic-bezier(.2,.75,.25,1) ' + (0.3 + i * 0.15) + 's'; s.style.flexBasis = pct + '%'; }));
    else s.style.flexBasis = pct + '%';
  });
  el.__vfDrawn = true;
  el.append(bar);
  const key = mk('ul', 'vf-bank-key');
  parts.forEach((p) => { const li = mk('li'); const sw = mk('span', 'vf-sw'); sw.style.background = p.c; li.append(sw, mk('b', null, VF.money(p.v)), ' ' + p.k.toLowerCase() + ' · ' + Math.round(100 * p.v / next.total) + '%'); key.append(li); });
  el.append(key);
  if (later.length) {
    const fut = mk('div', 'vf-bank-later');
    fut.append(mk('span', 'vf-kpi-label', 'Further ahead'));
    later.forEach((r) => { const c = mk('span', 'vf-bank-chip'); c.append(mk('b', null, r.for_year), ' ' + VF.money(r.total)); fut.append(c); });
    el.append(fut);
  }
});

dash.draw('multicols', function vfMulticols(el) {
  if (!VF.state(el, ['payments'])) return;
  const all = dash.data('payments').data.filter((r) => r.payments >= 100 && r.multi_year_share > 0);
  const rows = all.slice(-5);
  if (!rows.length) { el.replaceChildren(); return; }
  const last = rows[rows.length - 1];
  /* shorter, and sized so this card ends level with the "already collected" card beside it */
  const w = Math.max(260, el.clientWidth), h = VF.fillTo(el, 200, 150, 230, () => vfMulticols(el)), mt = 36, mb = 28;
  el.replaceChildren();
  const svg = d3.select(el).append('svg').attr('width', w).attr('height', h).attr('role', 'img')
    .attr('aria-label', 'Share of membership payments covering two or more years: ' + rows.map((r) => r.year + ' ' + Math.round(r.multi_year_share) + '%').join(', ') + '.');
  const defs = svg.append('defs');
  const gr = defs.append('linearGradient').attr('id', 'vfMultiGrad').attr('x1', 0).attr('x2', 0).attr('y1', 0).attr('y2', 1);
  gr.append('stop').attr('offset', '0%').style('stop-color', VF.C[0]); gr.append('stop').attr('offset', '100%').style('stop-color', VF.C[0]).style('stop-opacity', 0.35);
  const x = d3.scaleBand().domain(rows.map((r) => r.year)).range([0, w]).padding(0.28);
  const y = d3.scaleLinear().domain([0, Math.max(40, d3.max(rows, (r) => r.multi_year_share))]).range([h - mb, mt]);
  svg.append('line').attr('x1', 0).attr('x2', w).attr('y1', y(0)).attr('y2', y(0)).attr('class', 'vf-zero');
  const g = svg.selectAll('g.col').data(rows).join('g').attr('class', 'col');
  const bars = g.append('rect').attr('x', (r) => x(r.year)).attr('width', x.bandwidth()).attr('rx', 8)
    .attr('fill', (r) => (r === last ? 'url(#vfMultiGrad)' : 'var(--cds-chart-muted)')).style('opacity', (r) => (r === last ? 1 : 0.55));
  const lab = g.append('text').attr('class', 'vf-col-num').attr('x', (r) => x(r.year) + x.bandwidth() / 2).attr('text-anchor', 'middle')
    .style('fill', (r) => (r === last ? VF.C[0] : 'var(--color-fg-muted)'));
  g.append('text').attr('class', 'vf-tick').attr('x', (r) => x(r.year) + x.bandwidth() / 2).attr('y', h - 8).attr('text-anchor', 'middle').text((r) => r.year);
  const H = (r) => Math.max(3, y(0) - y(r.multi_year_share));
  if (!el.__vfDrawn && VF.motion()) {
    bars.attr('y', y(0)).attr('height', 0).transition().delay((r, i) => 200 + i * 130).duration(800).ease(d3.easeCubicOut).attr('y', (r) => y(0) - H(r)).attr('height', H);
    lab.attr('y', y(0) - 8).style('opacity', 0).text('0%').transition().delay((r, i) => 200 + i * 130).duration(800).ease(d3.easeCubicOut).attr('y', (r) => y(0) - H(r) - 10).style('opacity', 1)
      .tween('text', function (r) { const it = d3.interpolateNumber(0, r.multi_year_share); return (t) => { this.textContent = Math.round(it(t)) + '%'; }; });
  } else {
    bars.attr('y', (r) => y(0) - H(r)).attr('height', H);
    lab.attr('y', (r) => y(0) - H(r) - 10).text((r) => Math.round(r.multi_year_share) + '%');
  }
  el.__vfDrawn = true;
  const tip = d3.select(el).append('div').attr('class', 'vf-tip');
  g.append('rect').attr('x', (r) => x(r.year)).attr('width', x.bandwidth()).attr('y', 0).attr('height', h).attr('fill', 'transparent')
    .on('pointermove pointerdown', (ev, r) => { VF.tipRows(tip, r.year, [['Paid for 2+ years', VF.fmt(r.multi_year) + ' of ' + VF.fmt(r.payments)], ['Share', r.multi_year_share.toFixed(1) + '%']]); VF.place(tip, el, x(r.year) + x.bandwidth() / 2, 0); })
    .on('pointerleave', () => tip.style('opacity', 0));
});
dash.draw('multi-sub', (el) => {
  const d = dash.data('payments');
  if (d.status !== 'ok') { el.textContent = '—'; return; }
  const full = d.data.filter((r) => r.payments >= 100), r = full[full.length - 1];
  el.textContent = r ? VF.fmt(r.multi_year) + ' of ' + VF.fmt(r.payments) + ' membership payments in ' + r.year + ' covered two or more years.' : '';
});

/* ---------- Members by dues level: one 100% bar, then a ranked list ---------- */
dash.draw('duesstack', (el) => {
  const d = dash.data('duesGroups');
  el.replaceChildren();
  if (d.status !== 'ok' || !d.data || !d.data.length) { VF.fail(el, dash.data('dueslevels').status); return; }
  el.classList.remove('dash-skeleton');
  const rows = d.data, total = d3.sum(rows, (r) => r.members);
  const cols = [VF.C[0], '#A6F0E8', '#5BE3D6', '#3D8FC2', '#1F9AA6', '#4F7FD6'];
  const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const head = mk('div', 'vf-dl-head');
  const big = mk('span', 'vf-dl-big'); VF.countTo(big, rows[0].share, (v) => Math.round(v) + '%');
  head.append(big, mk('span', 'vf-kpi-sub', 'pay the standard $275 dues · ' + VF.fmt(total) + ' on the roster'));
  el.appendChild(head);
  const bar = mk('div', 'vf-dl-bar'); bar.setAttribute('role', 'img');
  bar.setAttribute('aria-label', 'Members by dues level: ' + rows.map((r) => r.group + ' ' + r.members + ' (' + r.share + '%)').join(', ') + '.');
  const segs = rows.map((r, i) => { const s = mk('div'); s.style.background = cols[i]; s.style.flexGrow = String(Math.max(r.members, 0.001)); s.style.animationDelay = (0.1 + i * 0.07) + 's'; bar.appendChild(s); return s; });
  el.appendChild(bar);
  const ul = mk('ul', 'vf-dl-list');
  const max = d3.max(rows, (r) => r.members) || 1;
  const items = rows.map((r, i) => {
    const li = mk('li'); li.tabIndex = 0;
    const sw = mk('i'); sw.style.background = cols[i];
    const nm = mk('span', null, r.group);
    const n = mk('b', null, VF.fmt(r.members));
    const p = mk('em', null, r.share + '%');
    const track = mk('div', 'vf-dl-track'); const fill = mk('div'); fill.style.width = (100 * r.members / max) + '%'; fill.style.background = cols[i]; fill.style.animationDelay = (0.2 + i * 0.07) + 's'; track.appendChild(fill);
    li.append(sw, nm, n, p, track); ul.appendChild(li);
    return li;
  });
  el.appendChild(ul);
  const focus = (k) => { segs.forEach((s, i) => { s.style.opacity = k == null || i === k ? '1' : '0.25'; }); items.forEach((li, i) => li.classList.toggle('vf-dim', k != null && i !== k)); };
  items.forEach((li, i) => { li.addEventListener('pointerenter', () => focus(i)); li.addEventListener('focus', () => focus(i)); li.addEventListener('pointerleave', () => focus(null)); li.addEventListener('blur', () => focus(null)); });
  segs.forEach((s, i) => { s.addEventListener('pointerenter', () => focus(i)); s.addEventListener('pointerleave', () => focus(null)); });
});

/* ---------- Who joined and who left, by business type ---------- */
dash.draw('mixflow', (el) => {
  const d = dash.data('mixflow');
  if (!el.__mf) {
    const s = el.__mf = {year: null};
    const top = document.createElement('div'); top.className = 'vf-card-head';
    const lab = document.createElement('label'); lab.className = 'vf-sel';
    const sel = document.createElement('select'); sel.setAttribute('aria-label', 'Year');
    lab.append('Year ', sel);
    const sum = document.createElement('span'); sum.className = 'vf-kpi-sub vf-mf-sum';
    top.append(sum, lab);
    const stage = document.createElement('div'); stage.className = 'vf-mf-stage';
    el.replaceChildren(top, stage);
    Object.assign(s, {sel, sum, stage});
    sel.addEventListener('change', () => { s.year = sel.value; if (s.render) s.render(); });
  }
  const s = el.__mf, st = s.stage;
  if (d.status !== 'ok') { st.replaceChildren(); s.render = null; VF.fail(st, d.status); return; }
  st.classList.remove('dash-skeleton');
  const rows = d.data;
  const years = [...new Set(rows.map((r) => String(r.year)))].sort();
  if (!years.includes(s.year)) s.year = years[years.length - 1];
  s.sel.replaceChildren(...years.slice().reverse().map((y) => { const o = document.createElement('option'); o.value = y; o.textContent = y; return o; }));
  s.sel.value = s.year;
  const max = d3.max(rows, (r) => Math.max(r.joined, r.left)) || 1;
  s.render = () => {
    const Y = s.year, yr = rows.filter((r) => String(r.year) === Y).sort((a, b) => (b.joined - b.left) - (a.joined - a.left));
    const J = d3.sum(yr, (r) => r.joined), L = d3.sum(yr, (r) => r.left);
    s.sum.textContent = '+' + VF.fmt(J) + ' joined · −' + VF.fmt(L) + ' left in ' + Y;
    st.replaceChildren();
    const card = el.closest('.vf-card');
    let rh = 52;
    if (card && card.parentElement && card.getBoundingClientRect().width < card.parentElement.clientWidth * 0.8) {
      const nb = [...card.parentElement.children].find((c) => c !== card && c.classList.contains('vf-card') && Math.abs(c.getBoundingClientRect().top - card.getBoundingClientRect().top) < 4);
      const last = nb && nb.lastElementChild;
      if (last) {
        const nat = last.getBoundingClientRect().bottom - nb.getBoundingClientRect().top + parseFloat(getComputedStyle(nb).paddingBottom || 0);
        const used = st.getBoundingClientRect().top - card.getBoundingClientRect().top;
        const after = [...card.children].filter((c) => c !== el && c.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING).reduce((sum, c) => sum + c.getBoundingClientRect().height + 8, 0);
        const avail = nat - used - after - parseFloat(getComputedStyle(card).paddingBottom || 0) - 28;
        if (avail > 0 && yr.length) rh = Math.max(44, Math.min(68, Math.floor(avail / yr.length)));
      }
    }
    const w = Math.max(240, st.clientWidth), narrow = w < 420, lw = narrow ? 0 : 140, top = 24;
    if (narrow) rh = Math.max(rh, 64);
    const H = top + yr.length * rh + 6;
    const mid = lw + (w - lw) / 2, half = (w - lw) / 2 - 40;
    const x = d3.scaleLinear().domain([0, max]).range([0, half]);
    const svg = d3.select(st).append('svg').attr('width', w).attr('height', H).attr('role', 'img')
      .attr('aria-label', 'Businesses that joined and left in ' + Y + ' by business type: ' + yr.map((r) => r.type + ' +' + r.joined + ' / −' + r.left).join(', ') + '.');
    svg.append('text').attr('class', 'vf-tick').attr('x', mid - 8).attr('y', 12).attr('text-anchor', 'end').style('fill', VF.C[1]).style('font-weight', 700).text('◀ Left');
    svg.append('text').attr('class', 'vf-tick').attr('x', mid + 8).attr('y', 12).style('fill', VF.C[2]).style('font-weight', 700).text('Joined ▶');
    svg.append('line').attr('x1', mid).attr('x2', mid).attr('y1', top - 4).attr('y2', H - 2).attr('class', 'vf-zero');
    const tip = d3.select(st).append('div').attr('class', 'vf-tip');
    const dur = VF.motion() ? 600 : 0;
    yr.forEach((r, i) => {
      const rowTop = top + i * rh, cy = narrow ? rowTop + rh - 18 : rowTop + rh / 2, bh = narrow ? 20 : Math.round(rh * 0.56), ly = narrow ? rowTop + 14 : cy;
      const g = svg.append('g');
      VF.iconAt(g, VF.ICON_TYPE(r.type), 0, ly - 10, 20, 'var(--color-fg-muted)');
      g.append('text').attr('class', 'vf-strip-lbl').style('font-size', '16px').attr('x', 30).attr('y', ly).attr('dy', '0.32em').text(r.type);
      g.append('rect').attr('x', mid - 1).attr('y', cy - bh / 2).attr('height', bh).attr('rx', 4).attr('width', 0).style('fill', VF.C[1])
        .transition().duration(dur).delay(i * 60).attr('x', mid - 1 - x(r.left)).attr('width', x(r.left));
      g.append('rect').attr('x', mid + 1).attr('y', cy - bh / 2).attr('height', bh).attr('rx', 4).attr('width', 0).style('fill', VF.C[2])
        .transition().duration(dur).delay(i * 60).attr('width', x(r.joined));
      g.append('text').attr('class', 'vf-val vf-mf-num').attr('x', mid - 1 - x(r.left) - 8).attr('y', cy).attr('dy', '0.32em').attr('text-anchor', 'end').text('−' + r.left);
      g.append('text').attr('class', 'vf-val vf-val-hi vf-mf-num').attr('x', mid + 1 + x(r.joined) + 8).attr('y', cy).attr('dy', '0.32em').text('+' + r.joined);
      g.append('rect').attr('x', 0).attr('y', rowTop).attr('width', w).attr('height', rh).attr('fill', 'transparent')
        .on('pointermove pointerdown', () => { VF.tipRows(tip, r.type + ' · ' + Y, [['Joined', '+' + VF.fmt(r.joined)], ['Left', '−' + VF.fmt(r.left)], ['Net', VF.signed(r.joined - r.left, VF.fmt)]]); VF.place(tip, st, mid, Math.max(0, cy - 80)); })
        .on('pointerleave', () => tip.style('opacity', 0));
    });
  };
  s.render();
});
