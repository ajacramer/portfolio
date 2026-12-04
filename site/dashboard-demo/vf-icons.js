/* ---------- Icon set: one line style (24-unit grid, round strokes), coloured by the caller ---------- */
VF.ICONS = {
  up: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  down: '<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  renew: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>',
  ahead: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/><path d="M9 15l2 2 4-4"/>',
  dollar: '<path d="M12 3v18"/><path d="M17 7.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2.2 2.6 5 3 5 1.4 5 3.5-2.2 3-5 3-5-1.1-5-3"/>',
  back: '<path d="M9 14l-5-5 5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-4"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  userPlus: '<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0"/><path d="M19 8v6"/><path d="M16 11h6"/>',
  userMinus: '<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0 1 14 0"/><path d="M16 11h6"/>',
  bed: '<path d="M3 19V6"/><path d="M3 15h18v4"/><path d="M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
  dining: '<path d="M4 3v5a3 3 0 0 0 6 0V3"/><path d="M7 3v18"/><path d="M18 21V3c-2.5 1.5-3.5 4-3.5 7.5V13H18"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 7v2M14 11v2M14 15v2"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
  golf: '<path d="M8 20V3l9 4-9 4"/><path d="M4 21h10"/>',
  luncheon: '<circle cx="12" cy="12" r="4.5"/><path d="M2.5 4v4a1.5 1.5 0 0 0 3 0V4"/><path d="M4 9.5V20"/><path d="M21.5 20V4c-1.2.8-2 2.6-2 5v4h2"/>',
  sparkle: '<path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  billboard: '<rect x="3" y="4" width="18" height="10" rx="1.5"/><path d="M8 14v7M16 14v7"/>',
  guide: '<path d="M4 19V5a2 2 0 0 1 2-2h14v14H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14"/>',
  digital: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 21h8M12 16v5"/>',
  play: '<path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z" fill="currentColor"/>',
  pause: '<rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  alert: '<path d="M12 3.5L22 20H2z"/><path d="M12 10v4.5M12 17.5v.01"/>',
  other: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 9v6M9 12h6"/>'
};
VF.ICON_TYPE = (t) => {
  const s = String(t).toLowerCase();
  if (/accom|hotel|lodg/.test(s)) return 'bed';
  if (/food|bev|dining|restaur/.test(s)) return 'dining';
  if (/attract/.test(s)) return 'ticket';
  if (/retail|shop/.test(s)) return 'bag';
  if (/serv/.test(s)) return 'briefcase';
  return 'other';
};
VF.ICON_COOP = {'Billboards': 'billboard', 'Guide advertising': 'guide', 'Digital advertising': 'digital', 'Other co-op': 'other',
  'Annual luncheon': 'luncheon', 'Golf outing': 'golf', "Women's event": 'sparkle'};
VF.icon = (name, cls) => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', 'vf-ic' + (cls ? ' ' + cls : ''));
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = VF.ICONS[name] || '';
  return s;
};
VF.playFace = (btn, playing) => {
  const t = document.createElement('span'); t.textContent = playing ? 'Pause' : 'Play';
  btn.replaceChildren(VF.icon(playing ? 'pause' : 'play'), t);
  btn.setAttribute('aria-label', playing ? 'Pause' : 'Play through the years');
};
VF.iconBadge = (name, color) => {
  const b = document.createElement('span');
  b.className = 'vf-ic-badge';
  if (color) b.style.color = color;
  b.appendChild(VF.icon(name));
  return b;
};
VF.iconAt = (sel, name, x, y, size, color) => {
  const g = sel.append('g').attr('class', 'vf-ic-g').attr('aria-hidden', 'true').attr('transform', 'translate(' + x + ',' + y + ') scale(' + (size / 24) + ')').style('stroke', color || 'currentColor');
  g.html(VF.ICONS[name] || '');
  return g;
};
