import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import insrv
from lib import *
RADAR_JS = r"""
(() => {
  const el = document.querySelector('#mix-stream'), st = el.querySelector('.vf-ms-stage');
  const d = dash.data('mixall').data, years = Object.keys(d[0]).filter(k=>/^\d{4}$/.test(k)).sort();
  const nice = t => VF.TYPE_NICE[t] || t;
  const types = ['Services','Attractions','Food & Bev','Accom.','Retail'];
  const W = st.clientWidth, H = st.clientHeight;
  st.style.position = 'relative';
  const sv = st.querySelector('svg'); sv.style.transition = 'opacity .7s ease'; sv.style.opacity = 0;
  const box = document.createElement('div'); box.id='radarbox';
  Object.assign(box.style,{position:'absolute',inset:0,transition:'opacity .7s ease',pointerEvents:'none'});
  st.appendChild(box);
  const R = H/2 - 26, cx = W/2, cy = H/2 + 2, max = 33;
  const svg = d3.select(box).append('svg').attr('width', W).attr('height', H);
  const ang = i => -Math.PI/2 + i * 2*Math.PI/types.length;
  const pt = (i, v) => [cx + Math.cos(ang(i)) * R * v / max, cy + Math.sin(ang(i)) * R * v / max];
  [10,20,30].forEach(v => {
    svg.append('polygon').attr('points', types.map((t,i)=>pt(i,v).join(',')).join(' ')).attr('class','vf-grid').style('fill','none');
    svg.append('text').attr('class','vf-tick').attr('x', cx+4).attr('y', cy - R*v/max - 3).text(v+'%');
  });
  const axes = svg.append('g').selectAll('line').data(types).join('line').attr('class','vf-grid')
    .attr('x1',cx).attr('y1',cy).attr('x2',(t,i)=>pt(i,max)[0]).attr('y2',(t,i)=>pt(i,max)[1]);
  const labs = svg.append('g').selectAll('text').data(types).join('text').attr('class','vf-tick')
    .attr('x',(t,i)=>pt(i,max+5)[0]).attr('y',(t,i)=>pt(i,max+5)[1]).attr('dy','0.35em')
    .attr('text-anchor',(t,i)=>{const x=Math.cos(ang(i));return Math.abs(x)<.2?'middle':x>0?'start':'end'}).style('font-size','12px').text(nice);
  const col = d3.scaleLinear().domain([0, years.length-1]).range(['#2B7FAE','#7ADDE9']);
  const polys = svg.append('g').selectAll('polygon').data(years).join('polygon')
    .attr('points', y => types.map((t,i)=>pt(i,0).join(',')).join(' '))
    .style('fill', (y,k) => col(k)).style('fill-opacity', .06).style('stroke', (y,k)=>col(k)).style('stroke-width', 1.6).style('stroke-opacity', .85);
  polys.transition().delay((y,k)=>k*90).duration(700).ease(d3.easeCubicOut)
    .attr('points', y => types.map((t,i)=>pt(i, d.find(r=>r.type===t)[y]).join(',')).join(' '));
  const lg = svg.append('g');
  lg.append('text').attr('class','vf-tick').attr('x', W-8).attr('y', 18).attr('text-anchor','end').text(years[0]+' to '+years[years.length-1]+', one shape per year');
  window.__radarPick = (t) => {
    const k = types.indexOf(t);
    axes.style('stroke', (x,i)=> i===k ? VF.C[1] : null).style('stroke-width',(x,i)=>i===k?2:null);
    labs.style('fill', (x,i)=> i===k ? VF.C[1] : null).style('font-weight',(x,i)=>i===k?700:null);
  };
  // chips drive the radar while it is showing
  el.addEventListener('click', e => {
    const b = e.target.closest('.vf-ms-chips button'); if (!b || !window.__radarOn) return;
    e.stopPropagation(); e.preventDefault(); const on = b.getAttribute('aria-pressed')!=='true';
    el.querySelectorAll('.vf-ms-chips button').forEach(x=>{x.setAttribute('aria-pressed','false'); const ic=x.querySelector('svg'); if(ic) ic.style.color='';});
    b.setAttribute('aria-pressed', String(on));
    const t = types.find(t=>nice(t)===b.textContent.trim()); window.__radarPick(on ? t : null);
  }, true);
  window.__radarOn = true;
  window.__toStream = () => { window.__radarOn = false; el.querySelectorAll('.vf-ms-chips button').forEach(x=>x.setAttribute('aria-pressed','false')); box.style.opacity = 0; sv.style.opacity = 1; document.activeElement && document.activeElement.blur(); };
})();
"""
c = Cap(dpr=1); c.load(wait=3500); cursor(c); c.pg.mouse.move(1430, 890)
c.pg.add_style_tag(content='.vf-side{visibility:hidden!important}')
c.go('members', 1500)
c.pg.evaluate("document.querySelector('#mix-stream').scrollIntoView({block:'center'})"); c.wait(700)
cl = c.clip_around('.vf-mem-stream', pad=8); w = int(cl['width'])//2*2; h = int(round(w/1.6))//2*2
bx=c.box('.vf-mem-stream'); crop = f"{w}:{h}:{int(cl['x'])}:{int(bx[1]-14)}"
c.rec_start(); c.wait(200)
c.pg.evaluate(RADAR_JS); c.wait(2300)
btn = lambda name: c.pg.locator('#mix-stream button', has_text=name).first.bounding_box()
for n in ('Services', 'Retail'):
    b = btn(n); glide(c, b['x']+25, b['y']+12, 400); c.pg.mouse.down(); c.pg.mouse.up(); c.wait(1300)
c.wait(300); c.pg.evaluate("__toStream()"); c.wait(1600)
for n in ('Services', 'Accommodations'):
    b = btn(n); glide(c, b['x']+25, b['y']+12, 400); c.pg.mouse.down(); c.pg.mouse.up(); c.wait(1300)
print(c.rec_stop('xp-radar', crop=crop, poster_at=2.6)); c.close()
