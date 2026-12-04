/* ---------- Where members are, as one circle: county -> towns (a Voronoi treemap) ----------
   Each cell's area is its share of members. Cells are power-diagram regions whose sites and weights are tuned
   until every area matches its target (Nocaj & Brandes' adaptive method), first for the county split, then for
   the towns inside each part. Seeded, so the layout is the same on every load. */
VF.vtm = (() => {
  const area = (P) => { let a = 0; for (let i = 0, n = P.length; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const centroid = (P) => {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0, n = P.length; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; const f = p[0] * q[1] - q[0] * p[1]; a += f; cx += (p[0] + q[0]) * f; cy += (p[1] + q[1]) * f; }
    return Math.abs(a) < 1e-9 ? P[0].slice() : [cx / (3 * a), cy / (3 * a)];
  };
  const clip = (P, a, b, c) => {
    const out = [];
    for (let i = 0, n = P.length; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n];
      const fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c;
      if (fp <= 0) out.push(p);
      if ((fp < 0 && fq > 0) || (fp > 0 && fq < 0)) { const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    }
    return out;
  };
  const cells = (poly, S, W) => S.map((s, i) => {
    let P = poly;
    for (let j = 0; j < S.length && P.length > 2; j++) {
      if (j === i) continue;
      const t = S[j];
      P = clip(P, 2 * (t[0] - s[0]), 2 * (t[1] - s[1]), t[0] * t[0] + t[1] * t[1] - s[0] * s[0] - s[1] * s[1] - W[j] + W[i]);
    }
    return P;
  });
  const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const layout = (poly, values, seed) => {
    const n = values.length;
    if (n === 1) return [poly];
    const tot = d3.sum(values), A = Math.abs(area(poly)), T = values.map((v) => A * v / tot);
    const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
    const x0 = d3.min(xs), x1 = d3.max(xs), y0 = d3.min(ys), y1 = d3.max(ys);
    const r = rng(seed), S = [];
    let guard = 0;
    while (S.length < n && guard++ < 20000) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (inside(poly, x, y)) S.push([x, y]); }
    while (S.length < n) S.push(centroid(poly));
    let W = values.map(() => A / n * 0.05), C = cells(poly, S, W);
    for (let it = 0; it < 220; it++) {
      let err = 0;
      for (let i = 0; i < n; i++) {
        const a = C[i].length > 2 ? Math.abs(area(C[i])) : 0;
        err += Math.abs(a - T[i]);
        if (C[i].length > 2) S[i] = centroid(C[i]);
        W[i] = Math.max(1e-6, W[i] * Math.max(0.5, Math.min(2, T[i] / Math.max(a, 1e-6))));
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const d2 = (S[i][0] - S[j][0]) ** 2 + (S[i][1] - S[j][1]) ** 2;
        if (W[i] - W[j] > d2) W[i] = W[j] + d2 * 0.98;
      }
      C = cells(poly, S, W);
      if (err / A < 0.012 && it > 20) break;
    }
    return C;
  };
  const circle = (cx, cy, R, k) => d3.range(k).map((i) => [cx + R * Math.cos(2 * Math.PI * i / k - Math.PI / 2), cy + R * Math.sin(2 * Math.PI * i / k - Math.PI / 2)]);
  return {area, centroid, layout, circle};
})();

VF.TV_RAMPS = {
  'Montgomery County': ['#8FE3F5', '#1E6F9C'], 'Chester County': ['#5BE3D6', '#137C84'], 'Delaware County': ['#8FB4FF', '#2F55B8'],
  'Philadelphia': ['#B7A6FF', '#5B47C2'], 'Bucks County': ['#7FE0B0', '#1F8A62'], 'Berks County': ['#9AD0E8', '#3F7FA0'],
  'New Jersey': ['#6FC3FF', '#1B5FA8'], 'Elsewhere in Pennsylvania': ['#A8C2D8', '#5B7896'], 'Other states': ['#8C9BC8', '#4B5788'],
  'Address not on file': ['#5A6C9A', '#5A6C9A']
};
VF.TV_SPARE = [['#7ADDE9', '#2B6FA0'], ['#A6F0E8', '#1F9AA6'], ['#9FB8FF', '#3D5FC0']];
VF.townGroups = (rows) => {
  const regions = d3.groups(rows.filter((r) => (r.members || 0) > 0), (r) => r.region || (r.in_county ? 'Montgomery County' : 'Outside the county'));
  const gs = regions.map(([name, rs]) => {
    const towns = d3.rollups(rs, (v) => d3.sum(v, (r) => r.members || 0), (r) => r.place).map(([place, n]) => ({place, n})).sort((a, b) => b.n - a.n);
    return {name, key: name, home: rs.some((r) => r.in_county), nf: /not on file|unknown/i.test(name), n: d3.sum(towns, (t) => t.n), towns};
  });
  gs.sort((a, b) => (b.home - a.home) || (a.nf - b.nf) || (b.n - a.n));
  let spare = 0;
  gs.forEach((g) => { g.ramp = VF.TV_RAMPS[g.name] || VF.TV_SPARE[spare++ % VF.TV_SPARE.length]; });
  return gs;
};

