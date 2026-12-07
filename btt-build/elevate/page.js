/* Elevate Together */
(() => {
const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = matchMedia("(max-width:767px)");
if(rm) document.documentElement.classList.add("calm");
const PLAY = '<path d="M4 2.5v11l9.5-5.5z"/>', PAUSE = '<rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/>',
  REPLAY = '<path d="M8 2.2a5.8 5.8 0 1 1-5.5 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M1.6 2.6l1 3.8 3.7-1.2"/>';
const pill = (b, kind, label) => { b.querySelector("svg").innerHTML = kind === "pause" ? PAUSE : kind === "replay" ? REPLAY : PLAY; b.querySelector("span").textContent = label; };
const seen = (el, fn, th = .4) => { if(!el) return; const io = new IntersectionObserver(es => { if(es.some(e => e.isIntersecting)){ io.disconnect(); fn(); } }, {threshold: th}); io.observe(el); };

/* I. the entrance animation: plays once on load, holds its last frame; Pause while playing, Replay after */
(() => {
  const v = document.querySelector(".ev-ovid video"), b = document.querySelector("[data-ov]"); if(!v) return;
  const m = phone.matches; if(m) v.poster = v.dataset.mp;
  if(rm) return; /* reduced motion: the last frame, as a still */
  v.src = m ? v.dataset.m : v.dataset.d; v.preload = "auto";
  const sync = () => v.ended ? pill(b, "replay", "Replay") : v.paused ? pill(b, "play", "Play") : pill(b, "pause", "Pause");
  ["play", "pause", "ended"].forEach(e => v.addEventListener(e, sync));
  b.addEventListener("click", () => { if(v.ended){ v.currentTime = 0; v.play().catch(() => {}); } else v.paused ? v.play().catch(() => {}) : v.pause(); });
  v.play().catch(sync); sync();
})();

/* the copper vine: grows down the left margin as the page scrolls (replaces the reading bar on this page) */
(() => {
  const box = document.createElement("div"); box.className = "ev-vineb"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<svg><path class="st"/><g></g></svg>'; document.body.appendChild(box);
  const st = box.querySelector(".st"), g = box.querySelector("g");
  let L = 1, leaves = [], H = 0;
  const build = () => {
    const w = box.clientWidth, h = box.clientHeight; if(!h) return; H = h;
    const cx = w * .55, amp = w * .22, wl = 220, pts = [];
    for(let y = 0; y <= h; y += 8) pts.push([cx + Math.sin(y / wl * Math.PI * 2) * amp, y]);
    st.setAttribute("d", "M" + pts.map(p => p[0].toFixed(1) + " " + p[1]).join(" L"));
    L = st.getTotalLength(); st.style.strokeDasharray = L; st.style.strokeDashoffset = L;
    g.innerHTML = ""; leaves = [];
    if(!rm){ const s = w / 34; for(let y = 60, k = 0; y < h - 20; y += 92, k++){
      const x = cx + Math.sin(y / wl * Math.PI * 2) * amp, side = k % 2 ? 1 : -1;
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("class", "lf");
      p.setAttribute("d", `M${x} ${y} q ${side * 7 * s} ${-9 * s} ${side * 15 * s} ${-6 * s} q ${-side * 5 * s} ${8 * s} ${-side * 15 * s} ${6 * s}z`);
      p.style.transformOrigin = `${x}px ${y}px`; g.appendChild(p); leaves.push([y / h, p]); } }
    upd();
  };
  const upd = () => { const max = document.documentElement.scrollHeight - innerHeight, f = max > 0 ? Math.min(1, scrollY / max) : 0;
    st.style.strokeDashoffset = L * (1 - f); leaves.forEach(([at, p]) => p.classList.toggle("on", at <= f)); };
  addEventListener("scroll", upd, {passive: true}); addEventListener("resize", () => { if(box.clientHeight !== H) build(); });
  build();
})();

/* Desktop / Phone toggles (phones default to Phone; a step can lead with Phone everywhere) */
document.querySelectorAll(".ev-dpw").forEach(w => {
  const bs = [...w.querySelectorAll(":scope > .ev-dp button, :scope > .ev-galbar .ev-dp button, :scope > .ev-pbar .ev-dp button")];
  const set = (k, user) => { w.dataset.dp = k; bs.forEach(b => b.setAttribute("aria-pressed", b.dataset.to === k));
    w.querySelectorAll("[data-v] video").forEach(v => { if(!v.closest(`[data-v="${k}"]`)) v.pause(); });
    if(user) w.dispatchEvent(new CustomEvent("dp")); };
  bs.forEach(b => b.addEventListener("click", () => set(b.dataset.to, true)));
  if(phone.matches) set("p"); else if(w.dataset.lead) set(w.dataset.lead);
});

/* swipe strips: arrow buttons scroll one item; disabled at the ends */
document.querySelectorAll(".ev-sw, .ev-gal").forEach(f => {
  const ul = f.querySelector("ul"), arrs = [...f.querySelectorAll(":scope > .ev-arrs .ev-arr")]; if(!ul || !arrs.length) return;
  const step = () => { const li = ul.querySelector("li"); return li ? li.getBoundingClientRect().width + 16 : ul.clientWidth * .8; };
  const sync = () => { arrs[0].disabled = ul.scrollLeft < 4; arrs[1].disabled = ul.scrollLeft > ul.scrollWidth - ul.clientWidth - 4; };
  arrs.forEach(a => a.addEventListener("click", () => ul.scrollBy({left: step() * +a.dataset.dir, behavior: rm ? "auto" : "smooth"})));
  ul.addEventListener("scroll", sync, {passive: true}); addEventListener("resize", sync); sync();
});

/* II. the banner decomposition (portfolio animation): keyframes in % of a 1440 x 900 stage; once at 40% in view, about 5 s */
(() => {
  const F = document.querySelector("[data-dc]"); if(!F || rm) return;
  const S = F.querySelector(".ev-dcs"), lab = F.querySelector("[data-dcl]"), bp = F.querySelector("[data-dcp]"), br = F.querySelector("[data-dcr]");
  const L = {dl: S.querySelector(".dl"), dr: S.querySelector(".dr"), dw: S.querySelector(".dw"), dp: S.querySelector(".dp"), dg: S.querySelector(".dg"), dh: S.querySelector(".dh")};
  const B = {y: 43.33, h: 13.33}, P = {x: 50.83, y: 14.44, w: 36.53, h: 84.44};
  const K = {
    dl: [[0, {x: 0, y: B.y, w: 42.36, h: B.h, o: 1}], [.8, {x: 0, y: B.y, w: 42.36, h: B.h, o: 1}], [1.9, {x: -8, y: 3, w: 42.36, h: B.h, o: .5}], [3.4, {x: -8, y: 3, w: 42.36, h: B.h, o: .5}], [4.2, {x: -8, y: 3, w: 42.36, h: B.h, o: 0}]],
    dr: [[0, {x: 57.64, y: B.y, w: 42.36, h: B.h, o: 1}], [.8, {x: 57.64, y: B.y, w: 42.36, h: B.h, o: 1}], [1.9, {x: 66, y: 84, w: 42.36, h: B.h, o: .5}], [3.4, {x: 66, y: 84, w: 42.36, h: B.h, o: .5}], [4.2, {x: 66, y: 84, w: 42.36, h: B.h, o: 0}]],
    dw: [[0, {x: 42.36, y: B.y, w: 15.28, h: B.h, o: 1}], [.8, {x: 42.36, y: B.y, w: 15.28, h: B.h, o: 1}], [1.9, {x: 42.36, y: 30, w: 15.28, h: B.h, o: 1}], [3.1, {x: 11.25, y: 9.8, w: 37.9, h: 33.1, o: 1}]],
    dp: [[0, {x: 104, y: 22, w: 30, h: 26.4, o: 1, r: 0}], [1.6, {x: 104, y: 22, w: 30, h: 26.4, o: 1, r: 0}], [2.4, {x: 62, y: 30, w: 30, h: 26.4, o: 1, r: 0}], [3.1, {...P, o: 1, r: 50}]],
    dg: [[0, {o: 0}], [3, {o: 0}], [3.4, {o: 1}], [4.5, {o: 1}], [5, {o: 0}]],
    dh: [[0, {o: 0}], [3.9, {o: 0}], [4.6, {o: 1}]]
  };
  const STEPS = [[0, "The original banner"], [.8, "Pulled apart into its parts"], [1.6, "The estate photo, from the invitation"], [3, "Locked to the grid"], [4.3, "The redesigned hero"]]; /* Claude draft */
  const END = 5.1, ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const at = (kf, t) => { let i = 0; while(i < kf.length - 1 && kf[i + 1][0] <= t) i++; const [t0, a] = kf[i], nx = kf[i + 1]; if(!nx) return a;
    const [t1, b] = nx, f = ease(Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))), o = {}; for(const k in a) o[k] = a[k] + (b[k] - a[k]) * f; return o; };
  const draw = t => { for(const k in K){ const s = at(K[k], t), el = L[k];
      if("x" in s){ el.style.left = s.x + "%"; el.style.top = s.y + "%"; el.style.width = s.w + "%"; el.style.height = s.h + "%"; }
      el.style.opacity = s.o;
      if("r" in s) el.style.borderRadius = `${s.r}% ${s.r}% 0 0 / ${s.r * .69}% ${s.r * .69}% 0 0`; }
    let l = STEPS[0][1]; STEPS.forEach(([t0, x]) => { if(t >= t0) l = x; }); if(lab.textContent !== l) lab.textContent = l; };
  let t = 0, last = 0, on = false, raf = 0;
  const sync = () => pill(bp, on ? "pause" : "play", on ? "Pause" : "Play");
  const loop = now => { if(!on) return; t = Math.min(END, t + (now - last) / 1000); last = now; draw(t); if(t >= END){ on = false; sync(); return; } raf = requestAnimationFrame(loop); };
  const play = () => { if(t >= END) t = 0; on = true; last = performance.now(); sync(); raf = requestAnimationFrame(loop); };
  const pause = () => { on = false; cancelAnimationFrame(raf); sync(); };
  bp.addEventListener("click", () => on ? pause() : play());
  br.addEventListener("click", () => { pause(); t = 0; draw(0); play(); });
  new IntersectionObserver(es => { if(!es[0].isIntersecting && on) pause(); }, {threshold: 0}).observe(S);
  draw(0); sync(); seen(S, play, .4);
})();

