/* ---------- Card titles that state the takeaway, written from the data ---------- */
VF.title = (name, fn, fallback) => dash.draw(name, (el) => {
  let t = null;
  try { t = fn(); } catch (e) { t = null; }
  el.replaceChildren();
  if (!t) { el.textContent = fallback; return; }
  const re = /(\$?\d[\d,.]*(?:K|%| pts)?)/g;
  let last = 0, m;
  while ((m = re.exec(t))) {
    if (m.index > last) el.append(t.slice(last, m.index));
    const before = t.slice(Math.max(0, m.index - 8), m.index);
    const after = t.slice(re.lastIndex, re.lastIndex + 14);
    const b = document.createElement('b'); b.textContent = m[0];
    if (/(down|−)\s*$/.test(before) || /^\s*(fewer|members behind)/.test(after)) b.className = 'vf-neg';
    if (/^(19|20)\d\d$/.test(m[0])) el.append(m[0]); else el.append(b);
    last = re.lastIndex;
  }
  if (last < t.length) el.append(t.slice(last));
});
VF.pct = (a, b) => (b ? Math.round(100 * (a - b) / b) : null);
VF.updown = (v, unit) => (v >= 0 ? 'up ' : 'down ') + Math.abs(v) + (unit || '');

/* Section headers that state the takeaway: two lines (they restack on phones), no numbers */
VF.h2 = (name, fn, fallback) => dash.draw(name, (el) => {
  let lines = null;
  try { lines = fn(); } catch (e) { lines = null; }
  if (!lines) lines = fallback;
  el.replaceChildren();
  lines.forEach((t, i) => { if (i) el.append(' '); const s = document.createElement('span'); s.className = 'vf-l'; s.textContent = t; el.append(s); });
});
VF.TYPE_NAME = {'Accom.': 'accommodations', 'Food & Bev': 'food & beverage'};
VF.h2('h2-new', () => {
  const k = VF.kpi(); if (!k || k.ytd_change == null) return null;
  return k.ytd_change >= 0 ? ['Recruiting is running', 'ahead of last year'] : ['Recruiting is running', 'behind last year'];
}, ['New members,', 'running total']);
VF.h2('h2-long', () => {
  const mo = VF.row2('monthly'); if (!mo) return null;
  const rows = mo.filter((r) => r.members != null); if (rows.length < 2) return null;
  const last = rows[rows.length - 1], max = d3.max(rows, (r) => r.members);
  if (last.members >= max) return ['Membership is at its', 'highest since ' + rows[0].year];
  const peak = rows.reduce((a, r) => (r.members > a.members ? r : a));
  const after = rows.filter((r) => r.date > peak.date);
  const low = after.length ? after.reduce((a, r) => (r.members < a.members ? r : a)) : null;
  return low && last.members > low.members ? ['Climbing back since', 'the ' + low.year + ' low'] : null;
}, ['Every month', 'since 2015']);
VF.h2('h2-mix', () => {
  const d = dash.data('mixall'); if (d.status !== 'ok' || !d.data.length) return null;
  const {years} = VF.mixYears(d), a = years[0], b = years[years.length - 1];
  const g = d.data.slice().sort((p, q) => ((q[b] || 0) - (q[a] || 0)) - ((p[b] || 0) - (p[a] || 0)))[0];
  if (!((g[b] || 0) - (g[a] || 0) > 0)) return ['A steady mix', 'of business types'];
  return ['The mix is shifting', 'toward ' + (VF.TYPE_NAME[g.type] || g.type.toLowerCase())];
}, ['Members by', 'business type']);
VF.h2('h2-coop', () => {
  const yd = VF.row2('coopYears'); if (!yd || !yd.length) return null;
  const r = yd[yd.length - 1], tgt = r.goal || r.budget;
  if (tgt && r.total >= tgt) return ['Co-op revenue has', 'passed its goal'];
  if (r.prior_same) return ['Co-op revenue is', (r.total >= r.prior_same ? 'ahead of' : 'behind') + ' last year'];
  return null;
}, ['Co-op &', 'sponsorship revenue']);

