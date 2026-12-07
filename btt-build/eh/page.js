/* Endless Horizon */
(() => {
const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const phone = matchMedia("(max-width:767px)");
if(rm) document.documentElement.classList.add("calm");
const PLAY = '<path d="M4 2.5v11l9.5-5.5z"/>', PAUSE = '<rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/>',
  REPLAY = '<path d="M8 2.2a5.8 5.8 0 1 1-5.5 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M1.6 2.6l1 3.8 3.7-1.2"/>';
const pill = (b, kind, label) => { b.querySelector("svg").innerHTML = kind === "pause" ? PAUSE : kind === "replay" ? REPLAY : PLAY; b.querySelector("span").textContent = label; };

/* fonts: the Google stylesheet arrives late (print/onload trick), so wait until the face really loads; give up after ~6 s */
const whenFont = (spec, txt) => new Promise(res => { let n = 0; const t = () => document.fonts.load(spec, txt).then(l => (l.length || ++n > 40) ? res() : setTimeout(t, 150), () => res()); t(); });
/* ink measurement, exactly as the event CSS was derived: canvas ink width in em; font-size = 100 / width (cqi of the container), margin-left = -(ink start) */
const cv = document.createElement("canvas").getContext("2d");
const ink = (txt, el) => { const cs = getComputedStyle(el); cv.font = `${cs.fontStyle} ${cs.fontWeight} 100px ${cs.fontFamily}`; const m = cv.measureText(txt);
  return {start: -m.actualBoundingBoxLeft / 100, width: (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 100, asc: m.actualBoundingBoxAscent / 100}; };
const fitInk = el => { const k = ink(el.dataset.ink, el), v = 100 / k.width; el.style.fontSize = v.toFixed(3) + "cqi"; el.style.marginLeft = (-k.start * v).toFixed(3) + "cqi"; return v; };

/* reading progress: the horizon line along the bottom, a small sun travelling with it (replaces the lilac bar here) */
(() => {
  const p = document.createElement("div"); p.className = "eh-prog"; p.setAttribute("aria-hidden", "true"); p.innerHTML = "<b></b><i></i>"; document.body.appendChild(p);
  const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; p.style.setProperty("--p", (h > 0 ? Math.min(1, scrollY / h) * 100 : 0) + "%"); };
  addEventListener("scroll", upd, {passive: true}); addEventListener("resize", upd); upd();
})();

/* I. the lockup, built live: the guide lockup shows until League Gothic and Michroma arrive, then the build plays once (about 3 s) */
(() => {
  const F = document.querySelector("[data-lk]"); if(!F) return;
  const H = F.querySelector("[data-ink]"), br = F.querySelector("[data-lkr]"), bp = F.querySelector("[data-lkp]");
  F.classList.add("wait");
  let done = 0, timer = 0, left = 3200, t0 = 0, vis = true, pend = false;
  /* Aja (Dec 7): the build replays after a 3 s pause, while it is on screen and not paused */
  const again = () => { if(vis && !F.classList.contains("held")) play(); else pend = true; };
  const end = () => { left = 0; timer = setTimeout(again, 3000); };
  const play = () => { clearTimeout(timer); pend = false; F.classList.remove("play", "held"); void F.offsetWidth; F.classList.add("play"); bp.hidden = false; pill(bp, "pause", "Pause"); left = 3200; t0 = performance.now(); timer = setTimeout(end, left); };
  bp.addEventListener("click", () => { if(F.classList.toggle("held")){ clearTimeout(timer); left = Math.max(0, left - (performance.now() - t0)); pill(bp, "play", "Play"); } else { pill(bp, "pause", "Pause"); if(left > 0){ t0 = performance.now(); timer = setTimeout(end, left); } else play(); } });
  new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; if(vis && pend && !F.classList.contains("held")) play(); })).observe(F);
  br.addEventListener("click", play);
  const go = () => { if(done++) return; fitInk(H); F.classList.remove("wait"); if(rm) return; play(); };
  Promise.all([whenFont("100px 'League Gothic'", "HORIZON"), whenFont("64px Michroma", "ENDLESS VFTCB")]).then(go);
  addEventListener("resize", () => done && fitInk(H));
})();

