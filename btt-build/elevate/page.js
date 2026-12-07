/* Elevate Together */
(() => {
const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = matchMedia("(max-width:767px)");
if(rm) document.documentElement.classList.add("calm");
const PLAY = '<path d="M4 2.5v11l9.5-5.5z"/>', PAUSE = '<rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/>',
  REPLAY = '<path d="M8 2.2a5.8 5.8 0 1 1-5.5 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M1.6 2.6l1 3.8 3.7-1.2"/>';
const pill = (b, kind, label) => { b.querySelector("svg").innerHTML = kind === "pause" ? PAUSE : kind === "replay" ? REPLAY : PLAY; b.querySelector("span").textContent = label; };
const seen = (el, fn, th = .4) => { if(!el) return; const io = new IntersectionObserver(es => { if(es.some(e => e.isIntersecting)){ io.disconnect(); fn(); } }, {threshold: th}); io.observe(el); };

/* I. the entrance animation: plays on load, then replays after a 3 s pause while on screen (Aja, Dec 7); Pause stops it */
(() => {
  const v = document.querySelector(".ev-ovid video"), b = document.querySelector("[data-ov]"); if(!v) return;
  const m = phone.matches; if(m) v.poster = v.dataset.mp;
  if(rm) return; /* reduced motion: the last frame, as a still */
  v.src = m ? v.dataset.m : v.dataset.d; v.preload = "auto";
  let held = false, vis = true, tm = 0;
  const sync = () => held ? pill(b, "play", "Play") : pill(b, "pause", "Pause");
  const again = () => { clearTimeout(tm); tm = setTimeout(() => { if(!held && vis){ v.currentTime = 0; v.play().catch(() => {}); } }, 3000); };
  v.addEventListener("ended", again);
  b.addEventListener("click", () => { held = !held; clearTimeout(tm); if(held) v.pause(); else { if(v.ended) v.currentTime = 0; v.play().catch(() => {}); } sync(); });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if(vis && !held && (v.ended || v.paused)) again(); }, {threshold: .3}).observe(v);
  v.play().catch(() => {}); sync();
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
  let rt = 0, vis = false;
  const loop = now => { if(!on) return; t = Math.min(END, t + (now - last) / 1000); last = now; draw(t); if(t >= END){ rt = setTimeout(() => { if(on && vis){ t = 0; draw(0); last = performance.now(); raf = requestAnimationFrame(loop); } }, 3000); return; } raf = requestAnimationFrame(loop); }; /* loops with a 3 s hold on the hero (Aja, Dec 7) */
  const play = () => { if(t >= END) t = 0; on = true; last = performance.now(); sync(); raf = requestAnimationFrame(loop); };
  const pause = () => { on = false; clearTimeout(rt); cancelAnimationFrame(raf); sync(); };
  bp.addEventListener("click", () => on ? pause() : play());
  br.addEventListener("click", () => { pause(); t = 0; draw(0); play(); });
  let held = false; bp.addEventListener("click", () => { held = !on; });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if(!vis && on) pause(); else if(vis && !on && !held && t > 0){ t = 0; draw(0); play(); } }, {threshold: 0}).observe(S);
  draw(0); sync(); seen(S, play, .4);
})();

/* III. the estate's own arches traced over the photo, one at a time, on a loop while in view (Aja, Dec 7) */
(() => { const A = document.querySelector("[data-asrc]"); if(!A || rm) return;
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if(v) A.classList.add("in"); A.classList.toggle("off", !v); }, {threshold: .4}).observe(A); })();

/* III. one arch outline traced over the four frames as the row enters */
(() => {
  const A = document.querySelector("[data-arch]"); if(!A) return;
  const svg = A.querySelector(".ev-archl"), imgs = [...A.querySelectorAll("li img")];
  svg.innerHTML = imgs.map((_, i) => `<path style="--i:${i}"/>`).join(""); const paths = [...svg.querySelectorAll("path")]; /* one outline per frame (Aja, Dec 7) */
  let drawn = false;
  const build = () => {
    if(phone.matches) return; const R = A.getBoundingClientRect(), o = 9; let d = "";
    svg.setAttribute("viewBox", `0 0 ${R.width} ${R.height}`);
    imgs.forEach((im, i) => { const r = im.getBoundingClientRect(), x0 = r.left - R.left - o, x1 = r.right - R.left + o, bot = r.bottom - R.top, rad = (x1 - x0) / 2, top = r.top - R.top - o + rad;
      const pth = paths[i]; pth.setAttribute("d", `M${x0} ${bot} L${x0} ${top} A${rad} ${rad} 0 0 1 ${x1} ${top} L${x1} ${bot}`);
      const len = pth.getTotalLength(); pth.style.strokeDasharray = len; pth.style.strokeDashoffset = drawn || rm ? 0 : len; });
  };
  build(); addEventListener("resize", build); imgs.forEach(im => im.complete || im.addEventListener("load", build));
  seen(A, () => { build(); drawn = true; if(rm) return; requestAnimationFrame(() => paths.forEach(p => p.style.strokeDashoffset = 0)); }, .35);
})();

/* III. the honors notes write one after another: each waits for the ones before it (Aja, Dec 7) */
(() => { const H = document.querySelector("[data-hon]"); if(!H || rm) return;
  const notes = [...H.querySelectorAll(".hand")];
  const set = () => { let o = 0; notes.forEach(n => { if(phone.matches){ n.style.setProperty("--o", "0ms"); return; } /* phones show one note at a time in the strip */ n.style.setProperty("--o", o + "ms"); const k = +getComputedStyle(n).getPropertyValue("--n") || 30, d = +getComputedStyle(n).getPropertyValue("--d") || 30; o += k * d + 350; }); };
  setTimeout(set, 0); set();
  /* the three start together once the row is in view, so the delays run in order */
  new IntersectionObserver(es => { if(es[0].isIntersecting){ set(); notes.forEach(n => { if(n.classList.contains("go")) return; n.classList.add("go"); }); } }, {threshold: .45}).observe(H.querySelector("ul"));
})();

/* play/pause on single reels (the REEL script plays them in view; a click here holds the user's choice) */
document.querySelectorAll(".bt-vf > .bt-pp").forEach(b => {
  const box = b.parentElement, vids = [...box.querySelectorAll("video")];
  const sync = () => { const p = vids[0].paused; b.querySelector("svg").innerHTML = p ? PLAY : PAUSE; b.setAttribute("aria-label", (p ? "Play" : "Pause") + " the video"); };
  vids.forEach(v => { v.addEventListener("play", sync); v.addEventListener("pause", sync); });
  b.addEventListener("click", () => { const p = vids[0].paused; vids.forEach(v => { v.dataset.user = 1; p ? v.play().catch(() => {}) : v.pause(); }); });
  sync();
});

/* V. wipes: a real range input. While in view they drift between before and after on their own; hovering, focusing or dragging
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
  const PG = [["home", "Home", [1500, 1500, 1500, 753], [1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1406]], ["keynote", "About the Keynote", [1500, 786], [1500, 1500, 1500, 1037]], ["panelists", "Meet Our Panelists", [1500, 1500, 1500, 172], [1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 220]], ["agenda", "Agenda", [1500, 1025], [1500, 1500, 1500, 1025]], ["sponsorship", "Sponsorship", [1500, 383], [1500, 1500, 1500, 317]], ["membership", "Membership", [1500, 1037], [1500, 1500, 1500, 1025]]];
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
