const num = (v) => { if (v == null) return null; const s = String(v).replace(/[$,%\s]/g, ''); if (s === '') return null; const n = Number(s); return Number.isFinite(n) ? n : null; };

dash.loader('fluctuation', {
  description: 'Turns the table (one column per year) into one row per year and checkpoint.',
  fn: ({answer}) => {
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const h = a.headers, rows = [];
    a.rows.forEach((r, i) => {
      const m = /^After (\w{3}) (CXL|New)$/.exec(String(r[0]).trim());
      const month = m ? m[1] : 'Start';
      const label = m ? (month + ' · after ' + (m[2] === 'CXL' ? 'cancellations' : 'new joins')) : 'Year start';
      for (let c = 1; c < h.length; c++) {
        if (!/^\d{4}$/.test(String(h[c]).trim())) continue;
        const s = String(r[c] ?? '').trim();
        if (s === '') continue;
        rows.push({year: String(h[c]).trim(), checkpoint: String(r[0]).trim(), label, month, step: i, members: Number(s)});
      }
    });
    return {columns: ['year', 'checkpoint', 'label', 'month', 'step', 'members'], rows};
  }
});

dash.loader('newjoins', {
  description: 'Turns the table (one column per year) into one row per year and month, with the running total of new members.',
  fn: ({answer}) => {
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const h = a.headers, rows = [];
    a.rows.forEach((r, i) => {
      for (let c = 1; c < h.length; c++) {
        if (!/^\d{4}$/.test(String(h[c]).trim())) continue;
        const s = String(r[c] ?? '').trim();
        if (s === '') continue;
        rows.push({year: String(h[c]).trim(), month: String(r[0]).trim(), m: i + 1, total: Number(s)});
      }
    });
    return {columns: ['year', 'month', 'm', 'total'], rows};
  }
});

dash.loader('coop', {
  description: 'Turns the table (one column per revenue type) into one row per year and type.',
  fn: ({answer}) => {
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const h = a.headers, rows = [];
    a.rows.forEach((r) => {
      for (let c = 1; c < h.length; c++) {
        const name = String(h[c]).trim().replace('Sponorship', 'Sponsorship');
        const s = String(r[c] ?? '').replace(/[$,\s]/g, '');
        if (!name || s === '') continue;
        rows.push({year: String(r[0]).trim(), category: name, revenue: Number(s)});
      }
    });
    return {columns: ['year', 'category', 'revenue'], rows};
  }
});

dash.loader('mix', {
  description: 'Reads the table of member share by business type, one column per year.',
  fn: ({answer}) => {
    const a = typeof answer === 'string' ? JSON.parse(answer) : answer;
    if (a && a.error) throw new Error(a.error.message || String(a.error));
    const h = a.headers.map((x) => String(x).trim());
    const yrs = h.map((x, i) => [x, i]).filter(([x]) => /^\d{4}$/.test(x)).sort((p, q) => p[0] - q[0]);
    const rows = a.rows.filter((r) => String(r[0]).trim() !== '').map((r) => {
      const o = {type: String(r[0]).trim()};
      yrs.forEach(([y, i]) => { const s = String(r[i] ?? '').replace(/[%\s]/g, ''); o[y] = s === '' ? null : Number(s); });
      return o;
    });
    return {columns: ['type', ...yrs.map(([y]) => y)], rows};
  }
});