/* Scorecard and paying-ahead card titles */
VF.title('t-score', () => {
  const k = VF.kpi(), ys = VF.row('yearStats'), dues = VF.row('duesNow'), ret = VF.row2('retention');
  const met = [];
  if (k) met.push(k.current >= k.goal);
  if (ys) { met.push(ys.added > ys.prior_added); met.push(ys.canceled <= ys.prior_canceled); }
  if (ret && ret.length > 1) met.push(ret[ret.length - 1].renewal_rate >= ret[ret.length - 2].renewal_rate);
  if (dues && dues.change_pct != null) met.push(dues.change_pct >= 0);
  if (!met.length) return null;
  const n = met.filter(Boolean).length;
  return n === met.length ? 'All ' + met.length + ' goals met so far' : n + ' of ' + met.length + ' goals met so far';
}, 'Scorecard');
VF.title('t-multi', () => {
  const d = dash.data('payments'); if (d.status !== 'ok') return null;
  const rows = d.data.filter((r) => r.payments >= 100).slice(-5); if (rows.length < 2) return null;
  const a = rows[0], b = rows[rows.length - 1];
  const s = (r) => Math.round(r.multi_year_share) + '%';
  return s(b) + ' of payments now cover two or more years, ' + (b.multi_year_share >= a.multi_year_share ? 'up' : 'down') + ' from ' + s(a) + ' in ' + a.year;
}, 'Payments covering two or more years');

/* Overview */
VF.title('t-traj', () => {
  const k = VF.kpi(); if (!k || k.change == null) return null;
  return k.year + ' is running ' + VF.fmt(Math.abs(k.change)) + ' members ' + (k.change >= 0 ? 'ahead of' : 'behind') + ' ' + k.prior_year;
}, 'Member count through the year');

/* Retention */
VF.title('t-retline', () => {
  const r = VF.row2('retention'); if (!r || r.length < 2) return null;
  const a = r[r.length - 1], b = r[r.length - 2];
  return a.renewal_rate.toFixed(1) + '% renewed this year, ' + (a.renewal_rate >= b.renewal_rate ? 'up' : 'down') + ' from ' + b.renewal_rate.toFixed(1) + '%';
}, 'Renewal rate by year');
VF.title('t-dots', () => {
  const t = VF.row2('tenure'), k = VF.kpi(); if (!t || !k) return null;
  const n = d3.sum(t.filter((r) => +r.year >= 2022), (r) => r.members);
  return VF.fmt(n) + ' of today’s ' + VF.fmt(k.current) + ' members joined in 2022 or later';
}, 'Every current member, shaded by when they joined');

/* Growth */
VF.title('t-joins', () => {
  const k = VF.kpi(); if (!k || k.ytd_new == null) return null;
  const m = VF.months[k.ytd_month] || k.ytd_month;
  return VF.fmt(k.ytd_new) + ' new members through ' + m + (k.ytd_change != null ? ', ' + (k.ytd_change >= 0 ? VF.fmt(k.ytd_change) + ' more' : VF.fmt(-k.ytd_change) + ' fewer') + ' than last year' : '');
}, 'Running total of new members');
VF.title('t-dotcols', () => {
  const mo = VF.row2('monthly'); if (!mo || dash.data('fluctuation').status !== 'ok') return null;
  const Y = VF.focus();
  const yr = mo.filter((r) => String(r.year) === Y && r.members != null);
  if (!yr.length) return null;
  const b = yr.reduce((a, r) => (((r.new || 0) + (r.reinstated || 0)) > ((a.new || 0) + (a.reinstated || 0)) ? r : a));
  return (VF.months[b.month] || b.month) + ' was ' + Y + '’s busiest month, with ' + VF.fmt((b.new || 0) + (b.reinstated || 0)) + ' new members';
}, 'Every new member, month by month');

/* History */
VF.title('t-long', () => {
  const mo = VF.row2('monthly'); if (!mo) return null;
  const rows = mo.filter((r) => r.members != null);
  const peak = rows.reduce((a, r) => (r.members > a.members ? r : a));
  const after = rows.filter((r) => r.date > peak.date);
  const low = after.reduce((a, r) => (r.members < a.members ? r : a), after[0]);
  const last = rows[rows.length - 1];
  if (!low) return null;
  return 'Back to ' + VF.fmt(last.members) + ' members, up from a low of ' + VF.fmt(low.members) + ' in ' + low.year;
}, 'Members at each month end');
VF.title('t-duesmonth', () => {
  const r = VF.row('duesNow'); if (!r || r.change_pct == null) return null;
  return 'Dues revenue is ' + VF.updown(Math.round(r.change_pct * 10) / 10, '%') + ' on the same months of ' + (+r.year - 1);
}, 'Dues revenue by month');

