/* Beyond the Template (parent) */
(() => {
const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = matchMedia("(max-width:767px)");
if(rm) document.documentElement.classList.add("calm");
const PLAY = '<path d="M4 2.5v11l9.5-5.5z"/>', PAUSE = '<rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/>';
const icon = (b, paused, what) => { b.querySelector("svg").innerHTML = paused ? PLAY : PAUSE; b.setAttribute("aria-label", (paused ? "Play " : "Pause ") + (what || "the video")); };
const seen = (el, fn, th = .4) => { if(!el) return; const io = new IntersectionObserver(es => { if(es.some(e => e.isIntersecting)){ io.disconnect(); fn(); } }, {threshold: th}); io.observe(el); };
const fmt = n => n.toLocaleString("en-US");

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

/* 02 the click-through: a portfolio animation that loops while in view (Aja, Dec 7), with Pause */
(() => {
  const W = document.querySelector("[data-click]"); if(!W) return;
  const st = W.querySelector(".bt-cstage"), em = W.querySelector(".bt-cemail"), img = em.querySelector("img"), lab = W.querySelector("[data-cl]"), pp = W.querySelector("[data-cpp]");
  const BTN = 1173 / 1270; /* the Get Tickets button, as a share of the email's height */
  const place = () => { const Hs = st.clientHeight, Hi = em.clientWidth * 1270 / 800; const ey = Math.max(-(Hi - Hs), Math.min(0, -(Hi * BTN - .78 * Hs))); W.style.setProperty("--ey", ey + "px"); W.style.setProperty("--bx", "calc(50% - 6px)"); W.style.setProperty("--by", ((Hi * BTN + ey) / Hs * 100) + "%"); };
  let T = [], on = false, vis = false, held = false;
  const at = (ms, fn) => T.push(setTimeout(fn, ms));
  const reset = () => { T.forEach(clearTimeout); T = []; W.dataset.s = "0"; W.classList.remove("n1", "n2"); lab.textContent = "Original brand materials"; };
  const run = () => { reset(); place(); at(400, () => W.classList.add("n1")); at(900, () => W.dataset.s = "1"); at(2900, () => W.dataset.s = "2"); at(4100, () => W.dataset.s = "3"); at(4350, () => { W.dataset.s = "2"; }); at(4500, () => { W.dataset.s = "4"; lab.textContent = "Original site"; }); at(5700, () => W.classList.add("n2"));
    at(10200, () => W.classList.remove("n1", "n2")); at(10800, run); };
  const sync = () => icon(pp, !on, "the animation");
  const start = () => { on = true; run(); sync(); };
  const stop = () => { on = false; T.forEach(clearTimeout); T = []; sync(); };
  addEventListener("resize", place);
  /* the stage's top edge lines up with the top of "When the brand stops" when copy and stage sit side by side (Aja, Dec 7) */
  const h2 = document.getElementById("s02"), copy = document.querySelector(".bt-ct-copy");
  const cv = document.createElement("canvas").getContext("2d");
  const align = () => { W.style.marginTop = "0px"; if(!h2 || !copy) return; const c = copy.getBoundingClientRect(), w = W.getBoundingClientRect(); if(w.left < c.right) return;
    const f = h2.querySelector(".fw") || h2, cs = getComputedStyle(f); cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const m = cv.measureText("W");
    const cap = f.getBoundingClientRect().top + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent; /* the cap line of the first word */
    W.style.marginTop = Math.max(0, cap - st.getBoundingClientRect().top) + "px"; };
  addEventListener("resize", align); document.fonts.ready.then(() => setTimeout(align, 60)); new ResizeObserver(() => requestAnimationFrame(align)).observe(h2); align();
  if(rm){ W.classList.add("n1", "n2"); lab.textContent = "Original brand materials / Original site"; pp.remove(); return; }
  reset(); sync();
  pp.addEventListener("click", () => { held = on; on ? stop() : start(); });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if(vis && !on && !held) start(); else if(!vis && on){ stop(); reset(); } }, {threshold: .4}).observe(W);
})();

/* wipes: a real range input. While in view they drift between before and after on their own; hovering, focusing or dragging
   hands them to the visitor, and the drift picks up again from where they left it a moment after they let go (Aja, Dec 7) */