/* III. one copper arch outline traced over the four frames as the row enters */
(() => {
  const A = document.querySelector("[data-arch]"); if(!A) return;
  const svg = A.querySelector(".ev-archl"), path = svg.querySelector("path"), imgs = [...A.querySelectorAll("li img")];
  let drawn = false;
  const build = () => {
    if(phone.matches) return; const R = A.getBoundingClientRect(), o = 9; let d = "";
    imgs.forEach((im, i) => { const r = im.getBoundingClientRect(), x0 = r.left - R.left - o, x1 = r.right - R.left + o, bot = r.bottom - R.top, rad = (x1 - x0) / 2, top = r.top - R.top - o + rad;
      d += (i ? ` L${x0} ${bot}` : `M${x0} ${bot}`) + ` L${x0} ${top} A${rad} ${rad} 0 0 1 ${x1} ${top} L${x1} ${bot}`; });
    svg.setAttribute("viewBox", `0 0 ${R.width} ${R.height}`); path.setAttribute("d", d);
    const len = path.getTotalLength(); path.style.strokeDasharray = len; if(!drawn && !rm) path.style.strokeDashoffset = len; else path.style.strokeDashoffset = 0;
  };
  build(); addEventListener("resize", build); imgs.forEach(im => im.complete || im.addEventListener("load", build));
  seen(A, () => { build(); drawn = true; if(rm) return; path.style.transition = "stroke-dashoffset 1.2s cubic-bezier(.45,0,.2,1)"; requestAnimationFrame(() => path.style.strokeDashoffset = 0); }, .35);
})();