/* II. the type specimens: each web face fitted to its column */
(() => {
  const els = [...document.querySelectorAll(".eh-fit[data-ink]")]; if(!els.length) return;
  const fit = () => els.forEach(fitInk);
  Promise.all([whenFont("100px 'League Gothic'", "E"), whenFont("100px Michroma", "E"), whenFont("700 100px Montserrat", "V")]).then(() => { fit(); addEventListener("resize", fit); });
})();

/* II. brand tabs: manual only (no autoplay); arrow keys, Home and End; inactive panel hidden and inert */
(() => {
  const R = document.querySelector("[data-tabs]"); if(!R) return;
  const T = [...R.querySelectorAll("[role=tab]")], P = T.map(t => document.getElementById(t.getAttribute("aria-controls")));
  const show = (i, focus) => { T.forEach((t, j) => { t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1; P[j].hidden = i !== j; P[j].inert = i !== j; }); if(focus) T[i].focus(); };
  T.forEach((t, i) => { t.addEventListener("click", () => show(i)); t.addEventListener("keydown", e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
    if(e.key === "Home"){ e.preventDefault(); show(0, 1); } else if(e.key === "End"){ e.preventDefault(); show(T.length - 1, 1); } else if(d){ e.preventDefault(); show((i + d + T.length) % T.length, 1); } }); });
})();

/* III. the fitted-type demonstration: span chips (radio), Default/Fitted (aria-pressed), the real font-size in a live readout */
(() => {
  const D = document.querySelector("[data-demo]"); if(!D) return;
  const st = D.querySelector(".eh-dstage"), cols = [...D.querySelectorAll(".eh-dcols i")], box = D.querySelector(".eh-dword"), w = box.querySelector("span"),
    tl = box.querySelector(".tk.l"), tr = box.querySelector(".tk.r"), fb = D.querySelector("[data-fitbtn]"), rd = D.querySelector("[data-read]"), rx = D.querySelector("[data-readx]"),
    radios = [...D.querySelectorAll("input[name=eh-span]")];
  const DEF = 5; /* rem: a normal type-scale size, for the "Default size" view */
  let k = null;
  const span = () => { let n = +radios.find(r => r.checked).value; if(phone.matches && n > 4){ n = 4; radios.find(r => r.value === "4").checked = true; } return n; };
  const draw = (announce) => {
    if(!k) return;
    const n = span(), ncol = phone.matches ? 4 : 12, a = (ncol - n) / 2, c0 = cols[a].getBoundingClientRect(), c1 = cols[a + n - 1].getBoundingClientRect(), base = cols[0].getBoundingClientRect().left;
    const ww = c1.right - c0.left; box.style.setProperty("--ww", ww + "px"); box.style.setProperty("--wx", (c0.left - base) + "px");
    /* the stage keeps one height (the tallest fitted word) so nothing jumps */
    const maxw = (() => { const b = cols[phone.matches ? 3 : 9].getBoundingClientRect(), f = cols[phone.matches ? 0 : 2].getBoundingClientRect(); return b.right - f.left; })();
    st.style.setProperty("--dh", Math.round(maxw * (100 / k.width) / 100 * k.asc + 96) + "px");
    const fitted = fb.getAttribute("aria-pressed") === "true", v = 100 / k.width;
    if(fitted){
      w.style.fontSize = v.toFixed(3) + "cqi"; w.style.marginLeft = (-k.start * v).toFixed(3) + "cqi";
      tl.style.left = "0px"; tr.style.left = ww + "px";
      rd.textContent = `font-size: ${v.toFixed(3)}cqi`;
      rx.textContent = `HORIZON's ink is ${k.width.toFixed(4)} em wide, so 100 ÷ ${k.width.toFixed(4)} fills its container: ${n} columns, ${Math.round(ww)} px here.`; /* Claude draft */
    } else {
      const px = DEF * parseFloat(getComputedStyle(document.documentElement).fontSize);
      w.style.fontSize = DEF + "rem"; w.style.marginLeft = "0px";
      const l = k.start * px, r = (k.start + k.width) * px; tl.style.left = l + "px"; tr.style.left = r + "px";
      rd.textContent = `font-size: ${DEF}rem`;
      rx.textContent = r > ww + 1 ? `A size from the type scale: the word runs ${Math.round(r - ww)} px past ${n} columns.` : `A size from the type scale: the word falls ${Math.round(ww - r)} px short of ${n} columns.`; /* Claude draft */
    }
    if(!announce) rd.removeAttribute("aria-live"); else rd.setAttribute("aria-live", "polite");
  };
  radios.forEach(r => r.addEventListener("change", () => draw(1)));
  fb.addEventListener("click", () => { const on = fb.getAttribute("aria-pressed") !== "true"; fb.setAttribute("aria-pressed", on); fb.querySelector("span").textContent = on ? "Fitted" : "Default size"; draw(1); }); /* Claude draft labels */
  addEventListener("resize", () => draw(0));
  whenFont("100px 'League Gothic'", "HORIZON").then(() => { k = ink("HORIZON", w); draw(0); });
})();

