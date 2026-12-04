/* ---------- Where members are: data ---------- */
dash.calc('mapStats', {
  title: 'Members in and out of the county',
  description: 'How many current members are in Montgomery County, and the town with the most members.',
  inputs: ['mapdata'],
  fn: (rows) => {
    if (!rows.length) return [];
    const total = rows.reduce((s, r) => s + r.members, 0);
    const inside = rows.filter((r) => r.in_county).reduce((s, r) => s + r.members, 0);
    const by = new Map();
    rows.filter((r) => r.in_county).forEach((r) => by.set(r.place, (by.get(r.place) || 0) + r.members));
    const top = [...by.entries()].sort((a, b) => b[1] - a[1])[0] || ['', 0];
    return [{total, in_county: inside, outside: total - inside, share_in: Math.round(1000 * inside / total) / 10, towns: by.size, top_place: top[0], top_members: top[1]}];
  }
});

dash.calc('tenureStats', {
  title: 'Long-standing members',
  description: 'Current members who joined ten or more years ago, and the year the longest-standing member joined.',
  inputs: ['tenure', 'mapdata'],
  fn: (ten, map) => {
    if (!ten.length) return [];
    const last = Math.max(...ten.map((r) => +r.year));
    const years = map.filter((r) => r.year_joined).map((r) => +r.year_joined);
    return [{ten_plus: ten.filter((r) => +r.year <= last - 10).reduce((s, r) => s + r.members, 0), cutoff: String(last - 10), oldest_year: years.length ? String(Math.min(...years)) : null}];
  }
});

/* Montgomery County, PA outline (lon, lat): the county's official boundary layer (Montgomery County GIS via PASDA, 2022), simplified to about 600 m */
VF.MONTCO = [[-75.35, 40.054], [-75.367, 40.072], [-75.393, 40.061], [-75.42, 40.097], [-75.456, 40.087], [-75.472, 40.113], [-75.462, 40.125], [-75.506, 40.133], [-75.504, 40.16], [-75.526, 40.149], [-75.529, 40.168], [-75.557, 40.207], [-75.575, 40.196], [-75.597, 40.237], [-75.606, 40.237], [-75.603, 40.227], [-75.612, 40.223], [-75.664, 40.245], [-75.687, 40.236], [-75.697, 40.242], [-75.53, 40.447], [-75.015, 40.138], [-75.087, 40.079], [-75.097, 40.069], [-75.087, 40.064], [-75.109, 40.046], [-75.176, 40.085], [-75.188, 40.073], [-75.224, 40.093], [-75.264, 40.054], [-75.206, 40.011], [-75.277, 39.977]];
VF.FIRST_FRAME = 2001;
VF.field('t-ten', 'tenureStats', 'ten_plus', VF.fmt);
VF.field('t-cutoff', 'tenureStats', 'cutoff', String);
VF.field('t-oldest', 'tenureStats', 'oldest_year', String);
