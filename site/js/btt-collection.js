/* Beyond the Template: the collection.
   One list drives the parent's hero row, its section 05 rows, the "In this collection" row on every mini page,
   and the showcase on the Eventsforce services page (each entry's svc block).
   Adding a project = one entry here, its assets in images/btt/<slug>/ (or images/<slug>/), and nothing else: the parent page keeps the portfolio's look, so projects show their personality only in their media and names.
   Copy in this list is Aja's unless marked "Claude draft". No placeholders: only real, finished entries go here. */
window.BTT = [
  {
    slug: "elevate",
    name: "Elevate Together",
    event: "VFTCB Elevate Together",
    year: "2026",
    type: "Case study",
    status: "Redesign, test copy",
    featured: true, /* told in the parent's section 03, so it has no section 05 row */
    font: "'Noto Serif Display',Georgia,serif",
    fontStyle: "font-stretch:62.5%;font-weight:800",
    fonts: "https://fonts.googleapis.com/css2?family=Noto+Serif+Display:wdth,wght@62.5,800&display=swap",
    href: "elevate-together.html",
    desc: "An exploration of editorial design, visual storytelling and elegance with intention.",
    reel: "images/btt/hero-elevate.mp4",
    poster: "images/btt/hero-elevate.webp",
    posterSm: "images/btt/hero-elevate-sm.webp",
    phone: "images/btt/after-fold-390.webp",
    still: "images/btt/elevate-card.webp",
    reelAlt: "The Elevate Together redesign: the home page loads, then scrolls slowly down to the schedule",
    phoneAlt: "The Elevate Together redesign on a phone: the first screen of the home page",
    stillAlt: "The Elevate Together panelists page: arched portraits on linen",
    credit: "Original visual identity: Sophia Jang, VFTCB",
    /* Eventsforce services page showcase (web-design/eventsforce/). words: Aja's services brief */
    svc: {
      /* reels: several page scrolls joined by btt-build/efsvc/make_reels.py */
      reel: "images/btt/svc-elevate-1440.mp4",
      poster: "images/btt/svc-elevate-1440.jpg",
      reelAlt: "The Elevate Together redesign on a desktop screen: the home, keynote, agenda, panelists and sponsorship pages scrolling in turn",
      full: "elevate-together.html#finished",
      words: ["Elegant.", "Editorial.", "Empowering."],
      palette: ["#D61969", "#6E8280", "#B9CAC6", "#F8F3EC", "#C67D58"],
      phoneReel: "images/btt/svc-elevate-390.mp4",
      phonePoster: "images/btt/svc-elevate-390.jpg",
      phoneAlt: "The Elevate Together redesign on a phone: the home, keynote, agenda, panelists and sponsorship pages scrolling in turn"
    }
  },
  {
    slug: "eh",
    name: "Endless Horizon",
    event: "VFTCB Annual Luncheon",
    year: "2026",
    type: "Case study",
    status: "Redesign, test copy",
    font: "'League Gothic',Impact,sans-serif",
    fontStyle: "text-transform:uppercase;letter-spacing:.01em",
    fonts: "https://fonts.googleapis.com/css2?family=League+Gothic&family=Michroma&display=swap",
    href: "endless-horizon.html",
    desc: "An exploration of typography, scale, composition and immersive brand expression.",
    navDesc: "An entirely different approach to event website design, exploring bold typography, scale and cinematic brand expression.", /* the minis' collection row (Elevate brief) */
    reel: "images/btt/hero-eh.mp4",
    poster: "images/btt/hero-eh.webp",
    posterSm: "images/btt/hero-eh-sm.webp",
    phone: "images/btt/eh-fold-390.webp",
    still: "images/btt/eh-fold-1440.webp",
    reelAlt: "The Endless Horizon redesign: the home page loads, then scrolls evenly down the page",
    phoneAlt: "The Endless Horizon redesign on a phone: the fitted wordmark over the sunrise sky",
    stillAlt: "The Endless Horizon home page: the fitted headline over the sky",
    credit: "Original visual identity: Joel Hoffman, VFTCB",
    svc: {
      words: ["Bold.", "Cinematic.", "Expansive."],
      palette: ["#0D1B3D", "#243B73", "#F5B74F", "#FFD68A", "#FFFFE8"],
      reel: "images/btt/svc-eh-1440.mp4",
      poster: "images/btt/svc-eh-1440.jpg",
      reelAlt: "The Endless Horizon redesign on a desktop screen: the home, keynote, band and sponsorship pages scrolling in turn",
      full: "endless-horizon.html#finished",
      phoneReel: "images/btt/svc-eh-390.mp4",
      phonePoster: "images/btt/svc-eh-390.jpg",
      phoneAlt: "The Endless Horizon redesign on a phone: the home, keynote, band and sponsorship pages scrolling in turn"
    },
    /* section 05 row (parent page) */
    row: {
      intro: [
        "Of course, not every event calls for delicate botanicals and elegant editorial typography.",
        "For VFTCB's Annual Luncheon, the creative direction couldn't have been more different. Endless Horizon called for bold typography, cinematic gradients and a sense of limitless possibility."
      ],
      kicker: "VFTCB Annual Luncheon / 2026",
      reel: "images/btt/eh-highlights.mp4",
      poster: "images/btt/eh-highlights.webp",
      w: 1280, h: 722,
      reelAlt: "The finished Endless Horizon site: the home page scrolling from its header to last year's video, then the keynote, band, sponsorship and FAQ page headers in turn",
      phoneReel: "images/btt/eh-home-scroll-390.mp4",
      phonePoster: "images/btt/eh-home-scroll-390.webp",
      phoneAlt: "The Endless Horizon home page scrolling on a phone",
      labels: ["Redesign, recorded on a test copy of the event website.", "Original visual identity: Joel Hoffman, VFTCB."]
    }
  }
];