/* Members */
VF.title('t-mixbars', () => {
  const d = dash.data('mixall'); if (d.status !== 'ok' || !d.data.length) return null;
  const {years} = VF.mixYears(d), a = years[0], b = years[years.length - 1];
  const g = d.data.slice().sort((p, q) => ((q[b] || 0) - (q[a] || 0)) - ((p[b] || 0) - (p[a] || 0)))[0];
  const ch = (g[b] || 0) - (g[a] || 0);
  return ch > 0 ? g.type + ' has gained the most since ' + a + ' (+' + ch + ' pts)' : 'The mix has held steady since ' + a;
}, 'Share by year');
VF.title('t-mixflow', () => {
  const d = dash.data('mixflow'); if (d.status !== 'ok' || !d.data.length) return null;
  const Y = [...new Set(d.data.map((r) => String(r.year)))].sort().pop();
  const yr = d.data.filter((r) => String(r.year) === Y);
  const J = d3.sum(yr, (r) => r.joined), L = d3.sum(yr, (r) => r.left);
  const best = yr.slice().sort((a, b) => (b.joined - b.left) - (a.joined - a.left))[0];
  return Y + ': ' + VF.fmt(J) + ' joined, ' + VF.fmt(L) + ' left; ' + best.type + ' grew the most';
}, 'Who joined and who left, by business type');
VF.title('t-dues', () => {
  const d = dash.data('duesGroups'); if (d.status !== 'ok' || !d.data.length) return null;
  const rest = d.data.slice(1).sort((a, b) => b.members - a.members)[0];
  return rest ? 'After standard dues, ' + rest.group.replace(/ \(no dues\)/, '').toLowerCase() + ' are the next-biggest group' : null;
}, 'Members by dues level');

/* Co-op */
VF.title('t-coopcum', () => {
  const yd = VF.row2('coopYears'), mo = VF.row2('coopmonthly'); if (!yd || !mo) return null;
  const r = yd[yd.length - 1], tgt = r.goal || r.budget; if (!tgt) return null;
  let t = 0, hit = null;
  for (let m = 1; m <= r.thru; m++) { t += d3.sum(mo.filter((x) => x.year === r.year && x.m === m), (x) => x.revenue); if (hit == null && t >= tgt) hit = m; }
  return hit ? r.year + ' passed its ' + VF.moneyS(tgt) + ' goal in ' + VF.months[VF.MON3[hit - 1]] : r.year + ' is ' + Math.round(100 * r.total / tgt) + '% of the way to its ' + VF.moneyS(tgt) + ' goal';
}, 'Revenue added up through the year');
VF.title('t-coopmix', () => {
  const yd = VF.row2('coopYears'), mo = VF.row2('coopmonthly'); if (!yd || !mo) return null;
  const r = yd[yd.length - 1], prev = String(+r.year - 1);
  const tot = (y, c, thru) => d3.sum(mo.filter((x) => x.year === y && x.category === c && x.m <= thru), (x) => x.revenue);
  const cats = [...new Set(mo.map((x) => x.category))].map((c) => ({c, v: tot(r.year, c, 12), p: tot(prev, c, r.thru)})).sort((a, b) => b.v - a.v);
  const top = cats[0], ch = VF.pct(top.v, top.p);
  return 'The ' + VF.nice(top.c).toLowerCase() + ' brings in the most: ' + VF.moneyS(top.v) + (ch != null ? ', ' + VF.updown(ch, '%') : '');
}, 'This year by category');
VF.title('t-coopyears', () => {
  const yd = VF.row2('coopYears'); if (!yd || yd.length < 3) return null;
  let i = yd.length - 1;
  while (i > 0 && yd[i].total > yd[i - 1].total && +yd[i].year - +yd[i - 1].year === 1) i--;
  const met = yd.filter((r) => r.goal && r.total >= r.goal).length;
  return (i < yd.length - 2 ? 'Revenue has grown every year since ' + yd[i].year : 'Revenue by year') + (met ? ' and met its goal ' + met + ' year' + (met === 1 ? '' : 's') + ' running' : '');
}, 'Every year, with its goal');
VF.title('t-coopevents', () => {
  const mo = VF.row2('coopmonthly'); if (!mo) return null;
  const ys = [...new Set(mo.map((x) => x.year))].sort();
  const v = (y) => d3.sum(mo.filter((x) => x.year === y && x.category === 'Annual luncheon'), (x) => x.revenue);
  const have = ys.filter((y) => v(y) > 0);
  if (have.length < 2) return null;
  const a = have[0], b = have[have.length - 1];
  return 'The annual luncheon has grown ' + VF.pct(v(b), v(a)) + '% since ' + a;
}, 'The events, year by year');