dash.calc('kpi', {
  title: 'Headline figures',
  description: 'Latest member count, change vs. the same point last year, distance to the 600 goal, new members and co-op revenue to date, and this year’s low point.',
  inputs: ['fluctuation', 'newjoins', 'coop', 'monthly'],
  fn: (counts, joins, coop, monthly) => {
    const GOAL = 600;
    if (!counts.length) return [];
    const yr = Math.max(...counts.map((d) => +d.year));
    const cur = counts.filter((d) => +d.year === yr);
    const latest = cur.reduce((a, b) => (b.step > a.step ? b : a));
    const prevUpTo = counts.filter((d) => +d.year === yr - 1 && d.step <= latest.step);
    const prev = prevUpTo.length ? prevUpTo.reduce((a, b) => (b.step > a.step ? b : a)) : null;
    const yearLow = Math.min(...cur.map((d) => d.members));
    const priorYears = [...new Set(counts.filter((d) => +d.year < yr).map((d) => d.year))];
    const priorLows = priorYears.map((y) => Math.min(...counts.filter((d) => d.year === y).map((d) => d.members)));
    const bestPriorLow = priorLows.length ? Math.max(...priorLows) : null;
    const jc = joins.filter((d) => +d.year === yr);
    const jl = jc.length ? jc.reduce((a, b) => (b.m > a.m ? b : a)) : null;
    const jp = jl ? joins.find((d) => +d.year === yr - 1 && d.m === jl.m) : null;
    const total = (y) => coop.filter((d) => +d.year === y).reduce((s, d) => s + d.revenue, 0);
    const cNow = total(yr), cPrev = total(yr - 1);
    const start = cur.find((d) => d.step === 0);
    /* The month-end count is the official current number when it covers this year */
    const mo = (monthly || []).filter((d) => d.members != null);
    const mLast = mo.length ? mo[mo.length - 1] : null;
    const useM = mLast && +mLast.year === yr;
    const mPrev = useM ? mo.find((d) => +d.year === yr - 1 && d.m === mLast.m) : null;
    const nowN = useM ? mLast.members : latest.members;
    const prevN = useM && mPrev ? mPrev.members : (prev ? prev.members : null);
    const change = prevN != null ? nowN - prevN : null;
    const lowGap = bestPriorLow != null ? yearLow - bestPriorLow : null;
    return [{
      year: String(yr), prior_year: String(yr - 1), as_of: useM ? mLast.month : latest.month,
      current: nowN, prior_same: prevN,
      change, change_abs: change == null ? null : Math.abs(change),
      goal: GOAL, to_goal: GOAL - nowN, pct_goal: Math.round(1000 * nowN / GOAL) / 10,
      year_start: start ? start.members : null, year_low: yearLow, best_prior_low: bestPriorLow,
      low_gap: lowGap, low_gap_abs: lowGap == null ? null : Math.abs(lowGap),
      ytd_new: useM ? mo.filter((d) => +d.year === yr && d.m <= mLast.m).reduce((s, d) => s + (d.new || 0) + (d.reinstated || 0), 0) : (jl ? jl.total : null), ytd_month: useM ? mLast.month : (jl ? jl.month : null),
      prior_ytd_new: useM ? mo.filter((d) => +d.year === yr - 1 && d.m <= mLast.m).reduce((s, d) => s + (d.new || 0) + (d.reinstated || 0), 0) : (jp ? jp.total : null),
      ytd_change: useM ? mo.filter((d) => +d.year === yr && d.m <= mLast.m).reduce((s, d) => s + (d.new || 0) + (d.reinstated || 0), 0) - mo.filter((d) => +d.year === yr - 1 && d.m <= mLast.m).reduce((s, d) => s + (d.new || 0) + (d.reinstated || 0), 0) : (jl && jp ? jl.total - jp.total : null),
      coop_total: cNow, coop_prior: cPrev,
      coop_change_pct: cPrev ? Math.round(1000 * (cNow - cPrev) / cPrev) / 10 : null
    }];
  }
});

dash.calc('lows', {
  title: 'Low point and latest count by year',
  description: 'For each year: the starting count, the lowest count and when it happened, and the latest (or year-end) count.',
  inputs: ['fluctuation', 'monthly'],
  fn: (counts, monthly) => {
    const years = [...new Set(counts.map((d) => d.year))].sort();
    const mo = (monthly || []).filter((d) => d.members != null);
    const mLast = mo.length ? mo[mo.length - 1] : null;
    return years.map((y) => {
      const r = counts.filter((d) => d.year === y).sort((a, b) => a.step - b.step);
      const low = r.reduce((a, b) => (b.members < a.members ? b : a));
      const last = r[r.length - 1];
      const useM = mLast && String(mLast.year) === String(y) && y === years[years.length - 1];
      const latest = useM ? mLast.members : last.members;
      return {year: y, start: r[0].members, low: low.members, low_when: low.label, latest, latest_when: useM ? mLast.month : last.label, recovered: latest - low.members};
    });
  }
});

dash.calc('flow', {
  title: 'New and canceled members by month',
  description: 'For each year and month: members canceled, and new plus reinstated members.',
  inputs: ['monthly'],
  fn: (months) => months.filter((r) => r.new != null || r.canceled != null).map((r) => {
    const gained = (r.new || 0) + (r.reinstated || 0), lost = r.canceled || 0;
    return {year: r.year, month: r.month, m: r.m, gained, lost, net: gained - lost};
  })
});

dash.calc('flowFocus', {
  title: 'Year in one line: start, canceled, joined, end',
  description: 'For the year picked on the page (the latest year by default): last December’s count, members canceled and joined since, and the latest or year-end count.',
  inputs: ['monthly'],
  fn: (months) => {
    const years = [...new Set(months.filter((r) => r.new != null).map((r) => r.year))].sort();
    if (!years.length) return [];
    const p = (dash.params() || {}).focus;
    const y = years.includes(p) ? p : years[years.length - 1];
    const prev = months.find((r) => +r.year === +y - 1 && r.m === 12);
    const ym = months.filter((r) => r.year === y);
    const counted = ym.filter((r) => r.members != null);
    const end = counted.length ? counted.reduce((a, b) => (b.m > a.m ? b : a)) : null;
    const lost = ym.reduce((s, r) => s + (r.canceled || 0), 0);
    const gained = ym.reduce((s, r) => s + (r.new || 0) + (r.reinstated || 0), 0);
    return [{year: y, start: prev ? prev.members : null, lost, gained, end: end ? end.members : null, end_month: end ? end.month : null, is_latest: y === years[years.length - 1]}];
  }
});