(() => {
  const L = window.BTT, esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const loaded = new Set();
  /* each entry's display font loads only when something that uses it comes near the screen */
  const font = e => { if(!e.fonts || loaded.has(e.slug)) return; loaded.add(e.slug); const l = document.createElement("link"); l.rel = "stylesheet"; l.href = e.fonts; document.head.appendChild(l); };
  const near = (el, fn) => { const io = new IntersectionObserver(es => { if(es.some(x => x.isIntersecting)){ io.disconnect(); fn(); } }, {rootMargin: "600px 0px"}); io.observe(el); };
  const nm = e => `<b class="btt-nm" style="font-family:${e.font};${e.fontStyle || ""}">${esc(e.name)}</b>`;

  /* parent hero: one frame per entry; the grid scales with the count (see .bt-frames in the page CSS) */
  document.querySelectorAll('[data-btt="hero"]').forEach(el => {
    L.forEach(font);
    el.style.setProperty("--n", L.length);
    el.innerHTML = `<div class="bt-frames" role="group" aria-label="The collection">${L.map((e, i) => `
      <figure class="bt-frame zone-${e.slug}${i ? "" : " on"}" data-i="${i}">
        <a class="bt-scr" href="${e.href}" aria-label="${esc(e.name)}: ${esc(e.type.toLowerCase())}">
          <video class="bt-v" muted loop playsinline preload="none" poster="${e.poster}" aria-label="${esc(e.reelAlt)}"${i < 2 ? " data-pair" : ""}><source src="${e.reel}" type="video/mp4"></video>
          <img class="bt-ph" src="${e.phone}" width="780" height="1688" alt="${esc(e.phoneAlt)}" loading="lazy">
        </a>
        <figcaption>${nm(e)}<span class="btt-st">${esc(e.status)}</span></figcaption>
      </figure>`).join("")}</div>
      <div class="bt-chips" role="tablist" aria-label="Choose a project">${L.map((e, i) => `<button type="button" role="tab" aria-selected="${!i}" data-i="${i}">${esc(e.name)}</button>`).join("")}</div>`;
  });

  /* parent section 05: one row per entry that isn't the featured redesign */
  document.querySelectorAll('[data-btt="rows"]').forEach(el => {
    el.innerHTML = L.filter(e => !e.featured && e.row).map(e => { const r = e.row; return `
      <article class="bt-row zone-${e.slug}">
        <div class="bt-row-intro copy">${r.intro.map(p => `<p>${esc(p)}</p>`).join("")}</div>
        <figure class="bt-row-reel">
          <div class="bt-rframe"><video class="reel bt-dsk" muted loop playsinline preload="none" poster="${r.poster}" width="${r.w}" height="${r.h}" aria-label="${esc(r.reelAlt)}"><source src="${r.reel}" type="video/mp4"></video>
          <video class="reel bt-mob" muted loop playsinline preload="none" poster="${r.phonePoster}" aria-label="${esc(r.phoneAlt)}"><source src="${r.phoneReel}" type="video/mp4"></video>
          <button class="bt-pp" type="button" aria-label="Pause the video"><svg viewBox="0 0 16 16" aria-hidden="true"></svg></button></div>
          <figcaption>${r.labels.map(t => `<span>${esc(t)}</span>`).join("")}</figcaption>
        </figure>
        <div class="bt-row-copy">
          <h3>${nm(e)}</h3>
          <p class="bt-row-k">${esc(r.kicker)}</p>
          <p>${esc(e.desc)}</p>
          ${e.href ? `<a class="btn" href="${e.href}">Explore the full project <span aria-hidden="true">&rarr;</span></a>` : ""}
        </div>
        <img class="bt-row-still" loading="lazy" decoding="async" src="${e.still}" width="1920" height="1200" alt="${esc(e.stillAlt)}">
      </article>`; }).join("");
    el.querySelectorAll(".bt-row").forEach((r, i) => near(r, () => font(L.filter(e => !e.featured && e.row)[i])));
  });

  /* mini pages: "In this collection" */
  document.querySelectorAll('[data-btt="nav"]').forEach(el => {
    const cur = el.dataset.current;
    el.innerHTML = `<ul class="btt-list">${L.map(e => `
      <li class="zone-${e.slug}"><a href="${e.href}"${e.slug === cur ? ' aria-current="page"' : ""}>
        <img loading="lazy" decoding="async" src="${e.poster}" srcset="${e.posterSm} 640w, ${e.poster} 1280w" sizes="(max-width:767px) 100vw, 40vw" width="1280" height="800" alt="">
        <span class="btt-meta">${nm(e)}<span class="btt-d">${esc(e.navDesc || e.desc)}</span><span class="btt-st">${esc(e.type)} / ${esc(e.status)}${e.slug === cur ? " / You're here" /* Claude draft */ : ""}</span></span>
      </a></li>`).join("")}</ul>`;
    near(el, () => L.forEach(font));
  });
})();
