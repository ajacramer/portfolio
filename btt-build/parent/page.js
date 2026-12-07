/* Beyond the Template (parent) */
(() => {
const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = matchMedia("(max-width:767px)");
if(rm) document.documentElement.classList.add("calm");
const PLAY = '<path d="M4 2.5v11l9.5-5.5z"/>', PAUSE = '<rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/>';
const icon = (b, paused, what) => { b.querySelector("svg").innerHTML = paused ? PLAY : PAUSE; b.setAttribute("aria-label", (paused ? "Play " : "Pause ") + (what || "the video")); };
const seen = (el, fn, th = .4) => { if(!el) return; const io = new IntersectionObserver(es => { if(es.some(e => e.isIntersecting)){ io.disconnect(); fn(); } }, {threshold: th}); io.observe(el); };
const fmt = n => n.toLocaleString("en-US");

/* zones: the section at the middle of the screen sets the page's colors */
document.documentElement.classList.add("zjs");
const secs = [...document.querySelectorAll("main > section")];
let zr = 0;
const zone = () => { zr = 0; const mid = innerHeight / 2; let z = "base"; for(const s of secs){ const r = s.getBoundingClientRect(); if(r.top <= mid && r.bottom > mid){ z = s.dataset.zone || "base"; break; } } if(z === "base") delete document.body.dataset.zone; else document.body.dataset.zone = z; };
addEventListener("scroll", () => { if(!zr) zr = requestAnimationFrame(zone); }, {passive: true}); addEventListener("resize", zone); zone();

/* 01 hero: desktop plays two reels together; phones crossfade one frame every 5 s; chips pick one and stop it */
(() => {
  const H = document.querySelector(".bt-intro"); if(!H) return;
  const F = [...H.querySelectorAll(".bt-frame")], C = [...H.querySelectorAll(".bt-chips button")], pp = H.querySelector(".bt-hpp");
  const pair = [...H.querySelectorAll("video[data-pair]")], all = [...H.querySelectorAll(".bt-v")];
  let on = false, user = false;
  const sync = () => icon(pp, !on, "the videos");
  const play = () => { if(phone.matches) return; on = true; pair.forEach(v => { v.preload = "auto"; }); Promise.all(pair.map(v => v.readyState >= 3 ? 1 : new Promise(r => v.addEventListener("canplay", r, {once: true})))).then(() => { if(!on) return; pair.forEach(v => { try{ v.currentTime = 0; }catch(e){} v.play().catch(() => {}); }); }); sync(); };
  const stop = () => { on = false; all.forEach(v => v.pause()); sync(); };
  if(pair[1]) pair[0].addEventListener("timeupdate", () => { if(!pair[1].paused && Math.abs(pair[0].currentTime - pair[1].currentTime) > .35) pair[1].currentTime = pair[0].currentTime; });
  /* with 3 or more entries, the rest show posters until hovered or focused */
  all.filter(v => !v.hasAttribute("data-pair")).forEach(v => { const f = v.closest(".bt-frame"); const go = () => { if(!rm && !phone.matches){ v.preload = "auto"; v.play().catch(() => {}); } }; f.addEventListener("mouseenter", go); f.addEventListener("focusin", go); f.addEventListener("mouseleave", () => v.pause()); f.addEventListener("focusout", () => v.pause()); });
  pp.addEventListener("click", () => { user = true; on ? stop() : play(); });
  new IntersectionObserver(es => { const vis = es[0].isIntersecting; if(rm || user) return; vis ? play() : stop(); }, {threshold: .3}).observe(H.querySelector(".bt-hero"));
  sync();
  let k = 0, picked = false;
  const show = i => { k = i; F.forEach((f, j) => f.classList.toggle("on", j === i)); C.forEach((c, j) => { c.setAttribute("aria-selected", j === i); c.tabIndex = j === i ? 0 : -1; }); };
  C.forEach((c, i) => { c.addEventListener("click", () => { picked = true; show(i); }); c.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if(!d) return; e.preventDefault(); const j = (i + d + C.length) % C.length; picked = true; show(j); C[j].focus(); }); });
  show(0);
  if(!rm) setInterval(() => { if(picked || !phone.matches || document.hidden) return; show((k + 1) % F.length); }, 5000);
})();