/* play/pause on single reels (the REEL script plays them in view; a click here holds the user's choice) */
document.querySelectorAll(".bt-vf > .bt-pp").forEach(b => {
  const box = b.parentElement, vids = [...box.querySelectorAll("video")];
  const sync = () => { const p = vids[0].paused; b.querySelector("svg").innerHTML = p ? PLAY : PAUSE; b.setAttribute("aria-label", (p ? "Play" : "Pause") + " the video"); };
  vids.forEach(v => { v.addEventListener("play", sync); v.addEventListener("pause", sync); });
  b.addEventListener("click", () => { const p = vids[0].paused; vids.forEach(v => { v.dataset.user = 1; p ? v.play().catch(() => {}) : v.pause(); }); });
  sync();
});

/* VI. wipes: a real range input; the first one eases once to hint at dragging */
document.querySelectorAll("[data-wipe]").forEach((w, i) => {
  const r = w.querySelector(".bt-wr"), set = v => w.style.setProperty("--p", v + "%");
  r.addEventListener("input", () => { w.classList.remove("ease"); set(r.value); });
  if(!rm && i === 0) seen(w, () => { w.classList.add("ease"); requestAnimationFrame(() => { set(20); r.value = 20; }); setTimeout(() => w.classList.remove("ease"), 1300); }, .5);
});

