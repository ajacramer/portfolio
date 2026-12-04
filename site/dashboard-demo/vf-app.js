(() => {
  const root = document.querySelector('.vf');
  const nav = document.getElementById('side-nav');
  if (!root || !nav) return;
  const views = [...root.querySelectorAll('.vf-main > [data-view]')];
  /* ---- Scroll reveal: each card, heading and highlight eases in as it reaches the screen. Skipped for reduced-motion. */
  const revealSel = '.vf-card, .vf-sec > .vf-kicker, .vf-sec > .vf-h2, .vf-sec > .vf-note, .vf-sec > .vf-chips, .vf-hero .vf-insight';
  const canReveal = !!(window.IntersectionObserver && window.matchMedia && window.matchMedia('(prefers-reduced-motion: no-preference)').matches);
  let rio = null, revealedAny = false;
  if (canReveal) {
    root.classList.add('vf-reveal');
    rio = new IntersectionObserver((es) => {
      let n = 0;
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        const t = e.target;
        rio.unobserve(t);
        revealedAny = true;
        const d = Math.min(n++, 6) * 80;
        t.style.setProperty('--d', d + 'ms');
        t.classList.add('vf-in');
        setTimeout(() => { t.classList.remove('vf-pre', 'vf-in'); t.style.removeProperty('--d'); }, d + 1700);
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -6% 0px'});
  }
  const armReveal = () => {
    if (!rio) return;
    revealedAny = false;
    root.querySelectorAll('.vf-main > .is-on').forEach((sec) => sec.querySelectorAll(revealSel).forEach((n) => {
      n.classList.remove('vf-in'); n.classList.add('vf-pre'); rio.observe(n);
    }));
    /* failsafe: if this viewer never reports anything on screen, show everything rather than leave it hidden */
    setTimeout(() => {
      if (revealedAny) return;
      rio.disconnect(); rio = null; root.classList.remove('vf-reveal');
      root.querySelectorAll('.vf-pre').forEach((n) => n.classList.remove('vf-pre', 'vf-in'));
    }, 1600);
  };
  const show = (v, scroll) => {
    views.forEach((s) => { const on = s.dataset.view === v; s.classList.toggle('is-on', on); });
    ['overview', 'growth', 'retention', 'history', 'map', 'members', 'revenue'].forEach((k) => root.classList.toggle('vf-v-' + k, k === v));
    nav.querySelectorAll('button[data-go]').forEach((b) => { if (b.dataset.go === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    const mb = nav.querySelector('.vf-nav-morebtn');
    if (mb) mb.classList.toggle('is-current', !!nav.querySelector('.vf-nav-more [aria-current=page]'));
    let i = 0;
    root.querySelectorAll('.vf-main > .is-on').forEach((s) => s.querySelectorAll('.vf-card, .vf-mini').forEach((c) => c.style.setProperty('--i', i++)));
    root.classList.remove('vf-anim'); void root.offsetWidth; root.classList.add('vf-anim');
    armReveal();
    if (scroll) root.scrollIntoView({block: 'start'});
    nav.style.marginTop = '0px';
  };
  const main = root.querySelector('.vf-main');
  nav.addEventListener('click', (e) => { const b = e.target.closest('button[data-go]'); if (b) show(b.dataset.go, true); });
  /* phone: bottom tab bar; "More" opens the other sections in a sheet above it */
  const moreBtn = nav.querySelector('.vf-nav-morebtn'), morePanel = nav.querySelector('.vf-nav-more');
  if (moreBtn && morePanel) {
    const items = () => [...morePanel.querySelectorAll('button')];
    const isOpen = () => nav.classList.contains('is-open');
    const setOpen = (open, refocus) => {
      nav.classList.toggle('is-open', open);
      moreBtn.setAttribute('aria-expanded', String(open));
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) { const cur = morePanel.querySelector('[aria-current=page]') || items()[0]; if (cur) cur.focus(); }
      else if (refocus) moreBtn.focus();
    };
    moreBtn.addEventListener('click', () => setOpen(!isOpen(), false));
    /* any section link, in the sheet or on the tab bar, closes the More sheet */
    nav.addEventListener('click', (e) => { if (isOpen() && e.target.closest('button[data-go]')) setOpen(false, false); });
    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false, true); return; }
      if (e.key === 'Tab') {
        const f = items().concat(moreBtn), i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    document.addEventListener('pointerdown', (e) => { if (isOpen() && !nav.contains(e.target)) setOpen(false, false); });
    const mq = window.matchMedia('(max-width: 900px)');
    const onMq = () => { if (!mq.matches && isOpen()) setOpen(false, false); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else mq.addListener(onMq);
  }
  /* notes: a modal dialog */
  const notesBtn = root.querySelector('.vf-notes-btn'), notes = document.getElementById('notes');
  if (notesBtn && notes) {
    const closeNotes = () => { if (notes.close) notes.close(); else notes.removeAttribute('open'); };
    notesBtn.addEventListener('click', () => { if (notes.showModal) notes.showModal(); else notes.setAttribute('open', ''); });
    notes.querySelector('.vf-notes-close').addEventListener('click', closeNotes);
    notes.addEventListener('click', (e) => { if (e.target === notes) closeNotes(); });
    notes.addEventListener('close', () => notesBtn.focus());
  }
  show('overview', false);
  /* soft spotlight that follows the pointer across a card */
  let raf = 0, last = null;
  root.addEventListener('pointermove', (e) => {
    last = e;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const c = last.target.closest && last.target.closest('.vf-card');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', Math.round(last.clientX - r.left) + 'px');
      c.style.setProperty('--my', Math.round(last.clientY - r.top) + 'px');
    });
  });
  const vis = () => root.classList.toggle('vf-paused', document.hidden);
  document.addEventListener('visibilitychange', vis);
  vis();

  /* ---- Grid lock: fit headers, the hero stack and big figures exactly to their span ----
     data-fit="w"    text runs exactly the width of its own box (its grid span)
     data-fit="rest" text fills its row, minus its siblings and gaps
     Sizes come from canvas measurement with the real font. Below the data-fit-min size the fit is dropped. */
  const cv = document.createElement('canvas').getContext('2d');
  const textW = (el, text) => {
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 16;
    const ls = (parseFloat(cs.letterSpacing) || 0) / fs;
    cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' 100px ' + cs.fontFamily;
    try { cv.letterSpacing = (ls * 100) + 'px'; } catch (e) {}
    if (cs.textTransform === 'uppercase') text = text.toUpperCase();
    return cv.measureText(text).width;
  };
  const fontReady = (el, text) => {
    if (!document.fonts || !document.fonts.check) return true;
    const cs = getComputedStyle(el);
    const spec = cs.fontStyle + ' ' + cs.fontWeight + ' 100px ' + cs.fontFamily;
    try {
      if (document.fonts.check(spec, text)) return true;
      document.fonts.load(spec, text).then(() => { el.__fitKey = null; fitSoon(); }, () => {});
      return false;
    } catch (e) { return true; }
  };
  const fitOne = (el) => {
    const text = (el.dataset.final || el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text || text === '—') return;
    let target = 0;
    if (el.dataset.fit === 'rest') {
      const p = el.parentElement, cs = getComputedStyle(p);
      const sib = [...p.children].filter((c) => c !== el && getComputedStyle(c).display !== 'none');
      target = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - sib.reduce((s, c) => s + c.getBoundingClientRect().width, 0) - (parseFloat(cs.columnGap) || 0) * sib.length;
    } else {
      const cs = getComputedStyle(el);
      target = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }
    if (!(target > 0)) return;
    if (!fontReady(el, text)) return;
    const fam = getComputedStyle(el).fontFamily + (document.fonts ? document.fonts.status : '');
    const key = text + '|' + Math.round(target / 4) + '|' + fam;
    if (el.__fitKey === key) return;
    el.__fitKey = key;
    const w = textW(el, text);
    if (!(w > 0)) return;
    const fs = Math.floor(100 * target / w * 100) / 100;
    const min = +(el.dataset.fitMin || 28), max = +(el.dataset.fitMax || 400);
    if (fs < min) {
      const ls = [...el.querySelectorAll('.vf-l')];
      if (ls.length > 1) {
        const lw = Math.max(...ls.map((l) => textW(el, l.textContent.trim())));
        const fs2 = lw > 0 ? Math.floor(100 * target / lw * 100) / 100 : 0;
        if (fs2 >= +(el.dataset.fitMinStack || 22)) {
          el.style.setProperty('font-size', Math.min(max, fs2) + 'px', 'important');
          el.classList.remove('is-fit-off'); el.classList.add('is-fit', 'is-stack');
          return;
        }
      }
      el.style.removeProperty('font-size'); el.classList.remove('is-fit', 'is-stack'); el.classList.add('is-fit-off'); return;
    }
    el.classList.remove('is-stack');
    el.style.setProperty('font-size', Math.min(max, fs) + 'px', 'important');
    el.classList.remove('is-fit-off');
    el.classList.add('is-fit');
  };
  /* a number and its sideways label share one row; both are solved together: number width + gap + label width = row */
  const fitPair = (num, lbl) => {
    if (!fontReady(num, '0123456789') || !fontReady(lbl, lbl.textContent)) return;
    const p = num.parentElement, pcs = getComputedStyle(p);
    const gap = parseFloat(pcs.columnGap) || 0;
    const nps = getComputedStyle(num);
    const avail = p.clientWidth - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight) - gap - (parseFloat(nps.paddingLeft) || 0) - (parseFloat(nps.paddingRight) || 0);
    const text = (num.dataset.final || num.textContent || '').trim();
    if (!text || text === '—' || !(avail > 0)) return;
    const key = text + '|' + Math.round(avail) + '|' + getComputedStyle(num).fontFamily + (document.fonts ? document.fonts.status : '');
    if (num.__fitKey === key) return;
    num.__fitKey = key;
    const ncs = getComputedStyle(num);
    const a = textW(num, text) / 100;
    cv.font = ncs.fontStyle + ' ' + ncs.fontWeight + ' 100px ' + ncs.fontFamily;
    try { cv.letterSpacing = '0px'; } catch (e) {}
    const m = cv.measureText(text);
    const d = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 100;
    const lines = [...lbl.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean);
    if (!lines.length) return;
    const wl = Math.max(...lines.map((t) => textW(lbl, t))) / 100;
    if (!(a > 0) || !(d > 0) || !(wl > 0)) return;
    const lh = parseFloat(getComputedStyle(lbl).lineHeight) / parseFloat(getComputedStyle(lbl).fontSize) || 1;
    const max = +(num.dataset.fitMax || 400);
    const side = lbl.parentElement.classList.contains('vf-bigside') ? lbl.parentElement : null;
    const icon = side && side.querySelector('.vf-bigicon');
    const lw = lines.length * lh;
    let fs, fsL;
    if (icon) {
      const g2 = parseFloat(getComputedStyle(side).rowGap) || 0;
      const k = lw / (wl + lw);
      fs = Math.min(max, (avail + k * g2) / (a + k * d));
      fsL = Math.max(1, (d * fs - g2) / (wl + lw));
      const sq = Math.floor(lw * fsL * 100) / 100;
      icon.style.setProperty('width', sq + 'px');
      icon.style.setProperty('height', sq + 'px');
      icon.classList.add('is-fit');
    } else {
      fs = Math.min(max, avail / (a + lw * d / wl));
      fsL = fs * d / wl;
    }
    const L = (parseFloat(ncs.lineHeight) / parseFloat(ncs.fontSize) || 1) * fs;
    const baseTop = (L - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) / 100 * fs) / 2 + m.fontBoundingBoxAscent / 100 * fs;
    num.style.setProperty('font-size', (Math.floor(fs * 100) / 100) + 'px', 'important');
    lbl.style.setProperty('font-size', (Math.floor(fsL * 100) / 100) + 'px', 'important');
    (side || lbl).style.setProperty('margin-bottom', Math.max(0, L - baseTop) + 'px', 'important');
    num.classList.add('is-fit'); lbl.classList.add('is-fit');
  };
  const fitAll = () => {
    const paired = new Set();
    root.querySelectorAll('[data-fit="h"]').forEach((lbl) => {
      const box = lbl.closest('.vf-big') || lbl.parentElement;
      const num = box && box.querySelector('[data-fit="rest"]');
      if (num) { paired.add(num); fitPair(num, lbl); }
    });
    root.querySelectorAll('[data-fit]').forEach((el) => { if (el.dataset.fit !== 'h' && !paired.has(el)) fitOne(el); });
  };
  let fr = 0;
  const fitSoon = () => { if (!fr) fr = requestAnimationFrame(() => { fr = 0; fitAll(); }); };
  if (window.ResizeObserver) new ResizeObserver(fitSoon).observe(main);
  new MutationObserver(fitSoon).observe(main, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['data-final']});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);
  nav.addEventListener('click', fitSoon);
  fitSoon();

  /* ---- Grid overlay for checking alignment: press G ---- */
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'g' || e.key === 'G') && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|select|textarea/i.test(e.target.tagName)) root.classList.toggle('vf-show-grid');
  });
})();