/* 02 the click-through: a portfolio animation, once at 40% in view, with Replay */
(() => {
  const W = document.querySelector("[data-click]"); if(!W) return;
  const st = W.querySelector(".bt-cstage"), em = W.querySelector(".bt-cemail"), img = em.querySelector("img"), lab = W.querySelector("[data-cl]");
  const BTN = 1173 / 1270; /* the Get Tickets button, as a share of the email's height */
  const place = () => { const Hs = st.clientHeight, Hi = em.clientWidth * 1270 / 800; const ey = Math.max(-(Hi - Hs), Math.min(0, -(Hi * BTN - .78 * Hs))); W.style.setProperty("--ey", ey + "px"); W.style.setProperty("--bx", "calc(50% - 6px)"); W.style.setProperty("--by", ((Hi * BTN + ey) / Hs * 100) + "%"); };
  let T = [];
  const at = (ms, fn) => T.push(setTimeout(fn, ms));
  const reset = () => { T.forEach(clearTimeout); T = []; W.dataset.s = "0"; W.classList.remove("n1", "n2"); lab.textContent = "Original brand materials"; };
  const run = () => { reset(); place(); at(400, () => W.classList.add("n1")); at(900, () => W.dataset.s = "1"); at(2900, () => W.dataset.s = "2"); at(4100, () => W.dataset.s = "3"); at(4350, () => { W.dataset.s = "2"; }); at(4500, () => { W.dataset.s = "4"; lab.textContent = "Original site"; }); at(5700, () => W.classList.add("n2")); };
  addEventListener("resize", place);
  if(rm){ W.classList.add("n1", "n2"); lab.textContent = "Original brand materials / Original site"; return; }
  reset(); seen(W, run, .4);
  W.querySelector(".bt-replay").addEventListener("click", run);
})();

/* fold wipes: a real range input; the first one eases once (to show 80% of the redesign) to hint at dragging */
document.querySelectorAll("[data-wipe]").forEach((w, i) => {
  const r = w.querySelector(".bt-wr"), set = v => { w.style.setProperty("--p", v + "%"); };
  r.addEventListener("input", () => { w.classList.remove("ease"); set(r.value); });
  if(!rm && i === 0) seen(w, () => { w.classList.add("ease"); requestAnimationFrame(() => { set(20); r.value = 20; }); setTimeout(() => w.classList.remove("ease"), 1300); }, .5);
});

/* 03 keep scrolling: both home pages under one control; the original ends and holds */
(() => {
  const K = document.querySelector("[data-ks]"); if(!K || rm) return;
  const V = [...K.querySelectorAll(".bt-ks-v")], vids = V.map(x => x.querySelector("video")), pp = K.querySelector("[data-ks-pp]"), tog = [...K.querySelectorAll(".bt-ks-tog button")];
  let loaded = false, on = false;
  const load = () => { if(loaded) return; loaded = true; const m = phone.matches; vids.forEach(v => { if(m) v.poster = v.dataset.mp; v.src = m ? v.dataset.m : v.dataset.d; v.preload = "auto"; }); };
  const shown = () => phone.matches ? vids.filter((v, i) => V[i].classList.contains("on")) : vids;
  const sync = () => icon(pp, !on, phone.matches ? "the home page" : "both home pages");
  const start = (fromTop) => { load(); on = true; shown().forEach(v => { if(fromTop || v.ended){ try{ v.currentTime = 0; }catch(e){} v.parentElement.classList.remove("ended"); } v.play().catch(() => {}); }); sync(); };
  const halt = () => { on = false; vids.forEach(v => v.pause()); sync(); };
  vids.forEach((v, i) => v.addEventListener("ended", () => { V[i].classList.add("ended"); if(shown().every(x => x.ended)){ on = false; sync(); } }));
  pp.addEventListener("click", () => on ? halt() : start(shown().every(v => v.ended)));
  K.querySelector("[data-ks-re]").addEventListener("click", () => start(true));
  tog.forEach(b => b.addEventListener("click", () => { tog.forEach(x => x.setAttribute("aria-pressed", x === b)); V.forEach(x => x.classList.toggle("on", x.dataset.k === b.dataset.k)); vids.forEach(v => v.pause()); start(true); }));
  seen(K.querySelector(".bt-ks-pair"), () => start(true), .5);
  sync();
})();

/* play/pause on single reels (the REEL script plays them in view; a click here holds the user's choice) */
document.querySelectorAll(".bt-vf .bt-pp,.bt-rframe .bt-pp").forEach(b => {
  const box = b.parentElement, cur = () => [...box.querySelectorAll("video")].find(v => v.offsetParent) || box.querySelector("video");
  const sync = () => icon(b, cur().paused);
  box.querySelectorAll("video").forEach(v => { v.addEventListener("play", sync); v.addEventListener("pause", sync); });
  b.addEventListener("click", () => { const v = cur(); v.dataset.user = 1; v.paused ? v.play().catch(() => {}) : v.pause(); });
  sync();
});

