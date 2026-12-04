(() => {
  const D = window.DECK, PR = window.PRESETS, $ = s => document.querySelector(s);
  gsap.registerPlugin(Flip, MorphSVGPlugin, DrawSVGPlugin, MotionPathPlugin, SplitText, CustomEase);
  Object.entries(PR.customEases || {}).forEach(([n, v]) => CustomEase.create(n, v));
  const qs = new URLSearchParams(location.search), DET = qs.has('det');
  if (DET) gsap.ticker.lagSmoothing(0);
  if (qs.has('clean')) document.body.classList.add('clean');
  const stage = $('#stage'), layer = $('#scenes'), over = $('#overlay'), hud = $('#hud');
  let K = 1;
  const fit = () => { K = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${K})`; };
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250)); fit();

  const fmt = (v, dec) => v.toLocaleString('tr-TR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const resolve = st => { const b = PR.presets[st.p]; if (!b) throw new Error('preset yok: ' + st.p); return { ...b, ...(st.o || {}) }; };

  // ---- special motion functions (init = baslangic durumu, run = tween) ----
  const FN = {
    drawSvg: { init: (ts) => gsap.set(ts, { drawSVG: '0%', autoAlpha: 0 }),
      run: (ts, r) => { const tl = gsap.timeline(); tl.set(ts, { autoAlpha: 1 }, 0).to(ts, { drawSVG: '100%', duration: r.duration, ease: r.ease, stagger: r.stagger || 0 }, 0); return tl; } },
    morph: { run: (ts, r) => gsap.to(ts, { morphSVG: r.target, duration: r.duration, ease: r.ease }) },
    flipLayout: { run: (ts, r, root) => {
      const items = root.querySelectorAll(r.items), box = root.querySelector(r.container);
      const state = Flip.getState(items); box.classList.toggle(r.cls || 'alt');
      return Flip.from(state, { duration: r.duration, ease: r.ease, stagger: r.stagger || 0, absolute: true }); } },
    motionPath: { run: (ts, r, root) => gsap.to(ts, { motionPath: { path: root.querySelector(r.path), align: root.querySelector(r.path), alignOrigin: [0.5, 0.5] }, duration: r.duration, ease: r.ease }) },
    counter: { init: ts => ts.forEach(el => { el.textContent = (el.dataset.pre || '') + fmt(0, +(el.dataset.dec || 0)) + (el.dataset.suf || ''); }),
      run: (ts, r) => { const tl = gsap.timeline(); ts.forEach((el, i) => { const o = { v: 0 }, dec = +(el.dataset.dec || 0);
        tl.to(o, { v: +el.dataset.value, duration: r.duration, ease: r.ease, onUpdate: () => { el.textContent = (el.dataset.pre || '') + fmt(o.v, dec) + (el.dataset.suf || ''); } }, i * (r.stagger || 0)); }); return tl; } },
    barGrow: { init: (ts, r) => gsap.set(ts, r.axis === 'y' ? { scaleY: 0, transformOrigin: '50% 100%' } : { scaleX: 0, transformOrigin: '0% 50%' }),
      run: (ts, r) => gsap.to(ts, r.axis === 'y' ? { scaleY: 1 } : { scaleX: 1 }, { duration: r.duration }) && gsap.to(ts, { ...(r.axis === 'y' ? { scaleY: 1 } : { scaleX: 1 }), duration: r.duration, ease: r.ease, stagger: r.stagger || 0 }) },
    splitChars: { init: ts => ts.forEach(el => { el.__split = SplitText.create(el, { type: 'chars', mask: 'chars' }); gsap.set(el.__split.chars, { yPercent: 115 }); }),
      run: (ts, r) => gsap.to([...ts].flatMap(el => el.__split.chars), { yPercent: 0, duration: r.duration, ease: r.ease, stagger: r.stagger }) }
  };
  FN.call = { init: (ts, r) => { const f = (window.U4V.init || {})[r.name]; if (f) f(ts[0].closest('.scene'), r); }, run: (ts, r, root) => window.U4V.fx[r.name](root, r) };
  // barGrow.run yukaridaki satir fazla tween uretmesin diye yeniden tanimlandi
  FN.barGrow.run = (ts, r) => gsap.to(ts, { ...(r.axis === 'y' ? { scaleY: 1 } : { scaleX: 1 }), duration: r.duration, ease: r.ease, stagger: r.stagger || 0 });

  // ---- scene render / prepare ----
  const els = D.scenes.map(sc => { const e = document.createElement('section'); e.className = 'scene'; e.dataset.id = sc.id; layer.appendChild(e); return e; });
  const comp = D.scenes.map(sc => window.COMPONENTS[sc.component](sc.content || {}, sc));
  const beatsOf = i => D.scenes[i].beats || comp[i].beats;
  const render = i => {
    const sc = D.scenes[i];
    els[i].dataset.theme = sc.theme || ''; els[i].innerHTML = comp[i].html + (sc.placeholderData ? '<div class="badge">TEMSİLİ VERİ — NİHAİ İÇERİK DEĞİL</div>' : '');
    const seen = new Set();
    beatsOf(i).forEach(b => b.steps.forEach(st => {
      const r = resolve(st), ts = [...els[i].querySelectorAll(st.t)].filter(e => !seen.has(e));
      if (!ts.length) return; ts.forEach(e => seen.add(e));
      if (r.from) gsap.set(ts, { ...r.from });
      if (r.fn && FN[r.fn].init) FN[r.fn].init(ts, r);
    }));
  };
  const runBeat = (i, k) => {
    const tl = gsap.timeline();
    beatsOf(i)[k].steps.forEach(st => {
      const r = resolve(st), ts = els[i].querySelectorAll(st.t); if (!ts.length) return;
      const tw = r.fn ? FN[r.fn].run([...ts], r, els[i]) : gsap.to(ts, { ...r.to, duration: r.duration, ease: r.ease, stagger: r.stagger || 0, delay: r.delay || 0 });
      tl.add(tw, st.at || 0);
    });
    return tl;
  };

  // ---- state ----
  let s = 0, b = 0, busy = null, autoOn = !DET, timer = null, t0 = null, rec = false, log = [];
  const pw = { win: null };
  const clearTimer = () => { clearTimeout(timer); timer = null; };
  const show = i => { els.forEach((e, k) => { e.style.display = k === i ? 'block' : 'none'; e.style.opacity = 1; e.style.clipPath = 'none'; e.style.transform = 'none'; }); document.querySelectorAll('video').forEach(v => { if (!els[i].contains(v)) v.pause(); }); };
  const stamp = () => { if (t0 && rec) log.push({ t: Math.round(Date.now() - t0), s, b, id: D.scenes[s].id }); };
  const scheduleAuto = () => {
    clearTimer(); if (!autoOn) return;
    const bs = beatsOf(s);
    let nx = null;
    if (b < bs.length) { if (bs[b].trigger === 'auto') nx = bs[b].afterSec || 0; }
    else if (s < D.scenes.length - 1 && D.scenes[s + 1].transition && D.scenes[s + 1].transition.trigger === 'auto') nx = D.scenes[s + 1].transition.afterSec || 0;
    if (nx !== null) timer = setTimeout(next, nx * 1000);
  };
  const emit = () => { paint(); if (pw.win && !pw.win.closed) pw.win.postMessage({ type: 'state', s, b, t0, autoOn, rec, nb: beatsOf(s).length }, '*'); };

  const sharedMove = (from, to, dur) => {
    const sr = stage.getBoundingClientRect(), moves = [];
    from.querySelectorAll('[data-shared]').forEach(a => {
      const bEl = to.querySelector(`[data-shared="${a.dataset.shared}"]`); if (!bEl) return;
      const ra = a.getBoundingClientRect(), rb = bEl.getBoundingClientRect();
      const c = a.cloneNode(true); c.classList.add('clone'); Object.assign(c.style, { position: 'absolute', margin: 0, left: (ra.left - sr.left) / K + 'px', top: (ra.top - sr.top) / K + 'px', width: ra.width / K + 'px', height: ra.height / K + 'px', transformOrigin: '0 0', opacity: 1, visibility: 'visible' });
      over.appendChild(c); a.style.visibility = 'hidden'; bEl.style.visibility = 'hidden';
      moves.push({ c, a, bEl, x: (rb.left - ra.left) / K, y: (rb.top - ra.top) / K, sx: rb.width / ra.width, sy: rb.height / ra.height });
    });
    return moves;
  };
  const transition = (from, to, instant) => {
    const tr = D.scenes[to].transition || {}, kind = tr.in || 'crossfade', dur = tr.durationSec || (PR.transitions[kind] || {}).duration || .8;
    render(to); const A = els[from], B = els[to];
    if (instant) { show(to); render(to); return gsap.timeline(); }
    B.style.display = 'block'; B.style.opacity = 0;
    const moves = sharedMove(A, B), tl = gsap.timeline({ onComplete: () => { show(to); moves.forEach(m => { m.c.remove(); m.a.style.visibility = ''; m.bEl.style.visibility = ''; }); } });
    if (kind === 'wipe') { B.style.opacity = 1; tl.fromTo(B, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: dur, ease: 'cinema' }, 0); }
    else if (kind === 'zoom') { tl.to(A, { scale: 1.14, opacity: 0, duration: dur, ease: 'power3.inOut', transformOrigin: '50% 50%' }, 0).fromTo(B, { scale: .92, opacity: 0 }, { scale: 1, opacity: 1, duration: dur, ease: 'cinema' }, dur * .25); }
    else tl.to(B, { opacity: 1, duration: dur, ease: 'power2.inOut' }, 0);
    if (kind !== 'zoom') tl.to(A, { opacity: 0, duration: dur, ease: 'power2.inOut' }, 0);
    moves.forEach(m => tl.to(m.c, { x: m.x, y: m.y, scaleX: m.sx, scaleY: m.sy, duration: dur, ease: 'cinema' }, 0));
    return tl;
  };

  const go = (ns, nb, instant) => {          // rebuild-and-fast-forward: geri/atlama icin guvenilir yol
    clearTimer(); if (busy) { busy.progress(1); busy = null; }
    over.innerHTML = ''; s = ns; b = 0; show(s); render(s);
    for (let k = 0; k < nb; k++) runBeat(s, k).progress(1);
    b = nb; stamp(); emit(); scheduleAuto();
  };
  const next = () => {
    clearTimer(); if (busy) { busy.progress(1); busy = null; clearTimer(); }
    if (!t0) { t0 = Date.now(); }
    const bs = beatsOf(s);
    if (b < bs.length) { busy = runBeat(s, b); b++; busy.add(() => { busy = null; scheduleAuto(); }); stamp(); emit(); }
    else if (s < D.scenes.length - 1) { const from = s; s++; b = 0; busy = transition(from, s, false); busy.add(() => { busy = null; scheduleAuto(); }); stamp(); emit(); }
  };
  const prev = () => { if (b > 0 && !(b === 1 && s > 0 && beatsOf(s)[0].trigger === 'auto')) go(s, b - 1); else if (s > 0) go(s - 1, beatsOf(s - 1).length); };
  const restart = () => { clearTimer(); t0 = null; log = []; go(0, 0); };

  const pgn = D.pageNumbers ? stage.appendChild(Object.assign(document.createElement('div'), { id: 'pgnum' })) : null;
  const paint = () => {
    if (pgn) { pgn.textContent = s + 1; pgn.style.display = s === 0 ? 'none' : 'block'; }
    const sc = D.scenes[s], bs = beatsOf(s), nxt = b < bs.length ? `${sc.id} · adım ${b + 1}/${bs.length}` : (D.scenes[s + 1] ? 'sonraki sahne: ' + D.scenes[s + 1].id : 'son');
    hud.innerHTML = `<b>${sc.id}</b> (${s + 1}/${D.scenes.length}) · adım ${b}/${bs.length}<br>Konuşmacı: ${sc.speaker || '-'} · hedef ${sc.targetSec || '-'} sn<br>${sc.speech || ''}<br><small>${nxt} · otomatik: ${autoOn ? 'açık' : 'kapalı'} · kayıt: ${rec ? 'açık' : 'kapalı'}</small>`;
  };
  const report = () => {
    const per = {}; log.forEach((e, i) => { const n = log[i + 1]; if (!per[e.id]) per[e.id] = 0; if (n) per[e.id] += (n.t - e.t) / 1000; });
    return D.scenes.map(sc => ({ scene: sc.id, speaker: sc.speaker, targetSec: sc.targetSec || null, actualSec: per[sc.id] !== undefined ? +per[sc.id].toFixed(1) : null }));
  };
  const toggleRec = () => {
    rec = !rec;
    if (rec) { log = []; t0 = t0 || Date.now(); stamp(); }
    else { const r = { deck: D.id, at: new Date().toISOString(), totalSec: +((Date.now() - t0) / 1000).toFixed(1), targetTotalSec: D.targetTotalSec, scenes: report() };
      localStorage.setItem('sef-rehearsal-' + D.id, JSON.stringify(r)); if (pw.win && !pw.win.closed) pw.win.postMessage({ type: 'report', r }, '*'); window.__lastReport = r; }
    emit();
  };
  const openPresenter = () => { pw.win = window.open('presenter.html', 'sef-presenter', 'width=1100,height=760'); setTimeout(emit, 600); };
  addEventListener('message', e => { const m = e.data || {}; if (m.type !== 'cmd') return;
    ({ next, prev, restart, rec: toggleRec, auto: () => { autoOn = !autoOn; if (!autoOn) clearTimer(); else scheduleAuto(); emit(); }, ready: emit, goto: () => go(m.s, m.b || 0) })[m.cmd]?.(); });
  addEventListener('keydown', e => {
    const k = e.key;
    if ([' ', 'ArrowRight', 'Enter', 'PageDown'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'Backspace', 'PageUp'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home' || k === 'r' || k === 'R') restart();
    else if (k === 'a' || k === 'A') { autoOn = !autoOn; if (!autoOn) clearTimer(); else scheduleAuto(); emit(); }
    else if (k === 'n' || k === 'N') hud.classList.toggle('on');
    else if (k === 'p' || k === 'P') openPresenter();
    else if (k === 't' || k === 'T') toggleRec();
    else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    else if (k === 'v' || k === 'V') { const v = els[s].querySelector('video'); if (v) v.paused ? v.play() : v.pause(); }
    else if (k === 'b' || k === 'B') { const v = els[s].querySelector('video'); if (v) { v.currentTime = 0; v.play(); } }
  });
  let ps = null;
  addEventListener('pointerdown', e => { ps = hud.contains(e.target) ? null : { x: e.clientX, y: e.clientY }; });
  addEventListener('pointercancel', () => { ps = null; });
  addEventListener('pointerup', e => {
    if (!ps) return; const dx = e.clientX - ps.x, dy = e.clientY - ps.y; ps = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) dx < 0 ? next() : prev();
    else if (Math.abs(dx) < 24 && Math.abs(dy) < 24) next();
  });

  const start = () => {
    const h = new URLSearchParams(location.hash.slice(1)); let si = 0;
    if (h.has('s')) { const v = h.get('s'); si = /^\d+$/.test(v) ? +v : Math.max(0, D.scenes.findIndex(x => x.id === v)); }
    go(si, +(h.get('b') || 0));
  };
  document.fonts.ready.then(start);
  window.__studio = { pos: () => ({ s, b, id: D.scenes[s].id }), go, next, prev, restart, setAuto: v => { autoOn = v; if (!v) clearTimer(); else scheduleAuto(); },
    seek: sec => { if (busy) busy.pause().time(sec); }, resume: () => { if (busy) busy.resume(); },
    toggleRec, report, openPresenter, scenes: D.scenes.map(x => x.id), beats: i => beatsOf(i).length, busy: () => !!busy };
})();