/* IV. the grid overlay: the columns stay put while the page changes beneath them */
(() => {
  const G = document.querySelector("[data-gov]"); if(!G) return;
  const sw = G.querySelector("[data-gsw]"), bs = [...G.querySelectorAll("[data-pg]")], off = G.querySelector(".off"), on = G.querySelector(".on"), cap = G.querySelector("[data-gcap]");
  const NAMES = {home: "Home", keynote: "About the Keynote", band: "Meet the Band", sponsorship: "Sponsorship", faq: "FAQ"}, PH = ["home", "sponsorship"];
  let cur = "home";
  const set = pg => {
    const p = phone.matches; if(p && !PH.includes(pg)) pg = "home"; cur = pg;
    const w = p ? 390 : 1440;
    [off, on].forEach((im, i) => { im.src = `images/eh/x-grid-${i ? "on" : "off"}-${pg}-${w}.webp`; im.width = p ? 780 : 1600; im.height = p ? 1688 : 1000; });
    off.alt = `The redesigned ${NAMES[pg]} page${p ? " on a phone" : ""}, first screen`; on.alt = "";
    bs.forEach(b => b.setAttribute("aria-pressed", b.dataset.pg === pg));
    G.classList.toggle("ph", p);
    cap.textContent = p ? "On phones the stage is the full width minus 32 px. The event CSS has no phone columns, so none are drawn." : "12 columns, 24 px gutters. The gold stage is the middle 8 columns, 265 to 1175 px at 1440."; /* Claude draft */
  };
  sw.addEventListener("click", () => { const v = sw.getAttribute("aria-pressed") !== "true"; sw.setAttribute("aria-pressed", v); G.dataset.grid = v ? "on" : "off"; });
  bs.forEach(b => b.addEventListener("click", () => set(b.dataset.pg)));
  phone.addEventListener("change", () => set(cur));
  set("home");
})();

/* Desktop / Phone toggles (phones default to Phone) */
document.querySelectorAll(".eh-dpw").forEach(w => {
  const bs = [...w.querySelectorAll(".eh-dp button")];
  const set = (k, user) => { w.dataset.dp = k; bs.forEach(b => b.setAttribute("aria-pressed", b.dataset.to === k)); if(user) w.dispatchEvent(new CustomEvent("dp")); };
  bs.forEach(b => b.addEventListener("click", () => set(b.dataset.to, true)));
  if(phone.matches) set("p");
});

/* swipe strips: arrow buttons scroll one item; disabled at the ends */
document.querySelectorAll(".eh-strip, .eh-gal").forEach(f => {
  const ul = f.querySelector("ul"), arrs = [...f.querySelectorAll(":scope > .eh-arrs .eh-arr")]; if(!ul || !arrs.length) return;
  const step = () => { const li = ul.querySelector("li"); return li ? li.getBoundingClientRect().width + 16 : ul.clientWidth * .8; };
  const sync = () => { arrs[0].disabled = ul.scrollLeft < 4; arrs[1].disabled = ul.scrollLeft > ul.scrollWidth - ul.clientWidth - 4; };
  arrs.forEach(a => a.addEventListener("click", () => ul.scrollBy({left: step() * +a.dataset.dir, behavior: rm ? "auto" : "smooth"})));
  ul.addEventListener("scroll", sync, {passive: true}); addEventListener("resize", sync); sync();
});