/* Light one town: its cell stands out (the rest dim) and its row in the top-towns list lights too.
   place = null clears it. Used from the cells and from the list, so either side points at the other. */
VF.tvLight = (el, place) => {
  const tv = el.__tv;
  if (!tv || !tv.cells) return;
  tv.cells.forEach((p, k) => {
    const on = k === place;
    p.style('opacity', place == null || on ? 1 : 0.38)
      .style('filter', on ? 'brightness(1.22)' : null)
      .style('stroke', on ? 'var(--color-fg)' : 'var(--color-panel)')
      .style('stroke-width', on ? 3 : 1.5);
    if (on) p.raise();
  });
  tv.side.querySelectorAll('li[data-place]').forEach((li) => li.classList.toggle('is-lit', li.dataset.place === place));
};

dash.draw('townvor', (el) => {
  const d = dash.data('mapdata');
  if (!el.__tv) {
    const stage = document.createElement('div'); stage.className = 'vf-tv-stage';
    const side = document.createElement('div'); side.className = 'vf-tv-side';
    el.replaceChildren(stage, side);
    el.__tv = {stage, side};
  }
  const {stage, side} = el.__tv;
  if (d.status !== 'ok' || !d.data || !d.data.length) { stage.replaceChildren(); side.replaceChildren(); VF.fail(stage, d.status); return; }
  stage.classList.remove('dash-skeleton'); el.classList.remove('dash-skeleton');
  const groups = VF.townGroups(d.data);
  const total = d3.sum(groups, (g) => g.n);
  const w = Math.min(560, Math.max(240, stage.clientWidth || el.clientWidth)), R = w / 2 - 6, cx = w / 2, cy = w / 2;
  const outer = VF.vtm.circle(cx, cy, R, 120);
  const gCells = VF.vtm.layout(outer, groups.map((g) => g.n), 7);
  stage.replaceChildren();
  const svg = d3.select(stage).append('svg').attr('viewBox', '0 0 ' + w + ' ' + w).attr('width', w).attr('height', w).attr('role', 'img')
    .attr('aria-label', 'Members by town, sized by membership: ' + groups.map((g) => g.name + ' ' + g.n + ' (' + g.towns.map((t) => t.place + ' ' + t.n).join(', ') + ')').join('; ') + '.');
  const defs = svg.append('defs');
  defs.append('clipPath').attr('id', 'vfTvClip').append('circle').attr('cx', cx).attr('cy', cy).attr('r', R);
  const tip = d3.select(stage).append('div').attr('class', 'vf-tip');
  const gAll = svg.append('g').attr('clip-path', 'url(#vfTvClip)');
  const labels = svg.append('g').style('pointer-events', 'none');
  const line = (P) => 'M' + P.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
  const cells = new Map(); el.__tv.cells = cells;
  groups.forEach((g, gi) => {
    const poly = gCells[gi];
    if (!poly || poly.length < 3) return;
    const tCells = VF.vtm.layout(poly, g.towns.map((t) => t.n), 11 + gi * 17);
    const ramp = d3.interpolateRgb(g.ramp[0], g.ramp[1]);
    g.towns.forEach((t, ti) => {
      const P = tCells[ti];
      if (!P || P.length < 3) return;
      const col = ramp(g.towns.length > 1 ? Math.min(1, ti / Math.min(g.towns.length - 1, 24)) : 0);
      const path = gAll.append('path').attr('d', line(P)).style('fill', col).style('stroke', 'var(--color-panel)').style('stroke-width', 1.5).style('cursor', 'default')
        .style('transition', 'opacity .18s ease')
        .on('pointermove pointerdown', (ev) => {
          VF.tipRows(tip, t.place, [['Members', VF.fmt(t.n)], ['Share of all members', Math.round(1000 * t.n / total) / 10 + '%'], ['Area', g.name]]);
          const [px, py] = d3.pointer(ev, stage); VF.place(tip, stage, px, Math.max(0, py - 96));
          VF.tvLight(el, t.place);
        })
        .on('pointerleave', () => { tip.style('opacity', 0); VF.tvLight(el, null); });
      cells.set(t.place, path);
      const a = Math.abs(VF.vtm.area(P)), s = Math.sqrt(a), [lx, ly] = VF.vtm.centroid(P);
      const dark = d3.hsl(col).l > 0.56;
      const fill = dark ? '#171B37' : '#EEF6FA';
      if (s < 30) return;
      const fs = Math.max(11, Math.min(18, s / 6.2));
      const name = t.place;
      const fsName = Math.min(fs, (s * 1.02) / (name.length * 0.56));
      const fitsName = fsName >= 10 && s > 44;
      const tx = labels.append('text').attr('x', lx).attr('y', ly).attr('text-anchor', 'middle').style('fill', fill);
      if (fitsName) tx.append('tspan').attr('x', lx).attr('dy', '-0.25em').style('font-size', fsName.toFixed(1) + 'px').style('font-weight', 600).text(name);
      tx.append('tspan').attr('x', lx).attr('dy', fitsName ? '1.15em' : '0.35em').style('font-family', 'var(--font-anthropic-serif)').style('font-weight', 800)
        .style('font-size', Math.round(fs * (fitsName ? 1.35 : 1.1)) + 'px').text(VF.fmt(t.n));
    });
  });
  groups.forEach((g, gi) => { const P = gCells[gi]; if (P && P.length > 2) gAll.append('path').attr('d', line(P)).style('fill', 'none').style('stroke', 'var(--color-bg)').style('stroke-width', 5).style('pointer-events', 'none'); });
  svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', R).style('fill', 'none').style('stroke', 'color-mix(in srgb, var(--c0) 55%, transparent)').style('stroke-width', 2);
  side.replaceChildren();
  const home = groups.filter((g) => g.home), away = groups.filter((g) => !g.home);
  const sw = (g) => { const i = document.createElement('i'); i.style.background = 'linear-gradient(135deg,' + g.ramp[0] + ',' + g.ramp[1] + ')'; return i; };
  home.forEach((g) => {
    const b = document.createElement('div'); b.className = 'vf-tv-grp';
    const nm = document.createElement('span'); nm.className = 'vf-tv-name'; nm.textContent = g.name;
    const n = document.createElement('b'); n.className = 'vf-tv-num'; n.textContent = VF.fmt(g.n);
    const sh = document.createElement('span'); sh.className = 'vf-tv-share'; sh.textContent = Math.round(100 * g.n / total) + '% of members · ' + g.towns.length + ' towns';
    b.append(sw(g), nm, n, sh); side.appendChild(b);
    const top = g.towns.slice().sort((p, q) => q.n - p.n).slice(0, 5);
    const ol = document.createElement('ol'); ol.className = 'vf-towns vf-tv-top'; ol.setAttribute('aria-label', 'Top towns');
    top.forEach((t, ti) => {
      const li = document.createElement('li');
      li.tabIndex = 0; li.dataset.place = t.place;
      const row = document.createElement('div'); row.className = 'vf-towns-top';
      const r = document.createElement('i'); r.textContent = ti + 1;
      const nm2 = document.createElement('span'); nm2.textContent = t.place;
      const v = document.createElement('b'); v.textContent = VF.fmt(t.n);
      row.append(r, nm2, v);
      const bar = document.createElement('div'); bar.className = 'vf-towns-bar';
      const f = document.createElement('div'); f.style.width = (100 * t.n / top[0].n) + '%'; bar.appendChild(f);
      li.append(row, bar);
      const lit = (on) => VF.tvLight(el, on ? t.place : null);
      li.addEventListener('pointerenter', () => lit(true));
      li.addEventListener('pointerleave', () => lit(false));
      li.addEventListener('focus', () => lit(true));
      li.addEventListener('blur', () => lit(false));
      ol.appendChild(li);
    });
    side.appendChild(ol);
  });
  if (away.length) {
    const aw = d3.sum(away, (g) => g.n);
    const b = document.createElement('div'); b.className = 'vf-tv-grp vf-tv-away';
    const nm = document.createElement('span'); nm.className = 'vf-tv-name'; nm.textContent = 'Out of county';
    const n = document.createElement('b'); n.className = 'vf-tv-num'; n.textContent = VF.fmt(aw);
    const sh = document.createElement('span'); sh.className = 'vf-tv-share'; sh.textContent = Math.round(100 * aw / total) + '% of members';
    const i = document.createElement('i'); i.style.background = 'linear-gradient(135deg,#5BE3D6,#5B47C2)';
    b.append(i, nm, n, sh); side.appendChild(b);
    const ul = document.createElement('ul'); ul.className = 'vf-tv-list';
    away.forEach((g) => { const li = document.createElement('li'); const s2 = document.createElement('span'); s2.textContent = g.name; const v = document.createElement('b'); v.textContent = VF.fmt(g.n); li.append(sw(g), s2, v); ul.appendChild(li); });
    side.appendChild(ul);
  }
  const note = document.createElement('p'); note.className = 'vf-kpi-sub vf-tv-note';
  note.append('Each cell is one town, sized by its members; each colour is a county or area.', document.createElement('br'), 'Hover a town in the list, or tap a cell, to match them up.');
  stage.appendChild(note);
});

dash.draw('t-townvor', (el) => {
  const d = dash.data('mapdata');
  el.replaceChildren();
  if (d.status !== 'ok' || !d.data || !d.data.length) { el.textContent = 'Where our members are'; return; }
  const groups = VF.townGroups(d.data), total = d3.sum(groups, (g) => g.n);
  const top = groups.flatMap((g) => g.towns).sort((a, b) => b.n - a.n)[0];
  const next = groups.filter((g) => !g.home && !g.nf)[0];
  const b = (t) => { const n = document.createElement('b'); n.textContent = t; return n; };
  el.append(top.place + ' alone is ', b(Math.round(100 * top.n / total) + '%'), ' of members');
  if (next) el.append('; beyond Montgomery County, ' + next.name + ' leads with ', b(VF.fmt(next.n)));
});