/* 04 the box that fills up */
(() => {
  const B = document.querySelector("[data-boxes]"); if(!B) return;
  const [p1, p2] = [...B.querySelectorAll(".bt-code")], c1 = B.querySelector("[data-c1]"), c2 = B.querySelector("[data-c2]"), path = B.querySelector(".bt-link path"), b2 = B.querySelector(".bt-box2");
  let t1 = "", t2 = "", n1 = null, mk = null, n3 = null, n2 = null, imp = [0, 0], ready = false, linked = false, fs = 4;
  const size = () => { const r = p1.getBoundingClientRect(); fs = Math.sqrt(r.width * r.height / (.6 * 1.2 * 32000)); B.style.setProperty("--fs", fs.toFixed(3) + "px"); const w2 = p2.getBoundingClientRect().width, per = Math.max(1, Math.floor(w2 / (.6 * fs))); B.style.setProperty("--h2", Math.ceil(10092 / per) * 1.2 * fs + 22 + "px"); };
  const show1 = n => { n1.textContent = t1.slice(0, Math.min(n, imp[0])); mk.textContent = n > imp[0] ? t1.slice(imp[0], Math.min(n, imp[1])) : ""; n3.textContent = n > imp[1] ? t1.slice(imp[1], n) : ""; c1.textContent = fmt(n); };
  const show2 = n => { n2.textContent = t2.slice(0, n); c2.textContent = fmt(n); };
  const draw = () => {
    const R = B.getBoundingClientRect(), m = mk.getBoundingClientRect(), t = b2.getBoundingClientRect(), b1 = B.querySelector(".bt-box1 .bt-box-in").getBoundingClientRect();
    B.querySelector(".bt-link").setAttribute("viewBox", `0 0 ${R.width} ${R.height}`);
    let d;
    if(phone.matches){ const x = b1.left - R.left + 24, y0 = m.bottom - R.top + 2, y1 = t.top - R.top - 6; d = `M${x} ${y0} L${x} ${y1}`; }
    else { const sx = m.right - R.left + 4, sy = m.top - R.top + m.height / 2, ex = t.left - R.left - 8, ey = t.top - R.top + 12; d = `M${sx} ${sy} C ${sx + 140} ${sy - 40}, ${ex - 90} ${ey}, ${ex} ${ey}`; }
    path.setAttribute("d", d);
  };
  const finish = () => { if(linked) return; linked = true; show1(t1.length); B.classList.add("full"); mk.classList.add("on"); draw(); requestAnimationFrame(() => B.classList.add("link"));
    if(rm){ show2(t2.length); return; } const t0 = performance.now() + 900; const f = now => { const p = Math.max(0, Math.min(1, (now - t0) / 1600)); show2(Math.round(t2.length * (1 - Math.pow(1 - p, 2)))); if(p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const tick = () => { if(!ready || linked) return; const r = p1.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (innerHeight * .95 - r.top) / (innerHeight * .75))); show1(Math.round(t1.length * p)); if(p >= 1) finish(); };
  const init = () => Promise.all([p1.dataset.src, p2.dataset.src].map(u => fetch(u).then(r => r.text()))).then(([a, b]) => {
    t1 = a; t2 = b; const i = t1.indexOf("@import url('https://aja-design.com"); imp = [i, t1.indexOf(";", i) + 1];
    n1 = document.createTextNode(""); mk = document.createElement("mark"); n3 = document.createTextNode(""); p1.append(n1, mk, n3); n2 = document.createTextNode(""); p2.append(n2);
    size(); ready = true;
    if(rm){ show1(t1.length); finish(); return; }
    tick(); addEventListener("scroll", tick, {passive: true});
  }).catch(() => { c1.textContent = "31,660"; c2.textContent = "10,092"; B.classList.add("full"); });
  addEventListener("resize", () => { if(!ready) return; size(); if(linked) draw(); });
  const io = new IntersectionObserver(es => { if(es.some(e => e.isIntersecting)){ io.disconnect(); init(); } }, {rootMargin: "400px 0px"}); io.observe(B);
})();

/* 04 hosted enhancements on/off */
(() => {
  const F = document.querySelector("[data-host]"); if(!F) return;
  const sw = F.querySelector("[role=switch]"), cap = F.querySelector("[data-hcap]");
  sw.addEventListener("click", () => { const on = sw.getAttribute("aria-checked") !== "true"; sw.setAttribute("aria-checked", on); F.classList.toggle("off", !on); cap.textContent = on ? "Redesign, test copy" : "Hosted files off (test)"; });
})();

/* 06 the playbook entries draw in one by one */
(() => { const P = document.querySelector("[data-pb]"); if(!P) return; [...P.children].forEach((li, i) => li.style.transitionDelay = (i * 110) + "ms"); seen(P, () => P.classList.add("in"), .25); })();
})();