/* play/pause on reels (the REEL script plays them in view; a click here holds the user's choice) */
document.querySelectorAll(".bt-vf > .bt-pp").forEach(b => {
  const v = b.parentElement.querySelector("video"); if(!v) return;
  const sync = () => { const p = v.paused; b.querySelector("svg").innerHTML = p ? PLAY : PAUSE; b.setAttribute("aria-label", (p ? "Play" : "Pause") + " the video"); };
  v.addEventListener("play", sync); v.addEventListener("pause", sync);
  b.addEventListener("click", () => { v.dataset.user = 1; v.paused ? v.play().catch(() => {}) : v.pause(); });
  sync();
});

/* VIII. the gallery: one Desktop/Phone switch; a tile opens the full page in a viewer, with Play the scroll where a recording exists */
(() => {
  const G = document.querySelector("[data-gal]"), D = document.querySelector(".eh-dlg"); if(!G || !D) return;
  /* [slug, name, tile heights at 1440, at 390, has a scroll recording] (the FAQ recording has colleagues' emails blurred in the page) */
  const PG = [["home", "Home", [1500, 1259], [1500, 1500, 1174], 1], ["keynote", "About the Keynote", [1500, 168], [1500, 1495], 1], ["band", "Meet the Band", [1500, 829], [1500, 1500, 535], 1],
    ["sponsorship", "Sponsorship", [1500, 1113], [1500, 1500, 1500, 1500, 397], 1], ["faq", "FAQ", [1500, 1496], [1500, 1500, 1500, 1500, 837], 1]];
  const tiles = [...G.querySelectorAll(".eh-tile")], body = D.querySelector(".eh-dlgb"), ttl = D.querySelector("#eh-dlgt"), cnt = D.querySelector(".eh-dlgn"), play = D.querySelector("[data-dplay]");
  let k = 0, from = null;
  const ph = () => G.dataset.dp === "p";
  const render = () => {
    const [slug, name, hd, hp, rec] = PG[k], p = ph(), w = p ? 390 : 1440, hs = p ? hp : hd;
    ttl.textContent = name; cnt.textContent = `${k + 1} of ${PG.length}`; D.classList.toggle("ph", p);
    body.innerHTML = hs.map((h, i) => `<img src="images/eh/x-g-${slug}-${w}-${i}.webp" width="${p ? 600 : 1200}" height="${h}" decoding="async" alt="${i ? "" : `The redesigned ${name} page${p ? " on a phone" : ""}, full length`}">`).join("");
    body.scrollTop = 0; pill(play, "play", "Play the scroll"); play.hidden = !rec;
  };
  const open = i => { k = i; from = document.activeElement; render(); D.showModal(); document.documentElement.classList.add("dlg-open"); D.querySelector("[data-dclose]").focus(); };
  D.addEventListener("close", () => { document.documentElement.classList.remove("dlg-open"); body.innerHTML = ""; if(from) from.focus(); });
  D.addEventListener("click", e => { if(e.target === D) D.close(); });
  tiles.forEach((t, i) => t.addEventListener("click", () => open(i)));
  D.querySelector("[data-dclose]").addEventListener("click", () => D.close());
  D.querySelector("[data-dprev]").addEventListener("click", () => { k = (k + PG.length - 1) % PG.length; render(); });
  D.querySelector("[data-dnext]").addEventListener("click", () => { k = (k + 1) % PG.length; render(); });
  /* the scroll recording plays only when chosen */
  play.addEventListener("click", () => {
    const v = body.querySelector("video");
    if(v){ if(v.paused){ if(v.ended) v.currentTime = 0; v.play().catch(() => {}); pill(play, "pause", "Pause the scroll"); } else { v.pause(); pill(play, "play", "Play the scroll"); } return; }
    const [slug, name] = PG[k], p = ph();
    body.innerHTML = `<video muted playsinline preload="auto" ${p ? "" : `poster="images/eh/x-scroll-${slug}-1440.webp" `}width="${p ? 780 : 1280}" height="${p ? 1688 : 800}" aria-label="The ${name} page scrolling from top to bottom"><source src="images/eh/x-scroll-${slug}-${p ? 390 : 1440}.mp4" type="video/mp4"></video>`;
    const nv = body.querySelector("video"); nv.addEventListener("ended", () => pill(play, "replay", "Replay the scroll")); nv.play().catch(() => {}); pill(play, "pause", "Pause the scroll");
  });
  G.addEventListener("dp", () => { if(D.open) render(); });
})();
})();
