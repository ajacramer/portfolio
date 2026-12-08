/* Eventsforce website design (services) */
const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.toggle("calm", rm);

/* 03 showcase: one row per collection entry that has an svc block (js/btt-collection.js). A new event = a new entry there. */
(() => {
  const box = document.querySelector("[data-svc-show]"); if(!box || !window.BTT) return;
  const L = window.BTT.filter(e => e.svc), u = p => "/" + p.replace(/^\//, "");
  box.innerHTML = L.map(e => `
    <article class="bt-g ef-row rise" aria-labelledby="ef-nm-${e.slug}">
      <div class="ef-ri">
        <p class="ef-ev">${esc(e.event)} / ${esc(e.year)}</p>
        <h3 class="ef-nm btt-nm" id="ef-nm-${e.slug}" style="font-family:${e.font};${e.fontStyle || ""}">${esc(e.name)}</h3>
        <p class="ef-words">${e.svc.words.map(w => `<span>${esc(w)}</span>`).join("")}</p>
        <p class="ef-desc">${esc(e.desc)}</p>
        <ul class="ef-sw" aria-label="${esc(e.name)} color palette">${e.svc.palette.map(c => `<li style="--c:${c}"><span class="sr">${c}</span></li>`).join("")}</ul>
        <p class="ef-cred">${esc(e.credit || "")}.</p>
        <div class="ef-racts"><a class="btn" href="${u(e.svc.full || e.href)}">See the full redesign <span aria-hidden="true">&rarr;</span></a><a class="ef-link" href="${u(e.href)}">Read the case study</a></div>
      </div>
      <div class="ef-rm">
        <div class="ef-rdk"><video class="reel" muted loop playsinline preload="none" poster="${u(e.svc.poster || e.poster)}" width="1280" height="800" aria-label="${esc(e.svc.reelAlt || e.reelAlt)}"><source src="${u(e.svc.reel || e.reel)}" type="video/mp4"></video></div>
        <div class="ef-rph"><video class="reel" muted loop playsinline preload="none" poster="${u(e.svc.phonePoster)}" width="780" height="1688" aria-label="${esc(e.svc.phoneAlt)}"><source src="${u(e.svc.phoneReel)}" type="video/mp4"></video></div>
      </div>
    </article>`).join("");
  /* each event's display font loads only when its row comes near */
  L.forEach(e => { if(!e.fonts) return; const row = document.getElementById("ef-nm-" + e.slug);
    const io = new IntersectionObserver(es => { if(es.some(x => x.isIntersecting)){ io.disconnect(); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = e.fonts; document.head.appendChild(l); } }, {rootMargin: "600px 0px"}); io.observe(row); });
  once(box.querySelectorAll(".rise"));
  /* the rows' reels play in view through the shared reel script, which runs after this one */
})();

once(document.querySelectorAll("[data-steps]"), "in", {threshold: .3});

/* 01 hero: one control pauses and plays every video on the page */
(() => {
  const b = document.querySelector("[data-pp]"); if(!b) return;
  const P = '<rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/>', Y = '<path d="M4 2.5v11l9.5-5.5z"/>';
  const vids = () => [...document.querySelectorAll("video.reel")];
  const sync = () => { const off = !!document.documentElement.dataset.paused || rm; b.querySelector("svg").innerHTML = off ? Y : P; b.setAttribute("aria-label", (off ? "Play" : "Pause") + " the videos"); };
  b.addEventListener("click", () => {
    const off = !(document.documentElement.dataset.paused || rm);
    if(off){ document.documentElement.dataset.paused = 1; vids().forEach(v => { v.dataset.user = 1; v.pause(); }); }
    else { delete document.documentElement.dataset.paused; vids().forEach(v => { delete v.dataset.user; const r = v.getBoundingClientRect(); if(r.bottom > 0 && r.top < innerHeight) v.play().catch(() => {}); }); }
    sync();
  });
  sync();
})();

/* 02 the wipe: a real range input; while in view it drifts between the original and the redesign until someone takes it */
document.querySelectorAll("[data-wipe]").forEach(w => {
  const r = w.querySelector(".bt-wr"); let v = +r.value;
  const set = x => { v = x; w.style.setProperty("--p", x.toFixed(2) + "%"); r.value = Math.round(x); };
  r.addEventListener("input", () => { set(+r.value); hold(); later(2600); });
  if(rm) return;
  const K = [[0, 50], [1.6, 22], [3.6, 22], [5.6, 78], [7.8, 78], [9.4, 50], [10, 50]], ss = x => x * x * (3 - 2 * x);
  const track = t => { t %= 10; for(let i = 1; i < K.length; i++) if(t <= K[i][0]){ const [t0, a] = K[i - 1], [t1, b] = K[i]; return a + (b - a) * ss((t - t0) / (t1 - t0)); } return 50; };
  let vis = false, held = false, raf = 0, acc = 0, prev = 0, from = 50, blend = 1, tm = 0;
  const frame = now => { raf = 0; if(!vis || held) return; const dt = prev ? Math.min(.1, (now - prev) / 1000) : 0; prev = now; acc += dt; blend = Math.min(1, blend + dt / 1.2);
    set(from + (track(acc) - from) * ss(blend)); raf = requestAnimationFrame(frame); };
  const go = () => { if(!raf && vis && !held && !document.documentElement.dataset.paused){ prev = 0; raf = requestAnimationFrame(frame); } };
  const hold = () => { held = true; clearTimeout(tm); };
  const later = ms => { clearTimeout(tm); tm = setTimeout(() => { held = false; from = v; blend = 0; go(); }, ms); };
  w.addEventListener("pointerenter", e => { if(e.pointerType === "mouse") hold(); });
  w.addEventListener("pointerleave", e => { if(e.pointerType === "mouse") later(1200); });
  w.addEventListener("pointerdown", hold);
  r.addEventListener("focus", () => { if(r.matches(":focus-visible")) hold(); });
  r.addEventListener("blur", () => later(1200));
  new IntersectionObserver(es => { vis = es[0].isIntersecting; vis ? go() : 0; }, {threshold: .35}).observe(w);
});

/* 04 benefits: pointing at (or focusing) a list item lights its pin, and the reverse */
(() => {
  const A = document.querySelector("[data-anat]"); if(!A) return;
  const items = [...A.querySelectorAll(".ef-blist li")], pins = [...A.querySelectorAll(".ef-pin")];
  const lite = n => { A.classList.toggle("on", !!n); items.forEach(i => i.classList.toggle("hot", i.dataset.n === n)); pins.forEach(p => p.classList.toggle("hot", p.dataset.n === n)); };
  items.forEach(i => { i.addEventListener("pointerenter", () => lite(i.dataset.n)); i.addEventListener("focus", () => lite(i.dataset.n)); i.addEventListener("blur", () => lite(null)); });
  A.querySelector(".ef-blist").addEventListener("pointerleave", () => lite(null));
  /* on phones, a tap on an item lights its pin and brings the screens into view */
  items.forEach(i => i.addEventListener("click", () => { lite(i.dataset.n); const st = A.querySelector(".ef-ast"), r = st.getBoundingClientRect(); if(r.bottom < 80 || r.top > innerHeight - 80) st.scrollIntoView({behavior: rm ? "auto" : "smooth", block: "center"}); }));
})();

/* 05 the sitemap builder: homepage and registration from $495; additional pages quoted, no cap */
const EST = { core: 4, pages: [], more: 0 }; /* homepage + 3 registration pages; additional pages are quoted, not priced here (Aja, Dec 7) */
(() => {
  const E = document.querySelector("[data-est]"); if(!E) return;
  const chips = [...E.querySelectorAll("[data-est-chips] button")], map = E.querySelector("[data-est-map]"), nOut = E.querySelector("[data-est-n]");
  const moreOut = E.querySelector("[data-more-n]"), moreMinus = E.querySelector('[data-more="-1"]');
  const addOut = E.querySelector("[data-est-add]"), tot = E.querySelector("[data-est-total]");
  const count = () => EST.pages.length + EST.more;
  const pages = n => n + " page" + (n === 1 ? "" : "s");
  const node = (t, cls) => { const li = document.createElement("li"); li.className = "ef-node" + (cls ? " " + cls : ""); li.textContent = t; return li; };
  let last = -1;
  const draw = added => {
    const n = count();
    map.replaceChildren(...(n ? [...EST.pages.map(p => node(p, p === added ? "new" : "")), ...Array.from({length: EST.more}, (_, i) => node("Another page", added === "more" && i === EST.more - 1 ? "new" : ""))] : [Object.assign(document.createElement("li"), {className: "ef-ghost", textContent: "Add a page"})]));
    nOut.textContent = n + " added";
    moreOut.textContent = EST.more; moreMinus.disabled = !EST.more;
    addOut.textContent = n ? pages(n) + ", quoted with your project" : "None yet";
    tot.textContent = pages(EST.core + n);
    if(n !== last && last >= 0){ tot.classList.remove("bump"); void tot.offsetWidth; tot.classList.add("bump"); }
    last = n;
  };
  chips.forEach(b => b.addEventListener("click", () => {
    const p = b.dataset.page, on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", on);
    EST.pages = on ? [...EST.pages, p] : EST.pages.filter(x => x !== p);
    draw(on ? p : null);
  }));
  E.querySelectorAll("[data-more]").forEach(b => b.addEventListener("click", () => { const d = +b.dataset.more; EST.more = Math.max(0, Math.min(99, EST.more + d)); draw(d > 0 ? "more" : null); }));
  E.querySelector("[data-est-reset]").addEventListener("click", () => { EST.pages = []; EST.more = 0; chips.forEach(b => b.setAttribute("aria-pressed", "false")); draw(); fillForm(false); });
  E.querySelector("[data-est-use]").addEventListener("click", () => fillForm(true));
  draw(); last = 0;
})();

/* the sitemap travels into the inquiry form (shown in the form, and sent as two fields) */
function fillForm(use){
  const box = document.querySelector("[data-ebox]"), ep = document.getElementById("ef-ep"), et = document.getElementById("ef-et"); if(!box) return;
  const n = EST.pages.length + EST.more, all = EST.core + n;
  const list = [...EST.pages, ...(EST.more ? [EST.more + " other page" + (EST.more > 1 ? "s" : "")] : [])];
  if(!use){ box.hidden = true; ep.value = ""; et.value = ""; return; }
  ep.value = n ? "Homepage, registration, " + list.join(", ") : "Homepage and registration only";
  et.value = all + " pages (" + n + " additional)";
  box.querySelector("[data-ebox-t]").textContent = n ? `${all} pages: homepage and registration, plus ${list.join(", ")}` : `4 pages: homepage and registration`;
  box.hidden = false;
  const add = document.querySelector('input[name=interest][value="Additional pages"]'); if(add && n) add.checked = true;
}

/* "Let's talk about event branding" ticks Event branding in the form */
document.querySelectorAll("[data-interest]").forEach(a => a.addEventListener("click", () => {
  const c = document.querySelector(`input[name=interest][value="${a.dataset.interest}"]`); if(c) c.checked = true;
}));

/* 08 the inquiry form: Netlify form "eventsforce-inquiry". Errors are shown beside each field; a failed send says so (never a fake success). */
(() => {
  const f = document.getElementById("efform"); if(!f) return;
  const fail = f.querySelector("[data-fail]"), ok = document.getElementById("ef-done"), sb = f.querySelector("button[type=submit]");
  const rules = [
    ["name", v => v.trim() ? "" : "Please add your name."],
    ["email", (v, el) => !v.trim() ? "Please add your email so I can reply." : el.validity.typeMismatch ? "That email doesn't look quite right." : ""],
    ["phone", v => !v.trim() ? "Please add a phone number." : v.replace(/\D/g, "").length < 7 ? "That phone number looks a little short." : ""],
    ["organization", v => v.trim() ? "" : "Please add your organization."],
    ["event-name", v => v.trim() ? "" : "Please add your event's name."],
    ["current-site", (v, el) => v.trim() && el.validity.typeMismatch ? "Please use a full web address, starting with https://" : ""],
    ["message", v => v.trim() ? "" : "Tell me a little about your event."]
  ];
  const check = name => { const el = f.elements[name], r = rules.find(x => x[0] === name), msg = r[1](el.value, el), out = document.getElementById(el.getAttribute("aria-describedby"));
    el.setAttribute("aria-invalid", !!msg); if(out) out.textContent = msg; return !msg; };
  rules.forEach(([n]) => f.elements[n].addEventListener("blur", () => { if(f.elements[n].value || f.elements[n].getAttribute("aria-invalid")) check(n); }));
  f.addEventListener("submit", async ev => {
    ev.preventDefault(); fail.hidden = true;
    const bad = rules.map(([n]) => check(n) ? null : n).filter(Boolean);
    if(bad.length){ f.elements[bad[0]].focus(); return; }
    const nm = f.elements.name.value.trim();
    document.getElementById("ef-subj").value = "**NEW EVENTSFORCE INQUIRY** from " + (nm || "the portfolio site");
    const label = sb.textContent; sb.disabled = true; sb.textContent = "Sending…";
    try {
      const r = await fetch("/", {method: "POST", headers: {"Content-Type": "application/x-www-form-urlencoded"}, body: new URLSearchParams(new FormData(f)).toString()});
      if(!r.ok) throw new Error(r.status);
      f.style.minHeight = f.offsetHeight + "px";
      [...f.children].forEach(k => { if(k !== ok && !k.matches("input[type=hidden],.hp")) k.style.visibility = "hidden"; });
      ok.hidden = false;
      if(!rm) ok.animate([{opacity: 0, transform: "translateY(14px)"}, {opacity: 1, transform: "none"}], {duration: 520, easing: "cubic-bezier(.2,.8,.2,1)"});
      ok.setAttribute("tabindex", "-1"); ok.focus();
    } catch(e) {
      fail.hidden = false; sb.disabled = false; sb.textContent = label;
    }
  });
})();

once(document.querySelectorAll(".photo"));

/* hero: one stage that switches between the events (auto every 7 s while in view; a click picks one and stops it) */
(() => {
  const sw = document.querySelector(".ef-hsw"); if(!sw) return;
  const btns = [...sw.querySelectorAll("button")], pairs = [...document.querySelectorAll("[data-pair]")];
  const calm = !document.documentElement.classList.contains("motion");
  let i = 0, t = 0, auto = !calm, vis = false;
  const show = k => {
    i = k;
    pairs.forEach((p, n) => { p.classList.toggle("on", n === k); const v = p.querySelector("video");
      if(v){ if(n === k && !document.documentElement.dataset.paused && !v.dataset.user) v.play().catch(() => {}); else if(n !== k) v.pause(); } });
    btns.forEach((b, n) => b.setAttribute("aria-pressed", n === k));
    sw.classList.remove("auto"); void sw.offsetWidth; if(auto && vis && !document.documentElement.dataset.paused) sw.classList.add("auto");
  };
  const tick = () => { clearTimeout(t); if(auto && vis && !document.documentElement.dataset.paused) t = setTimeout(() => { show((i + 1) % pairs.length); tick(); }, 7000); };
  btns.forEach((b, n) => b.addEventListener("click", () => { auto = false; clearTimeout(t); show(n); }));
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if(vis){ show(i); tick(); } else { clearTimeout(t); sw.classList.remove("auto"); } }, {threshold: .3}).observe(document.querySelector("[data-stage]"));
  document.querySelector("[data-pp]")?.addEventListener("click", () => setTimeout(() => { if(document.documentElement.dataset.paused){ clearTimeout(t); sw.classList.remove("auto"); } else { show(i); tick(); } }));
  show(0);
})();