/* VI. registration steps as tabs (arrow keys move between them) */
(() => {
  const R = document.querySelector("[data-reg]"); if(!R) return;
  const T = [...R.querySelectorAll("[role=tab]")], P = T.map(t => document.getElementById(t.getAttribute("aria-controls")));
  const show = (i, focus) => { T.forEach((t, j) => { t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1; P[j].hidden = i !== j; }); if(focus) T[i].focus(); };
  T.forEach((t, i) => { t.addEventListener("click", () => show(i)); t.addEventListener("keydown", e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if(e.key === "Home"){ e.preventDefault(); show(0, 1); } else if(e.key === "End"){ e.preventDefault(); show(T.length - 1, 1); } else if(d){ e.preventDefault(); show((i + d + T.length) % T.length, 1); } }); });
})();

/* VII. the gallery: one Desktop/Phone switch; a tile opens the full page in a viewer, with Play the scroll */
(() => {
  const G = document.querySelector("[data-gal]"), D = document.querySelector(".ev-dlg"); if(!G || !D) return;
  const PG = [["home", "Home", [1500, 1500, 1500, 752], [1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1410]], ["keynote", "About the Keynote", [1500, 785], [1500, 1500, 1500, 1035]], ["panelists", "Meet Our Panelists", [1500, 1500, 1500, 172], [1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 218]], ["agenda", "Agenda", [1500, 1024], [1500, 1500, 1500, 1023]], ["sponsorship", "Sponsorship", [1500, 382], [1500, 1500, 1500, 315]], ["membership", "Membership", [1500, 1036], [1500, 1500, 1500, 1023]]];
  const tiles = [...G.querySelectorAll(".ev-tile")], body = D.querySelector(".ev-dlgb"), ttl = D.querySelector("#ev-dlgt"), cnt = D.querySelector(".ev-dlgn"), play = D.querySelector("[data-dplay]");
  let k = 0, from = null;
  const ph = () => G.dataset.dp === "p";
  const render = () => {
    const [slug, name, hd, hp] = PG[k], p = ph(), w = p ? 390 : 1440, hs = p ? hp : hd;
    ttl.textContent = name; cnt.textContent = `${k + 1} of ${PG.length}`; D.classList.toggle("ph", p);
    body.innerHTML = hs.map((h, i) => `<img src="images/elevate/g-${slug}-${w}-${i}.webp" width="${p ? 600 : 1200}" height="${h}" decoding="async" alt="${i ? "" : `The redesigned ${name} page${p ? " on a phone" : ""}, full length`}">`).join("");
    body.scrollTop = 0; pill(play, "play", "Play the scroll"); play.dataset.on = "";
    tiles.forEach((t, i) => t.classList.toggle("cur", i === k));
  };
  const open = i => { k = i; from = document.activeElement; render(); D.showModal(); document.documentElement.classList.add("dlg-open"); D.querySelector("[data-dclose]").focus(); };
  D.addEventListener("close", () => { document.documentElement.classList.remove("dlg-open"); body.innerHTML = ""; if(from) from.focus(); });
  D.addEventListener("click", e => { if(e.target === D) D.close(); });
  tiles.forEach((t, i) => t.addEventListener("click", () => open(i)));
  D.querySelector("[data-dclose]").addEventListener("click", () => D.close());
  D.querySelector("[data-dprev]").addEventListener("click", () => { k = (k + PG.length - 1) % PG.length; render(); });
  D.querySelector("[data-dnext]").addEventListener("click", () => { k = (k + 1) % PG.length; render(); });
  /* the scroll recording plays only when chosen, never on its own (and never with reduced motion unless chosen) */
  play.addEventListener("click", () => {
    const v = body.querySelector("video");
    if(v){ if(v.paused){ v.play().catch(() => {}); pill(play, "pause", "Pause the scroll"); } else { v.pause(); pill(play, "play", "Play the scroll"); } return; }
    const [slug, name] = PG[k], p = ph();
    body.innerHTML = `<video muted playsinline preload="auto" ${p ? "" : `poster="images/elevate/scroll-${slug}-1440.webp" `}width="${p ? 780 : 1280}" height="${p ? 1688 : 800}" aria-label="The ${name} page scrolling from top to bottom"><source src="images/elevate/scroll-${slug}-${p ? 390 : 1440}.mp4" type="video/mp4"></video>`;
    const nv = body.querySelector("video"); nv.addEventListener("ended", () => pill(play, "replay", "Replay the scroll")); nv.play().catch(() => {}); pill(play, "pause", "Pause the scroll");
  });
  G.addEventListener("dp", () => { if(D.open) render(); });
})();
})();
