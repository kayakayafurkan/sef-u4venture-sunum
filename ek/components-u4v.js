/* U4Venture deck bileşenleri: window.COMPONENTS'a eklenir. Hareketler window.U4V.fx / init içinde (engine FN.call). */
(() => {
  const S = window.SVG || { ic: {} }, C = window.COMPONENTS;
  const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
  const gs = (...a) => gsap.set(...a), TL = (o) => gsap.timeline(o);
  const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24">${S.ic[n] || ''}</svg>`;
  const logo = (cls = 'small') => `<img class="slogo ${cls}" data-shared="logo" src="assets/sef-logo.png" alt="ŞEF">`;
  const src = c => c.source ? `<div class="src">${c.source}</div>` : '';
  const tag = t => t ? `<div class="internal">${t}</div>` : '';
  const step = (name, at, o) => ({ p: 'call', t: '.sc', at: at || 0, o: { name, ...(o || {}) } });
  const beat = (id, name, extra = {}, o) => ({ id, trigger: 'click', ...extra, steps: [step(name, 0, o)] });
  const U = window.U4V = { init: {}, fx: {}, net: null };
  const enter = (el, d = 0) => gsap.fromTo(el, { opacity: 0, scale: .94, y: 18 }, { opacity: 1, scale: 1, y: 0, duration: .8, ease: 'expo.out', delay: d });
  const exit = el => gsap.to(el, { opacity: 0, scale: 1.04, y: -14, duration: .55, ease: 'power2.inOut' });
  const swap = (root, from, to, d = 0) => { const t = TL(); if (from) t.to($$(root, from), { opacity: 0, y: -24, duration: .45, ease: 'power2.in' }, 0); if (to) t.fromTo($$(root, to), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .12 }, .35 + d); return t; };

  /* ---------------- ağ (problem -> çözüm ortak nesneleri) ---------------- */
  const NET = (() => {
    let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cells = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) cells.push([960 + c * 150, 270 + r * 165]);
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    const ids = [...Array(6).keys()].map(i => 'p' + i).concat([...Array(24).keys()].map(i => 'c' + i));
    const scatter = {}; ids.forEach((id, i) => { scatter[id] = [Math.round(cells[i][0] + (R() - .5) * 56), Math.round(cells[i][1] + (R() - .5) * 56)]; });
    const trust = {}, cx = 1350, cy = 575; trust.p0 = [cx, cy];
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2; trust['c' + i] = [Math.round(cx + 185 * Math.cos(a)), Math.round(cy + 185 * Math.sin(a))]; }
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2 - Math.PI / 2; trust['c' + (8 + i)] = [Math.round(cx + 340 * Math.cos(a)), Math.round(cy + 285 * Math.sin(a))]; }
    const cent = [[1130, 410], [1560, 430], [1355, 810]], local = {}, home = {};
    for (let k = 0; k < 3; k++) {
      local['p' + 2 * k] = [cent[k][0] - 42, cent[k][1] - 8]; local['p' + (2 * k + 1)] = [cent[k][0] + 42, cent[k][1] + 14];
      for (let j = 0; j < 8; j++) { const id = 'c' + (k * 8 + j), a = j / 8 * Math.PI * 2 + k, rr = j % 2 ? 150 : 108; local[id] = [Math.round(cent[k][0] + rr * Math.cos(a)), Math.round(cent[k][1] + rr * Math.sin(a))]; home[id] = 'p' + (2 * k + (j % 2)); }
    }
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const long = [...Array(6).keys()].map(i => { let best = null, bd = 0; for (let j = 0; j < 24; j++) { if ((i + j) % 3) continue; const d = dist(scatter['p' + i], scatter['c' + j]); if (d > bd) { bd = d; best = 'c' + j; } } return ['p' + i, best]; });
    return { ids, scatter, trust, local, home, long, cent };
  })();
  U.net = NET;
  const netHTML = (layout = 'scatter') => {
    const L = NET[layout], lines = (g, arr) => arr.map(([a, b]) => `<line class="lk ${g}" data-a="${a}" data-b="${b}"/>`).join('');
    const trustL = [...Array(16).keys()].map(i => ['p0', 'c' + i]), localL = Object.entries(NET.home).map(([c, p]) => [p, c]);
    return `<svg class="net-lines" viewBox="0 0 1920 1080">${lines('g-long', NET.long)}${lines('g-trust', trustL)}${lines('g-local', localL)}</svg>` +
      NET.cent.map((c, i) => `<div class="u-cl" data-k="${i}" style="left:${c[0]}px;top:${c[1]}px"><span>Mahalle</span></div>`).join('') +
      NET.ids.map(id => `<div class="nd ${id[0] === 'p' ? 'p' : 'c'}" data-id="${id}" data-shared="n-${id}" style="left:${L[id][0]}px;top:${L[id][1]}px">${id[0] === 'c' ? ic('star', 'u-star') : ''}</div>`).join('');
  };
  const pos = (root, id) => { const e = $(root, `.nd[data-id="${id}"]`); return [parseFloat(gsap.getProperty(e, 'left')), parseFloat(gsap.getProperty(e, 'top'))]; };
  const upLines = root => $$(root, '.lk').forEach(l => { const a = pos(root, l.dataset.a), b = pos(root, l.dataset.b); l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); });
  const moveNodes = (root, layout, o = {}) => {
    const t = TL({ onUpdate: () => upLines(root), onComplete: () => upLines(root) }), L = NET[layout];
    NET.ids.forEach(id => { if (L[id]) t.to($(root, `.nd[data-id="${id}"]`), { left: L[id][0], top: L[id][1], duration: o.dur || 1.6, ease: 'power3.inOut' }, 0); });
    return t;
  };
  const netInit = (root, withNodes = true) => {
    upLines(root); gs($$(root, '.lk'), { opacity: 0 }); gs($$(root, '.u-cl'), { opacity: 0, xPercent: -50, yPercent: -50, scale: .9 }); gs($$(root, '.u-star'), { opacity: 0, scale: .4 });
    if (withNodes) gs($$(root, '.nd'), { opacity: 0, scale: .2 });
  };

  /* ---------------- 1) PROLOG: açılış + kurucu ekip tek kamera dünyası ---------------- */
  C.prologue = c => ({
    html: `<div class="sc pro"><div class="pro-glow"></div>
      <div class="grp g-uber">${ic('car-front', 'pro-ic')}<svg class="mark uber" viewBox="0 7.4 24 9.2">${S.uber || ''}</svg></div>
      <div class="grp g-air">${ic('house', 'pro-ic')}<svg class="mark air" viewBox="0 0 24 24">${S.airbnb || ''}</svg></div>
      <div class="pro-row"><svg class="pro-kitchen" viewBox="0 0 24 24"><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><g transform="translate(6.48 8.9) scale(.46)" style="stroke-width:4.35"><path d="M2 12h20"/><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="m4 8 16-4"/><path d="m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8"/></g></svg><div class="pro-ttl">ŞEF - Ev Yemekleri</div></div>
      <div class="pro-world">
        <div class="pro-logo" data-shared="logo"><img src="assets/sef-logo.png" alt="ŞEF"></div>
        <h1 class="stitle tm-title">${c.title}</h1>
        ${c.people.map((p, i) => `<div class="tm-p" style="left:${150 + i * 570}px">${p.portrait ? `<img class="tm-av" src="${p.portrait}">` : `<div class="tm-av ghost"><b>${p.init}</b><span class="internal-t">portre bekleniyor</span></div>`}<div class="tm-name">${p.name}</div><div class="tm-role">${p.role}</div><ul>${p.tags.map(t => `<li>${t}</li>`).join('')}</ul></div>`).join('')}
        <div class="tm-trio">${c.trio.map((w, i) => `<div class="tm-word" data-cx="${310 + i * 650}" style="left:${50 + i * 650}px">${w}</div>`).join('')}</div>
      </div></div>`,
    beats: [
      { id: 'uber', trigger: 'click', steps: [step('pro.uber')] },
      { id: 'airbnb', trigger: 'auto', afterSec: 2.0, steps: [step('pro.airbnb')] },
      { id: 'blank', trigger: 'auto', afterSec: 3.0, steps: [step('pro.blank')] },
      beat('sef', 'pro.sef'), beat('team', 'pro.team'),
      beat('f0', 'pro.focus', {}, { i: 0 }), beat('f1', 'pro.focus', {}, { i: 1 }), beat('f2', 'pro.focus', {}, { i: 2 }), beat('unite', 'pro.unite')]
  });
  U.init['pro.uber'] = root => {
    gs($$(root, '.grp'), { xPercent: -50, yPercent: -50, opacity: 0 }); gs($(root, '.pro-glow'), { xPercent: -50, yPercent: -50, opacity: 0 });
    gs($(root, '.pro-world'), { transformOrigin: '1740px 150px', scale: 340 / 120, x: -780, y: 320 });
    gs($(root, '.pro-logo'), { opacity: 0 }); gs($(root, '.pro-row'), { opacity: 0 }); gs($$(root, '.tm-title,.tm-p,.tm-trio'), { opacity: 0 }); gs($$(root, '.tm-word'), { opacity: 0 });
  };
  U.fx['pro.uber'] = root => enter($(root, '.g-uber'));
  U.fx['pro.airbnb'] = root => { const t = TL(); t.add(exit($(root, '.g-uber')), 0).add(enter($(root, '.g-air'), .2), 0); return t; };
  U.fx['pro.blank'] = root => exit($(root, '.g-air'));
  U.fx['pro.sef'] = root => TL()
    .fromTo($(root, '.pro-logo'), { opacity: 0, scale: .9, y: 6 }, { opacity: 1, scale: 1, y: 0, duration: 1.1, ease: 'expo.out' }, 0)
    .fromTo($(root, '.pro-glow'), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
    .fromTo($(root, '.pro-row'), { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: .9, ease: 'expo.out' }, .3);
  U.fx['pro.team'] = root => TL()
    .to($(root, '.pro-world'), { scale: 1, x: 0, y: 0, duration: 1.7, ease: 'power3.inOut' }, 0)
    .to($(root, '.pro-row'), { opacity: 0, y: 30, duration: .6, ease: 'power2.in' }, 0)
    .to($(root, '.pro-glow'), { opacity: 0, duration: 1.1 }, 0)
    .fromTo($$(root, '.tm-title,.tm-p'), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1.0, ease: 'cinema' }, .6);
  U.fx['pro.focus'] = (root, r) => { const t = TL(); $$(root, '.tm-p').forEach((p, i) => t.to(p, { scale: i === r.i ? 1.06 : 1, opacity: i === r.i ? 1 : .45, duration: .6, ease: 'power2.out' }, 0)); return t; };
  U.fx['pro.unite'] = root => {
    const t = TL(), ws = $$(root, '.tm-word');
    t.to($$(root, '.tm-p'), { opacity: 0, y: 24, scale: 1, duration: .6, ease: 'power2.in' }, 0).to($(root, '.tm-title'), { opacity: 0, duration: .4 }, 0)
      .set($(root, '.tm-trio'), { opacity: 1 }, .45).fromTo(ws, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: .8, ease: 'cinema', stagger: .2 }, .5)
      .to(ws, { x: (i, el) => 1740 - (+el.dataset.cx), y: -400, scale: .35, opacity: 0, duration: 1.1, ease: 'power3.in', stagger: .08 }, 2.2)
      .to($(root, '.pro-logo'), { scale: 1.28, duration: .3, yoyo: true, repeat: 1, ease: 'power2.out' }, 3.15);
    return t;
  };

  /* ---------------- 2) PROBLEM ---------------- */
  C.problem = c => ({
    html: `<div class="sc pb">${netHTML('scatter')}${logo()}
      <div class="pb-text">${c.lines.map((l, i) => `<div class="pb-l l${i + 1}${i === 2 ? ' em' : ''}">${l}</div>`).join('')}</div>
      <div class="pb-pains"><div class="pn p-pr"><div class="pn-h">${c.producer.h}</div>${c.producer.items.map(x => `<div class="pn-i">${x}</div>`).join('')}</div><div class="pn p-cs"><div class="pn-h">${c.consumer.h}</div>${c.consumer.items.map(x => `<div class="pn-i">${x}</div>`).join('')}</div></div>
      <div class="pb-close">${c.close}</div>${src(c)}</div>`,
    beats: [beat('uretim', 'pb.prod'), beat('talep', 'pb.cons'), beat('organize', 'pb.mess'), beat('pains', 'pb.pains'), beat('close', 'pb.close')]
  });
  U.init['pb.prod'] = root => { netInit(root); gs($$(root, '.pb-l,.pn,.pb-close'), { opacity: 0 }); };
  U.fx['pb.prod'] = root => TL().fromTo($(root, '.pb-l.l1'), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1, ease: 'cinema' }, 0)
    .to($$(root, '.nd.p'), { opacity: 1, scale: 1, duration: .8, ease: 'back.out(1.6)', stagger: .12 }, .2);
  U.fx['pb.cons'] = root => TL().fromTo($(root, '.pb-l.l2'), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1, ease: 'cinema' }, 0)
    .to($$(root, '.nd.c'), { opacity: 1, scale: 1, duration: .6, ease: 'back.out(1.4)', stagger: .04 }, .1);
  U.fx['pb.mess'] = root => {
    const linked = new Set(NET.long.map(x => x[1])), t = TL();
    t.fromTo($(root, '.pb-l.l3'), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1, ease: 'cinema' }, 0)
      .to($$(root, '.lk.g-long'), { opacity: .7, duration: .8, stagger: .15 }, .3)
      .to($$(root, '.nd.c').filter(e => !linked.has(e.dataset.id)), { opacity: .28, duration: .9 }, 1.2);
    return t;
  };
  U.fx['pb.pains'] = root => TL().to($$(root, '.pb-l'), { opacity: 0, y: -24, duration: .5, ease: 'power2.in', stagger: .06 }, 0)
    .fromTo($$(root, '.pn'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .25 }, .5);
  U.fx['pb.close'] = root => TL().to($$(root, '.pn'), { opacity: .35, duration: .6 }, 0).fromTo($(root, '.pb-close'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'cinema' }, .2);

  /* ---------------- 3) ÇÖZÜM ---------------- */
  C.solution = c => ({
    html: `<div class="sc sl">${netHTML('scatter')}${logo()}
      <div class="sl-t t1"><div class="kicker">${c.kicker}</div><h1 class="sl-h1">${c.title}</h1><div class="sl-sub">${c.words.map(w => `<span>${w}</span>`).join('')}</div></div>
      <div class="sl-t t2"><h2 class="sl-h2">${c.t2.h}</h2><div class="sl-p">${c.t2.sub}</div></div>
      <div class="sl-t t3"><h2 class="sl-h2">${c.t3.h}</h2><div class="sl-p">${c.t3.sub}</div></div>
      <div class="sl-t t4"><div class="kicker">${c.t4.kicker}</div><h2 class="sl-h2">${c.t4.h}</h2></div>
      <div class="sl-t t5"><h2 class="sl-h2">${c.t5.h}</h2><div class="sl-slogan">${c.t5.slogan}</div></div>
      <div class="fl5"><svg class="fl5-line" viewBox="0 0 80 700"><path d="M40 50V640"/></svg>${c.t4.steps.map((s, i) => `<div class="fl-i${i === c.t4.steps.length - 1 ? ' last' : ''}" style="top:${i * 118}px"><div class="fl-ic">${ic(s.icon)}</div><div class="fl-tx">${s.label}</div></div>`).join('')}</div>
      <div class="cyc"><svg class="cyc-svg" viewBox="0 0 640 640"><circle class="cyc-c" cx="320" cy="320" r="236"/><path id="cycp" d="M320 84A236 236 0 1 1 319.9 84" fill="none" stroke="none"/><circle class="cyc-dot" r="12" cx="320" cy="84"/></svg>${c.t5.cycle.map((s, i) => `<div class="cy-i cy${i}"><div class="fl-ic">${ic(s.icon)}</div><div class="cy-tx">${s.label}</div></div>`).join('')}</div>
      <div class="sl-note">${c.note || ''}</div>${src(c)}</div>`,
    beats: [beat('title', 'sl.title'), beat('trust', 'sl.trust'), beat('local', 'sl.local'), beat('women', 'sl.women'), beat('loop', 'sl.loop')]
  });
  U.init['sl.title'] = root => { netInit(root, false); gs($$(root, '.sl-t'), { opacity: 0 }); gs($$(root, '.fl5,.cyc,.sl-note'), { opacity: 0 }); gs($$(root, '.nd'), { opacity: .22 }); gs($$(root, '.fl-i,.cy-i'), { opacity: 0 }); };
  U.fx['sl.title'] = root => TL().fromTo($(root, '.t1'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: 'cinema' }, 0).fromTo($$(root, '.sl-sub span'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .7, stagger: .18 }, .9);
  U.fx['sl.trust'] = root => {
    const t = TL(), keep = new Set(['p0', ...[...Array(16).keys()].map(i => 'c' + i)]);
    t.add(swap(root, '.t1', '.t2'), 0);
    t.to($$(root, '.nd').filter(e => !keep.has(e.dataset.id)), { opacity: 0, duration: .6 }, 0)
      .to($$(root, '.nd').filter(e => keep.has(e.dataset.id)), { opacity: 1, scale: 1, duration: .5 }, 0)
      .add(moveNodes(root, 'trust', { dur: 1.7 }), .2)
      .to($$(root, '.lk.g-trust'), { opacity: .5, duration: .7, stagger: .05 }, 1.5)
      .to($$(root, '.u-star'), { opacity: 1, scale: 1, duration: .5, ease: 'back.out(2)', stagger: .06 }, 1.9)
      .fromTo($(root, '.sl-note'), { opacity: 0 }, { opacity: 1, duration: .6 }, 2.2);
    return t;
  };
  U.fx['sl.local'] = root => {
    const t = TL();
    t.add(swap(root, '.t2', '.t3'), 0).to($(root, '.sl-note'), { opacity: 0, duration: .3 }, 0)
      .to($$(root, '.lk.g-trust'), { opacity: 0, duration: .5 }, 0).to($$(root, '.u-star'), { opacity: 0, scale: .4, duration: .4 }, 0)
      .to($$(root, '.nd'), { opacity: 1, scale: 1, duration: .6 }, 0)
      .add(moveNodes(root, 'local', { dur: 1.9 }), .3)
      .to($$(root, '.u-cl'), { opacity: 1, scale: 1, duration: .9, ease: 'cinema', stagger: .15 }, 1.6)
      .to($$(root, '.lk.g-local'), { opacity: .55, duration: .7, stagger: .02 }, 1.8);
    return t;
  };
  U.fx['sl.women'] = root => {
    const t = TL();
    t.add(swap(root, '.t3', '.t4'), 0)
      .to($$(root, '.nd,.lk,.u-cl'), { opacity: 0, duration: .8 }, 0)
      .set($(root, '.fl5'), { opacity: 1 }, .3)
      .fromTo($(root, '.fl5-line path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 2.3, ease: 'power1.inOut' }, .5)
      .fromTo($$(root, '.fl-i'), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .8, ease: 'cinema', stagger: .38 }, .5);
    return t;
  };
  U.fx['sl.loop'] = root => {
    const t = TL();
    t.add(swap(root, '.t4', '.t5'), 0).to($(root, '.fl5'), { opacity: 0, duration: .6 }, 0)
      .set($(root, '.cyc'), { opacity: 1 }, .3)
      .fromTo($$(root, '.cy-i'), { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .8, ease: 'back.out(1.4)', stagger: .22 }, .5)
      .fromTo($(root, '.cyc-c'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.6, ease: 'power1.inOut' }, .5)
      .fromTo($(root, '.cyc-dot'), { opacity: 0 }, { opacity: 1, duration: .3 }, 1.8)
      .to($(root, '.cyc-dot'), { motionPath: { path: $(root, '#cycp'), align: $(root, '#cycp'), alignOrigin: [.5, .5] }, duration: 2.6, ease: 'none' }, 1.9);
    return t;
  };

  /* ---------------- 4) DEMO ---------------- */
  C.demo = c => ({
    html: `<div class="sc dm">${logo()}<div class="dm-kick">${c.kicker}</div><div class="dm-cap" id="dmcap"></div><div class="dm-final">${c.finalTitle}</div>
      <div class="dm-bar"><i></i></div>
      <div class="dm-phone"><div class="dm-screen">${c.videoSrc ? `<video src="${c.videoSrc}" ${c.poster ? `poster="${c.poster}"` : ''} playsinline preload="auto"></video>` : `<div class="dm-wait"><div class="dm-wait-t">ÇEKİM BEKLENİYOR</div><div class="dm-wait-s">${c.waitNote || ''}</div></div>`}</div></div>
      <div class="dm-hint">Boşluk: videoyu başlat · V: duraklat/devam · B: baştan</div>${tag(c.internal)}${src(c)}</div>`,
    beats: [beat('show', 'dm.show'), beat('play', 'dm.play', {}, { cues: c.cues, dur: c.duration || 40 })]
  });
  U.init['dm.show'] = root => { gs($$(root, '.dm-phone,.dm-kick,.dm-cap,.dm-bar,.dm-hint'), { opacity: 0 }); gs($(root, '.dm-final'), { opacity: 0 }); };
  U.fx['dm.show'] = root => TL().fromTo($(root, '.dm-phone'), { opacity: 0, y: 70, rotate: 3 }, { opacity: 1, y: 0, rotate: 0, duration: 1.4, ease: 'cinema' }, 0)
    .fromTo($$(root, '.dm-kick,.dm-hint'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, .5);
  U.fx['dm.play'] = (root, r) => {
    const v = $(root, 'video'), cap = $(root, '.dm-cap'), bar = $(root, '.dm-bar i'), cues = r.cues || [];
    const setCue = tm => { let cur = null; cues.forEach(q => { if (tm >= q.t) cur = q; }); const txt = cur ? cur.text : ''; if (cap.dataset.t !== txt) { cap.dataset.t = txt; gsap.killTweensOf(cap); cap.textContent = txt; gsap.fromTo(cap, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, ease: 'cinema' }); } bar.style.width = Math.min(100, tm / r.dur * 100) + '%'; };
    gs($(root, '.dm-bar'), { opacity: 1 });
    if (v) { v.muted = false; v.currentTime = 0; const pr = v.play(); if (pr && pr.catch) pr.catch(() => { v.muted = true; v.play().catch(() => 0); }); v.ontimeupdate = () => setCue(v.currentTime); v.onended = () => gsap.to($(root, '.dm-final'), { opacity: 1, duration: .8 }); return TL(); }
    const o = { t: 0 }; return gsap.to(o, { t: r.dur, duration: r.dur, ease: 'none', onUpdate: () => setCue(o.t), onComplete: () => gsap.to($(root, '.dm-final'), { opacity: 1, duration: .8 }) });
  };

  /* ---------------- 5) PAZAR ---------------- */
  C.market = c => ({
    html: `<div class="sc mk">${logo()}
      <h1 class="stitle mk-h h1">${c.h1}</h1><h1 class="stitle mk-h h2">${c.h2}</h1><h1 class="stitle mk-h h3">${c.h3}</h1><h1 class="stitle mk-h h4">${c.h4}</h1>
      <div class="mk-p p1"><div class="mk-hero"><div class="mk-big u-cnt" data-value="${c.p1.value}"></div><div class="mk-bl">${c.p1.label}</div></div>
        <div class="mk-side">${c.p1.stats.map(s => `<div class="mk-s"><div class="mk-sv">${s.numeric ? `<span class="u-cnt" data-value="${s.value}"></span>` : s.value}</div><div class="mk-sl">${s.label}</div></div>`).join('')}</div></div>
      <div class="mk-p p2"><div class="mk-seg"><div class="mk-kick">${c.p2.kicker}</div>${c.p2.lines.map(l => `<div class="mk-line">${l}</div>`).join('')}</div>
        <div class="mk-side">${c.p2.stats.map(s => `<div class="mk-s"><div class="mk-sv">${s.value}</div><div class="mk-sl">${s.label}</div></div>`).join('')}</div></div>
      <div class="mk-p p3"><div class="mk-rings">${c.p3.rings.map((r, i) => `<div class="mk-ring r${i}" style="--d:${640 - i * 210}px"><span>${r.name}</span></div>`).join('')}</div>
        <div class="mk-calc">${c.p3.rows.map((r, i) => `<div class="mk-c c${i}"><div class="mk-cv">${r.v}</div><div class="mk-cn">${r.n}</div><div class="mk-cf">${r.f}</div></div>`).join('')}</div></div>
      <div class="mk-p p4">${c.p4.items.map(x => `<div class="mk-why"><div class="mk-wv">${x.v}</div><div class="mk-wl">${x.l}</div></div>`).join('')}</div>
      ${tag(c.internal)}${src(c)}</div>`,
    beats: [
      { id: 'arz', trigger: 'click', steps: [step('mk.p', 0, { n: 1 }), { p: 'counter', t: '.p1 .u-cnt', at: .9, o: { duration: 1.8, stagger: .2 } }] },
      beat('talep', 'mk.p', {}, { n: 2 }), beat('boyut', 'mk.p', {}, { n: 3 }), beat('simdi', 'mk.p', {}, { n: 4 })]
  });
  U.init['mk.p'] = root => { gs($$(root, '.mk-h,.mk-p'), { opacity: 0 }); };
  U.fx['mk.p'] = (root, r) => {
    const n = r.n, t = TL(), pv = n - 1;
    if (pv) t.to($$(root, `.mk-h.h${pv},.p${pv}`), { opacity: 0, y: -26, duration: .5, ease: 'power2.in' }, 0);
    t.set($$(root, `.mk-h.h${n},.p${n}`), { opacity: 1, y: 0 }, .45).fromTo($(root, `.mk-h.h${n}`), { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'cinema' }, .45);
    t.fromTo($$(root, `.p${n} > *`), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .18 }, .7);
    if (n === 2) t.fromTo($$(root, '.p2 .mk-line,.p2 .mk-s'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8, ease: 'cinema', stagger: .22 }, .9);
    if (n === 3) { gs($$(root, '.mk-ring'), { opacity: 0, scale: .9 }); t.to($$(root, '.mk-ring'), { opacity: 1, scale: 1, duration: .9, ease: 'cinema', stagger: .4 }, .7).fromTo($$(root, '.mk-c'), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .8, ease: 'cinema', stagger: .5 }, 1.0); }
    if (n === 4) t.fromTo($$(root, '.mk-why'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .3 }, .9);
    return t;
  };

  /* ---------------- 6) İŞ VE GELİR MODELİ ---------------- */
  C.model = c => ({
    html: `<div class="sc md">${logo()}<h1 class="stitle md-h">${c.title}</h1><div class="md-sub">${c.sub}</div>
      <div class="md-flow">
        <div class="md-row r1"><div class="md-head"><div class="md-lab">${c.r1.label}</div><div class="md-amt">${c.r1.amount}</div></div><div class="md-bar"><div class="md-seg a"><span>${c.r1.a}</span></div><div class="md-seg b"><span>${c.r1.b}</span></div></div></div>
        <div class="md-row r2"><div class="md-head"><div class="md-lab">${c.r2.label}</div><div class="md-amt red">${c.r2.amount}</div></div><div class="md-bar"><div class="md-seg c"><span>${c.r2.a}</span></div><div class="md-seg d"><span>${c.r2.b}</span></div></div></div>
      </div>
      <div class="md-hz">${c.hz.map((h, i) => `<div class="md-h${i}"><div class="md-hk">${h.k}</div><div class="md-ht">${h.t}</div><div class="md-hn">${h.n}</div></div>`).join('')}</div>
      <div class="md-note">${c.note}</div>${src(c)}</div>`,
    beats: [beat('sepet', 'md.sepet'), beat('bolus', 'md.bolus'), beat('katki', 'md.katki'), beat('gelecek', 'md.gelecek')]
  });
  U.init['md.sepet'] = root => { gs($$(root, '.md-row,.md-hz > *,.md-note,.md-sub'), { opacity: 0 }); gs($$(root, '.md-seg'), { transformOrigin: '0 50%' }); gs($(root, '.md-seg.a'), { flexBasis: '100%' }); gs($(root, '.md-seg.b'), { flexBasis: '0%', opacity: 0 }); gs($(root, '.md-seg.c'), { flexBasis: '6.5%' }); gs($(root, '.md-seg.d'), { flexBasis: '93.5%' }); gs($$(root, '.md-seg span'), { opacity: 0 }); gs($$(root, '.r2 .md-seg'), { scaleX: 0 }); };
  U.fx['md.sepet'] = root => TL().fromTo($(root, '.md-sub'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .8 }, 0).fromTo($(root, '.r1'), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, .2).fromTo($(root, '.md-seg.a'), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'cinema' }, .35);
  U.fx['md.bolus'] = root => TL().set($(root, '.md-seg.b'), { opacity: 1 }, 0).to($(root, '.md-seg.a'), { flexBasis: '90%', duration: 1.1, ease: 'power3.inOut' }, 0).to($(root, '.md-seg.b'), { flexBasis: '10%', duration: 1.1, ease: 'power3.inOut' }, 0).to($$(root, '.r1 .md-seg span'), { opacity: 1, duration: .6, stagger: .15 }, .9);
  U.fx['md.katki'] = root => TL().fromTo($(root, '.r2'), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, 0).to($$(root, '.r2 .md-seg'), { scaleX: 1, duration: 1.0, ease: 'cinema', stagger: .15 }, .3).to($$(root, '.r2 .md-seg span'), { opacity: 1, duration: .6, stagger: .15 }, 1.0).fromTo($(root, '.md-note'), { opacity: 0 }, { opacity: 1, duration: .6 }, 1.3);
  U.fx['md.gelecek'] = root => TL().to($(root, '.md-flow'), { opacity: 0, y: -30, duration: .6, ease: 'power2.inOut' }, 0).to([$(root, '.md-sub'), $(root, '.md-note')], { opacity: 0, duration: .4 }, 0).fromTo($$(root, '.md-hz > *'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .3 }, .5);

  /* ---------------- 7) REKABET ---------------- */
  C.matrix = c => {
    const cell = v => { const k = v[0], n = v.slice(1); return `<div class="mx-c k${k}">${k === 'v' ? ic('check', 'mx-ic') : k === 'p' ? '<i class="mx-half"></i>' : k === 'a' ? '<i class="mx-ann"></i>' : '<b>?</b>'}${n ? `<small>${n}</small>` : ''}</div>`; };
    return {
      html: `<div class="sc mx">${logo()}<h1 class="stitle mx-h">${c.title}</h1><div class="mx-sub">${c.sub}</div>
        <div class="mx-t" style="--n:${c.cols.length}"><div class="mx-r head"><div></div>${c.cols.map((x, i) => `<div class="mx-cell hd${i === 0 ? ' us' : ''}">${x}</div>`).join('')}</div>
        ${c.rows.map(r => `<div class="mx-r"><div class="mx-k">${r.k}</div>${r.v.map((v, i) => `<div class="mx-cell${i === 0 ? ' us' : ''}">${cell(v)}</div>`).join('')}</div>`).join('')}</div>
        <div class="mx-leg">${c.legend.map(l => `<span><i class="mxlg ${l.k}"></i>${l.t}</span>`).join('')}</div>
        <div class="mx-g"><div class="mx-gh">${c.global.h}</div><div class="mx-gl">${c.global.items.map(x => `<span>${x}</span>`).join('')}</div></div>
        <div class="mx-bf"><div class="mx-b now"><b>${c.today.k}</b>${c.today.t}</div><div class="mx-b next"><b>${c.future.k}</b>${c.future.t}</div></div>${src(c)}</div>`,
      beats: [beat('tablo', 'mx.table'), beat('global', 'mx.global'), beat('bugun', 'mx.bf')]
    };
  };
  U.init['mx.table'] = root => { gs($$(root, '.mx-h,.mx-sub,.mx-r,.mx-leg,.mx-g,.mx-bf'), { opacity: 0 }); };
  U.fx['mx.table'] = root => TL().fromTo($$(root, '.mx-h,.mx-sub'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .15 }, 0).fromTo($$(root, '.mx-r'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .7, ease: 'cinema', stagger: .1 }, .4).to($(root, '.mx-leg'), { opacity: 1, duration: .6 }, 1.3);
  U.fx['mx.global'] = root => TL().to($$(root, '.mx-t,.mx-leg,.mx-sub'), { opacity: 0, duration: .5 }, 0).to($(root, '.mx-g'), { opacity: 1, duration: .8 }, .4).fromTo($$(root, '.mx-gl span'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .6, stagger: .12 }, .6);
  U.fx['mx.bf'] = root => TL().to($(root, '.mx-bf'), { opacity: 1, duration: .8 }, 0).fromTo($$(root, '.mx-b'), { y: 30 }, { y: 0, duration: .9, ease: 'cinema', stagger: .25 }, 0);

  /* ---------------- 8) TEKNOLOJİ ---------------- */
  C.tech = c => ({
    html: `<div class="sc tc">${logo()}<h1 class="stitle tc-h">${c.title}</h1>
      <div class="tc-stack">${c.layers.map((l, i) => `<div class="tc-l l${i}"><div class="tc-n">${l.n}</div><div class="tc-m"><div class="tc-t">${l.t}</div><div class="tc-d">${l.d}</div></div><div class="tc-s ${l.k}">${l.s}</div></div>`).join('')}</div>
      <div class="tc-trl"><div class="tc-trl-h">${c.trl.h}</div><div class="tc-bars">${Array.from({ length: 9 }, (_, i) => `<div class="tc-bc${i + 1 === c.trl.current ? ' cur' : ''}${i + 1 === c.trl.target ? ' tgt' : ''}"><div class="tc-bb" style="height:${40 + i * 24}px"></div><div class="tc-bn">${i + 1}</div></div>`).join('')}</div><div class="tc-trl-n">${c.trl.note}</div></div>
      <div class="tc-stk">${c.stack}</div>${tag(c.internal)}${src(c)}</div>`,
    beats: [beat('katman', 'tc.layers'), beat('durum', 'tc.status'), beat('ths', 'tc.trl')]
  });
  U.init['tc.layers'] = root => { gs($$(root, '.tc-l,.tc-trl,.tc-stk,.tc-s'), { opacity: 0 }); gs($$(root, '.tc-bb'), { scaleY: 0, transformOrigin: '50% 100%' }); gs($$(root, '.tc-bn'), { opacity: 0 }); };
  U.fx['tc.layers'] = root => TL().fromTo($$(root, '.tc-l'), { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 1.0, ease: 'cinema', stagger: .4 }, 0);
  U.fx['tc.status'] = root => TL().fromTo($$(root, '.tc-s'), { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .6, ease: 'back.out(1.5)', stagger: .22 }, 0).to($(root, '.tc-stk'), { opacity: 1, duration: .6 }, .6);
  U.fx['tc.trl'] = root => TL().to($$(root, '.tc-l,.tc-s'), { opacity: 0, duration: .5 }, 0).to($(root, '.tc-trl'), { opacity: 1, duration: .5 }, .2).to($$(root, '.tc-bb'), { scaleY: 1, duration: 1.0, ease: 'cinema', stagger: .08 }, .3).to($$(root, '.tc-bn'), { opacity: 1, duration: .4, stagger: .08 }, .5);

  /* ---------------- 9) BÜYÜME + FİNANS + YATIRIM ---------------- */
  C.growth = c => {
    const mx = Math.max(...c.series), bw = 60, gap = 24;
    return {
      html: `<div class="sc gw">${logo()}<h1 class="stitle gw-h g1">${c.h1}</h1><h1 class="stitle gw-h g2">${c.h2}</h1><h1 class="stitle gw-h g3">${c.h3}</h1>
        <div class="gw-p q1"><div class="gw-road"><svg class="gw-rl" viewBox="0 0 1620 40"><path d="M0 20H1620"/></svg>${c.steps.map((s, i) => `<div class="gw-st" style="left:${i * 420}px"><div class="gw-dot"></div><div class="gw-w">${s.when}</div><div class="gw-t">${s.title}</div><div class="gw-d">${s.d}</div></div>`).join('')}</div></div>
        <div class="gw-p q2"><div class="gw-chart"><svg viewBox="0 0 ${12 * (bw + gap)} 420" class="gw-svg">${c.series.map((v, i) => `<rect class="gw-bar${i === 11 ? ' last' : ''}" x="${i * (bw + gap)}" y="${420 - v / mx * 400}" width="${bw}" height="${v / mx * 400}" rx="8"/>`).join('')}</svg><div class="gw-ax">${Array.from({ length: 12 }, (_, i) => `<span>${i + 1}</span>`).join('')}</div><div class="gw-ay">${c.axis}</div></div>
          <div class="gw-kpis">${c.kpis.map(k => `<div class="gw-k"><div class="gw-kv">${k.v}</div><div class="gw-kl">${k.l}</div></div>`).join('')}</div><div class="gw-badge">${c.badge}</div></div>
        <div class="gw-p q3"><div class="gw-uses">${c.uses.map(u => `<div class="gw-u"><div class="fl-ic">${ic(u.icon)}</div><div class="gw-ut">${u.t}</div></div>`).join('')}</div><div class="gw-ask">${c.ask}</div></div>
        ${tag(c.internal)}${src(c)}</div>`,
      beats: [beat('yol', 'gw.n', {}, { n: 1 }), beat('proj', 'gw.n', {}, { n: 2 }), beat('kullanim', 'gw.n', {}, { n: 3 })]
    };
  };
  U.init['gw.n'] = root => { gs($$(root, '.gw-h,.gw-p'), { opacity: 0 }); gs($$(root, '.gw-bar'), { scaleY: 0, transformOrigin: '50% 100%' }); gs($$(root, '.gw-ax,.gw-ay,.gw-badge'), { opacity: 0 }); gs($$(root, '.gw-k'), { opacity: 0 }); };
  U.fx['gw.n'] = (root, r) => {
    const n = r.n, t = TL();
    if (n > 1) t.to($$(root, `.gw-h.g${n - 1},.q${n - 1}`), { opacity: 0, y: -26, duration: .5, ease: 'power2.in' }, 0);
    t.set($$(root, `.gw-h.g${n},.q${n}`), { opacity: 1, y: 0 }, .45).fromTo($(root, `.gw-h.g${n}`), { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, .45);
    if (n === 1) t.fromTo($(root, '.gw-rl path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.6, ease: 'power1.inOut' }, .7).fromTo($$(root, '.gw-st'), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .4 }, .8);
    if (n === 2) t.to($$(root, '.gw-ax,.gw-ay'), { opacity: 1, duration: .5 }, .6).to($$(root, '.gw-bar'), { scaleY: 1, duration: .9, ease: 'cinema', stagger: .1 }, .7).fromTo($$(root, '.gw-k'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .8, stagger: .2, ease: 'cinema' }, 1.2).to($(root, '.gw-badge'), { opacity: 1, duration: .6 }, 1.9);
    if (n === 3) t.fromTo($$(root, '.gw-u'), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: .8, ease: 'cinema', stagger: .15 }, .8).fromTo($(root, '.gw-ask'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8 }, 1.9);
    return t;
  };

  /* ---------------- 10) MENTÖRLER ---------------- */
  C.mentors = c => ({
    html: `<div class="sc mt">${logo()}<h1 class="stitle mt-h">${c.title}</h1>
      <div class="mt-row">${c.people.map(p => `<div class="mt-p"><div class="mt-ph">${p.portrait ? `<img src="${p.portrait}" alt="${p.name}">` : `<b>${p.init}</b>`}</div><div class="mt-tx"><div class="mt-n">${p.name}</div><div class="mt-r">${p.role}</div><div class="mt-x">${p.expertise}</div><ul>${p.facts.map(f => `<li>${f}</li>`).join('')}</ul></div></div>`).join('')}</div>
      <div class="mt-note">${c.note}</div>${tag(c.internal)}${src(c)}</div>`,
    beats: [beat('in', 'mt.in')]
  });
  U.init['mt.in'] = root => { gs($$(root, '.mt-h,.mt-p,.mt-note'), { opacity: 0 }); };
  U.fx['mt.in'] = root => TL().fromTo($(root, '.mt-h'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, 0).fromTo($$(root, '.mt-p'), { opacity: 0, y: 50, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'cinema', stagger: .25 }, .25).to($(root, '.mt-note'), { opacity: 1, duration: .6 }, 1.3);

  /* ---------------- 11) KAPANIŞ ---------------- */
  C.closing = c => ({
    html: `<div class="sc cl"><div class="cl-glow"></div><img class="cl-logo" data-shared="logo" src="assets/sef-logo.png" alt="ŞEF"><div class="cl-h">${c.title}</div><div class="cl-v">${c.vision}</div>
      <div class="cl-thx"><div class="cl-t">${c.thanks}</div><div class="cl-s">${c.slogan}</div></div></div>`,
    beats: [beat('title', 'cl.title'), beat('thanks', 'cl.thanks')]
  });
  U.init['cl.title'] = root => { gs($(root, '.cl-glow'), { xPercent: -50, yPercent: -50, opacity: 0 }); gs($$(root, '.cl-h,.cl-v,.cl-thx'), { opacity: 0 }); };
  U.fx['cl.title'] = root => TL().fromTo($(root, '.cl-glow'), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: 1.8, ease: 'power2.out' }, 0).fromTo($(root, '.cl-h'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: 'cinema' }, .2).fromTo($(root, '.cl-v'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, ease: 'cinema' }, 1.0);
  U.fx['cl.thanks'] = root => TL().to($$(root, '.cl-h,.cl-v'), { opacity: 0, y: -30, duration: .6, ease: 'power2.in' }, 0).fromTo($(root, '.cl-thx'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'cinema' }, .5);

  /* ---------------- EK: yoğun metin/tablo sayfası ---------------- */
  C.appendix = c => ({
    html: `<div class="sc ap">${logo()}<div class="ap-k">${c.kicker || 'EK'}</div><h1 class="ap-h">${c.title}</h1>
      <div class="ap-cols" style="--n:${c.cols.length}">${c.cols.map(k => `<div class="ap-c"><div class="ap-ch">${k.h}</div>${(k.lines || []).map(l => `<div class="ap-l">${l}</div>`).join('')}${k.table ? `<table class="ap-t"><thead><tr>${k.table.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${k.table.rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}</div>`).join('')}</div>${src(c)}</div>`,
    beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'fadeUp', t: '.ap-c', o: { stagger: .15 } }] }]
  });
})();