document.querySelectorAll("[data-wipe]").forEach(w => {
  const r = w.querySelector(".bt-wr"); let v = +r.value;
  const set = x => { v = x; w.style.setProperty("--p", x.toFixed(2) + "%"); r.value = Math.round(x); };
  r.addEventListener("input", () => { set(+r.value); hold(); later(2600); });
  if(rm) return;
  /* one 10 s cycle: centre, show most of the original, show most of the redesign, back to centre */
  const K = [[0, 50], [1.6, 22], [3.6, 22], [5.6, 78], [7.8, 78], [9.4, 50], [10, 50]], ss = x => x * x * (3 - 2 * x);
  const track = t => { t %= 10; for(let i = 1; i < K.length; i++) if(t <= K[i][0]){ const [t0, a] = K[i - 1], [t1, b] = K[i]; return a + (b - a) * ss((t - t0) / (t1 - t0)); } return 50; };
  let vis = false, held = false, raf = 0, acc = 0, prev = 0, from = 50, blend = 1, tm = 0;
  const frame = now => { raf = 0; if(!vis || held) return; const dt = prev ? Math.min(.1, (now - prev) / 1000) : 0; prev = now; acc += dt; blend = Math.min(1, blend + dt / 1.2);
    set(from + (track(acc) - from) * ss(blend)); raf = requestAnimationFrame(frame); };
  const go = () => { if(!raf && vis && !held){ prev = 0; raf = requestAnimationFrame(frame); } };
  const hold = () => { held = true; clearTimeout(tm); };
  const later = ms => { clearTimeout(tm); tm = setTimeout(() => { held = false; from = v; blend = 0; go(); }, ms); };
  w.addEventListener("pointerenter", e => { if(e.pointerType === "mouse") hold(); });
  w.addEventListener("pointerleave", e => { if(e.pointerType === "mouse") later(1200); });
  w.addEventListener("pointerdown", hold);
  r.addEventListener("focus", () => { if(r.matches(":focus-visible")) hold(); });
  r.addEventListener("blur", () => later(1200));
  new IntersectionObserver(es => { vis = es[0].isIntersecting; vis ? go() : 0; }, {threshold: .35}).observe(w);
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
  let halt = () => { on = false; vids.forEach(v => v.pause()); sync(); };
  /* the original ends first and holds on its last frame; once the redesign has finished too, both start again together (Aja, Dec 7) */
  let again = 0, vis = false, held = false;
  vids.forEach((v, i) => v.addEventListener("ended", () => { V[i].classList.add("ended"); if(on && shown().every(x => x.ended)){ clearTimeout(again); again = setTimeout(() => { if(on && vis) start(true); }, 1800); } }));
  const halt0 = halt; halt = () => { clearTimeout(again); halt0(); };
  pp.addEventListener("click", () => { held = on; on ? halt() : start(shown().every(v => v.ended)); });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if(!vis && on){ halt(); held = false; } else if(vis && !on && !held && loaded) start(shown().every(v => v.ended)); }, {threshold: .3}).observe(K.querySelector(".bt-ks-pair"));
  K.querySelector("[data-ks-re]").addEventListener("click", () => start(true));
  tog.forEach(b => b.addEventListener("click", () => { tog.forEach(x => x.setAttribute("aria-pressed", x === b)); V.forEach(x => x.classList.toggle("on", x.dataset.k === b.dataset.k)); vids.forEach(v => v.pause()); start(true); }));
  seen(K.querySelector(".bt-ks-pair"), () => start(true), .5);
  sync();
})();

/* the venue arches: start drawing when the photo comes into view, pause off screen */
document.querySelectorAll("[data-arch]").forEach(f => new IntersectionObserver(es => { const v = es[0].isIntersecting; if(v) f.classList.add("in"); f.classList.toggle("off", !v); }, {threshold: .4}).observe(f));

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
  const tick = () => { if(!ready || linked) return; const r = p1.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (innerHeight * .95 - r.top) / (innerHeight * .35))); show1(Math.round(t1.length * p)); if(p >= 1) finish(); };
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

/* 06 the playbook entries draw in one by one */
(() => { const P = document.querySelector("[data-pb]"); if(!P) return; [...P.children].forEach((li, i) => li.style.transitionDelay = (i * 110) + "ms"); seen(P, () => P.classList.add("in"), .25); })();
})();
