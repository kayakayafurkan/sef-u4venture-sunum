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
      <div class="grp g-air">${ic('house', 'pro-ic')}<svg class="mark air" viewBox="0 0 24 24">${S.airbnb || ''}</svg><div class="pro-name">airbnb</div></div>
      <div class="pro-sef"><img class="pro-mark" src="assets/sef-mark-white.png" alt="ŞEF"><div class="pro-ttl">ŞEF</div></div>
      <div class="pro-world">
        <div class="pro-logo" data-shared="logo"><img src="assets/sef-logo.png" alt="ŞEF"></div>
        <h1 class="stitle tm-title">${c.title}</h1>
        ${c.people.map((p, i) => `<div class="tm-p" style="left:${150 + i * 570}px">${p.portrait ? `<img class="tm-av" src="${p.portrait}">` : `<div class="tm-av ghost"><b>${p.init}</b></div>`}<div class="tm-name">${p.name}</div><div class="tm-role">${p.role}</div><ul>${p.tags.map(t => `<li>${t}</li>`).join('')}</ul></div>`).join('')}
      </div></div>`,
    beats: [
      { id: 'uber', trigger: 'click', steps: [step('pro.uber')] },
      { id: 'airbnb', trigger: 'auto', afterSec: 2.0, steps: [step('pro.airbnb')] },
      beat('sef', 'pro.sef'), beat('team', 'pro.team'),
      beat('f0', 'pro.focus', {}, { i: 0 }), beat('f1', 'pro.focus', {}, { i: 1 }), beat('f2', 'pro.focus', {}, { i: 2 })]
  });
  U.init['pro.uber'] = root => {
    gs($$(root, '.grp'), { xPercent: -50, yPercent: -50, opacity: 0 }); gs($(root, '.pro-glow'), { xPercent: -50, yPercent: -50, opacity: 0 });
    gs($(root, '.pro-sef'), { opacity: 0 }); gs($(root, '.pro-logo'), { opacity: 0 }); gs($$(root, '.tm-title,.tm-p'), { opacity: 0 });
  };
  U.fx['pro.uber'] = root => enter($(root, '.g-uber'));
  U.fx['pro.airbnb'] = root => { const t = TL(); t.add(exit($(root, '.g-uber')), 0).add(enter($(root, '.g-air'), .2), 0); return t; };
  U.fx['pro.sef'] = root => TL()
    .add(exit($(root, '.g-air')), 0)
    .fromTo($(root, '.pro-glow'), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' }, 0)
    .fromTo($(root, '.pro-sef'), { opacity: 0, scale: .92, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: 1.1, ease: 'expo.out' }, .35);
  U.fx['pro.team'] = root => {
    const t = TL(), av = $$(root, '.tm-av'), tx = $$(root, '.tm-name,.tm-role,.tm-p li');
    t.to($(root, '.pro-sef'), { y: -170, scale: .55, duration: 1.4, ease: 'power3.inOut' }, 0)
      .to($(root, '.pro-glow'), { opacity: 0, duration: 1.4 }, 0)
      .fromTo($(root, '.tm-title'), { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 1.0, ease: 'cinema' }, .7)
      .set($$(root, '.tm-p'), { opacity: 1 }, .7)
      .fromTo(tx, { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 1.0, ease: 'cinema', stagger: .03 }, .9)
      .to($(root, '.pro-sef'), { opacity: 0, duration: .6, ease: 'power2.in' }, 1.9)
      .fromTo($(root, '.pro-logo'), { opacity: 0 }, { opacity: 1, duration: .8 }, 2.0)
      .fromTo(av, { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, duration: .9, ease: 'cinema', stagger: .15 }, 2.3);
    return t;
  };
  U.fx['pro.focus'] = (root, r) => { const t = TL(); $$(root, '.tm-p').forEach((p, i) => t.to(p, { scale: i === r.i ? 1.06 : 1, opacity: i === r.i ? 1 : .45, duration: .6, ease: 'power2.out' }, 0)); return t; };

  /* ---------------- 2) PROBLEM ---------------- */
  const PV_HOME = '<svg viewBox="0 0 64 64"><path d="M8 30 L32 9 L56 30 M14 26 V54 H50 V26 M26 54 V38 H38 V54"/></svg>', PV_USER = '<svg viewBox="0 0 64 64"><circle cx="32" cy="22" r="11"/><path d="M10 56 C10 40 54 40 54 56"/></svg>';
  const PV_NW = ['<svg viewBox="0 0 64 64"><circle cx="22" cy="24" r="9"/><circle cx="44" cy="26" r="7"/><path d="M6 54 C6 38 38 38 38 54 M38 52 C40 42 58 42 58 52"/></svg>', '<svg viewBox="0 0 64 64"><rect x="9" y="9" width="46" height="46" rx="14"/><circle cx="32" cy="32" r="11"/><circle cx="46" cy="18" r="2.5"/></svg>', '<svg viewBox="0 0 64 64"><path d="M32 8 C18 8 8 18 8 31 C8 37 10 42 13 46 L9 57 L21 53 C24 55 28 56 32 56 C46 56 56 45 56 31 C56 18 46 8 32 8 Z"/><path d="M23 24 C23 34 31 42 41 42 L43 37 L37 34 L34 37 C30 35 28 33 27 29 L30 26 L27 20 Z"/></svg>'];
  C.problem = c => ({
    html: `<div class="sc pb">${netHTML('scatter')}${logo()}
      <div class="pb-text">${c.lines.map((l, i) => `<div class="pb-l l${i + 1}${i === 2 ? ' em' : ''}">${l}</div>`).join('')}</div>
      <div class="pb-pains">${[['p-pr', c.producer, PV_HOME], ['p-cs', c.consumer, PV_USER]].map(([k, g, ico]) => `<div class="pn ${k}"><div class="pv-top"><div class="pv-c">${ico}</div><div class="pn-h">${g.h}</div></div>${g.items.map(x => `<div class="pn-i"><i></i>${x}</div>`).join('')}</div>`).join('')}
        <svg class="pv-link" viewBox="0 0 1920 1080"><path class="pv-a" d="M730,182 L905,182"/><path class="pv-b" d="M1190,182 L1015,182"/><g class="pv-x"><circle cx="960" cy="182" r="32"/><path d="M947,169 L973,195 M973,169 L947,195"/></g></svg></div>
      <div class="pb-now"><div class="nw-h">${c.now.h}</div><div class="nw-row">${c.now.items.map((x, i) => `<div class="nw-c nw${i}"><div class="nw-ic">${PV_NW[i]}</div><div class="nw-t">${x}</div></div>`).join('')}</div><div class="nw-dot">?</div></div>
      <div class="pb-close">${c.close}</div>
      ${c.evidence ? `<div class="pb-ev"><div class="ev-k">${c.evidence.label}</div><div class="ev-row">${c.evidence.imgs.map(i => `<div class="ev-c"><img src="${i}" alt=""></div>`).join('')}</div><div class="ev-n">${c.evidence.note}</div></div>` : ''}${src(c)}</div>`,
    beats: [{ id: 'uretim', trigger: 'auto', afterSec: 0.4, steps: [step('pb.prod')] }, beat('talep', 'pb.cons'), beat('organize', 'pb.mess'), beat('pains', 'pb.pains'), beat('simdi', 'pb.now'),
      ...(c.evidence ? [beat('ulasim', 'pb.end')] : [])]
  });
  U.init['pb.prod'] = root => { netInit(root); gs($$(root, '.pb-l,.pn,.pb-now,.pb-close,.pv-link,.nw-h,.nw-c,.nw-dot,.pb-ev'), { opacity: 0 }); $$(root, '.pv-a,.pv-b').forEach(e => { e.style.strokeDasharray = 175; e.style.strokeDashoffset = 175; }); };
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
  U.fx['pb.pains'] = root => {
    const t = TL();
    t.to($$(root, '.pb-l'), { opacity: 0, y: -24, duration: .5, ease: 'power2.in', stagger: .06 }, 0).to($$(root, '.nd,.lk'), { opacity: 0, duration: .6 }, 0)
      .fromTo($$(root, '.pn'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .8, ease: 'cinema', stagger: .2 }, .5)
      .fromTo($$(root, '.pv-c'), { scale: 0 }, { scale: 1, duration: .7, ease: 'back.out(2)', stagger: .2 }, .6)
      .set($(root, '.pv-link'), { opacity: 1 }, .9)
      .fromTo($$(root, '.pv-a,.pv-b'), { strokeDashoffset: 175 }, { strokeDashoffset: 0, duration: .9, ease: 'power2.out' }, 1.0);
    $$(root, '.p-pr .pn-i').forEach((e, i) => t.fromTo(e, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: .6, ease: 'cinema' }, 1.0 + i * .2));
    $$(root, '.p-cs .pn-i').forEach((e, i) => t.fromTo(e, { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: .6, ease: 'cinema' }, 1.1 + i * .2));
    t.fromTo($(root, '.pv-x'), { opacity: 0, scale: .3, svgOrigin: '960 182' }, { opacity: 1, scale: 1, duration: .4 }, 1.9);
    return t;
  };
  U.fx['pb.now'] = root => {
    const t = TL(), cs = $$(root, '.nw-c'), d = $(root, '.nw-dot'), hop = (c, T) => {
      const i = cs.indexOf(c);
      t.to(d, { x: 150 + i * 560 + 500 - 44, y: 694, duration: .45, ease: 'power2.inOut' }, T)
        .to(c, { borderColor: '#e42a38', duration: .3 }, T + .4);
    };
    t.set($(root, '.pb-now'), { opacity: 1 }, 0)
      .fromTo($(root, '.nw-h'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8, ease: 'cinema' }, 0)
      .fromTo(cs, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .7, ease: 'cinema', stagger: .15 }, .4)
      .set(d, { opacity: 1, x: 100, y: 640 }, 1.1);
    hop(cs[0], 1.2); hop(cs[2], 1.75); hop(cs[1], 2.3);
    t.to(d, { opacity: 0, scale: .4, duration: .4 }, 2.9);
    if ($(root, '.pb-ev')) evIn(root, t, 3.2);
    else t.fromTo($(root, '.pb-close'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, 3.1);
    return t;
  };
  const evIn = (root, t, T) => {
    const cs = $$(root, '.ev-c');
    t.to($(root, '.pb-pains'), { opacity: 0, y: -30, duration: .6, ease: 'power2.in' }, T)
      .to($$(root, '.nw-c:not(.nw1)'), { opacity: .35, duration: .6 }, T)
      .set($(root, '.pb-ev'), { opacity: 1 }, T + .3)
      .fromTo($(root, '.ev-k'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .7, ease: 'cinema' }, T + .4)
      .fromTo(cs, { opacity: 0, y: 70, rotate: (i) => (i - 1.5) * 2.2, scale: .94 }, { opacity: 1, y: 0, rotate: (i) => (i - 1.5) * 1.2, scale: 1, duration: 1.0, ease: 'cinema', stagger: .22 }, T + .6)
      .to(cs, { scale: 1.035, duration: 4, ease: 'sine.inOut', stagger: .1 }, T + 1.8)
      .fromTo($(root, '.ev-n'), { opacity: 0 }, { opacity: 1, duration: .7 }, T + 1.8);
  };
  U.fx['pb.end'] = root => {
    const t = TL();
    t.to([$(root, '.pb-ev'), $(root, '.pb-now')], { y: -260, opacity: 0, duration: .9, ease: 'power2.in' }, 0)
      .set($(root, '.pb-close'), { top: 440, width: 1500, fontSize: 68, fontWeight: 600, color: '#f1f1f1', lineHeight: 1.15 }, .6)
      .fromTo($(root, '.pb-close'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, ease: 'cinema' }, .7);
    return t;
  };
  ['pb.prod', 'pb.cons', 'pb.mess', 'pb.pains', 'pb.now'].forEach(k => { const f = U.fx[k]; U.fx[k] = root => f(root).timeScale(1.7); });

  /* ---------------- 3) ÇÖZÜM ---------------- */
  C.solution = c => ({
    html: `<div class="sc sl">${netHTML('scatter')}${logo()}
      <div class="sl-t t1"><div class="kicker">${c.kicker}</div><h1 class="sl-h1">${c.title}</h1><div class="sl-sub">${c.words.map(w => `<span>${w}</span>`).join('')}</div></div>
      <div class="sl-t t2"><h2 class="sl-h2">${c.t2.h}</h2><div class="sl-p">${c.t2.sub}</div></div>
      <div class="sl-t t3"><h2 class="sl-h2">${c.t3.h}</h2><div class="sl-p">${c.t3.sub}</div></div>
      <div class="sl-t t4"><div class="kicker">${c.t4.kicker}</div><h2 class="sl-h2">${c.t4.h.replace(/hak ettiği değeri/, '<span class="hl">$&</span>')}</h2></div>
      <div class="wx"><svg viewBox="0 0 560 640"><defs><radialGradient id="wvg"><stop offset="0" stop-color="#ff5a66"/><stop offset="1" stop-color="#e42a38" stop-opacity=".25"/></radialGradient><radialGradient id="wvh"><stop offset="0" stop-color="#ff4b59" stop-opacity=".55"/><stop offset="1" stop-color="#e42a38" stop-opacity="0"/></radialGradient><linearGradient id="wvt" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e42a38"/><stop offset="1" stop-color="#ff8a93"/></linearGradient></defs>
        <circle class="wv-halo" cx="280" cy="360" r="300" fill="url(#wvh)"/>
        <circle class="wv-fill" cx="280" cy="360" r="146" fill="url(#wvg)"/><circle class="wv-rim" cx="280" cy="360" r="150"/><circle class="wv-in" cx="280" cy="360" r="104"/>
        ${[-160, -132, -104, -76, -48, -20].map((d, i) => { const r = d * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), x1 = 280 + 214 * c, y1 = 360 + 214 * n, x2 = 280 + 158 * c, y2 = 360 + 158 * n, k = i % 2 ? 26 : -26; return `<g class="wv-h wv-h${i}" transform="translate(${280 + 255 * c},${360 + 255 * n})"><path d="M-24,6 L0,-22 L24,6 V30 H-24 Z M-7,30 V14 H7 V30"/><rect class="wv-win" x="-7" y="14" width="14" height="16" rx="2"/></g><path class="wv-t wv-t${i}" d="M${x1},${y1} Q${(x1 + x2) / 2 - n * k},${(y1 + y2) / 2 + c * k} ${x2},${y2}"/><circle class="wv-p wv-p${i}" r="7" cx="${x1}" cy="${y1}"/>`; }).join('')}
        <g class="wv-tul"><path class="wv-stem" d="M280,420 V458"/><path class="wv-pt wv-pt0" d="M280,422 C236,414 224,368 232,328 C262,340 278,378 280,422 Z"/><path class="wv-pt wv-pt1" d="M280,422 C324,414 336,368 328,328 C298,340 282,378 280,422 Z"/><path class="wv-pt wv-pt2" d="M280,424 C250,388 248,336 280,292 C312,336 310,388 280,424 Z"/></g>
        <circle class="wv-w wv-w0" cx="280" cy="360" r="150"/><circle class="wv-w wv-w1" cx="280" cy="360" r="150"/></svg></div>
      ${c.t4.stats ? `<div class="sl-w"><div class="sl-wi"><b>${c.t4.stats.a.v}</b><span>${c.t4.stats.a.l}</span></div><div class="sl-wi r"><b>${c.t4.stats.b.v}</b><span>${c.t4.stats.b.l}</span></div><div class="sl-wl">${c.t4.stats.line}</div></div>` : ''}
      <div class="fl5"><svg class="fl5-line" viewBox="0 0 80 700"><path d="M40 50V640"/></svg>${c.t4.steps.map((s, i) => `<div class="fl-i${i === c.t4.steps.length - 1 ? ' last' : ''}" style="top:${i * 118}px"><div class="fl-ic">${ic(s.icon)}</div><div class="fl-tx">${s.label}</div></div>`).join('')}</div>
      <div class="sl-note">${c.note || ''}</div>${c.t3.note ? `<div class="sl-note sl-n3">${c.t3.note}</div>` : ''}${src(c)}</div>`,
    beats: [beat('title', 'sl.title', { trigger: 'auto', afterSec: .4 }), beat('trust', 'sl.trust'), beat('local', 'sl.local'), beat('women', 'sl.women')]
  });
  U.init['sl.title'] = root => { netInit(root, false); gs($$(root, '.sl-t'), { opacity: 0 }); gs($$(root, '.sl-w'), { opacity: 0 }); gs($$(root, '.fl5,.cyc,.sl-note'), { opacity: 0 }); gs($$(root, '.wx'), { opacity: 0 }); gs($$(root, '.wv-h,.wv-t,.wv-p,.wv-w,.wv-win,.wv-pt,.wv-stem,.wv-halo,.wv-rim'), { opacity: 0 }); gs($$(root, '.sl .t4 .hl'), { color: '#f1f1f1' }); gs($(root, '.wv-fill'), { opacity: .08 }); gs($$(root, '.nd'), { opacity: .22 }); gs($$(root, '.fl-i,.cy-i'), { opacity: 0 }); };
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
      .to($$(root, '.lk.g-local'), { opacity: .55, duration: .7, stagger: .02 }, 1.8)
      .fromTo($$(root, '.sl-n3'), { opacity: 0 }, { opacity: 1, duration: .7 }, 2.4);
    return t;
  };
  U.fx['sl.women'] = root => {
    const t = TL();
    t.add(swap(root, '.t3', '.t4'), 0)
      .to($$(root, '.sl-n3'), { opacity: 0, duration: .3 }, 0)
      .to($$(root, '.nd,.lk,.u-cl'), { opacity: 0, duration: .8 }, 0)
      .set($(root, '.fl5'), { opacity: 1 }, .3)
      .fromTo($(root, '.fl5-line path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 2.3, ease: 'power1.inOut' }, .5)
      .fromTo($$(root, '.fl-i'), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .8, ease: 'cinema', stagger: .38 }, .5);
    const hs = $$(root, '.wv-h'), ts = $$(root, '.wv-t'), ps = $$(root, '.wv-p'), wins = $$(root, '.wv-win'), fill = $(root, '.wv-fill'), ws = $$(root, '.wv-w'), pts = $$(root, '.wv-pt'), stem = $(root, '.wv-stem'), halo = $(root, '.wv-halo'), hl = $(root, '.sl .t4 .hl');
    t.set($(root, '.wx'), { opacity: 1 }, .6)
      .fromTo($(root, '.wv-rim'), { opacity: 1, drawSVG: '0%' }, { drawSVG: '100%', duration: 1.2, ease: 'power2.inOut' }, .7);
    hs.forEach((h, i) => {
      const T = 1.0 + i * .55, p = ps[i], path = ts[i], len = path.getTotalLength(), o = { v: 0 };
      t.fromTo(h, { opacity: 0, scale: .5, transformOrigin: '50% 100%' }, { opacity: 1, scale: 1, duration: .6, ease: 'back.out(2)' }, T)
        .to(wins[i], { opacity: 1, duration: .5, ease: 'power2.out' }, T + .35)
        .fromTo(path, { opacity: .85, drawSVG: '0%' }, { drawSVG: '100%', duration: .7, ease: 'power2.inOut' }, T + .5)
        .set(p, { opacity: 1 }, T + .5)
        .to(o, { v: 1, duration: .7, ease: 'power2.inOut', onUpdate: () => { const q = path.getPointAtLength(o.v * len); p.setAttribute('cx', q.x); p.setAttribute('cy', q.y); } }, T + .5)
        .set(p, { opacity: 0 }, T + 1.2)
        .to(fill, { opacity: .15 + (i + 1) * .1, duration: .5 }, T + 1.2)
        .to(path, { opacity: .45, duration: .6 }, T + 1.3);
    });
    const B = 1.0 + 5 * .55 + 1.5;
    t.to($(root, '.wv-rim'), { stroke: '#fff', duration: .8 }, B)
      .to(halo, { opacity: 1, duration: 1.6, ease: 'power2.out' }, B)
      .fromTo(pts, { opacity: 1, drawSVG: '0%' }, { drawSVG: '100%', duration: .9, ease: 'power2.inOut', stagger: .18 }, B + .1)
      .fromTo(stem, { opacity: 1, drawSVG: '0%' }, { drawSVG: '100%', duration: .5, ease: 'power2.out' }, B + .05)
      .to(pts, { fill: 'url(#wvt)', duration: .9, stagger: .12 }, B + .9)
      .fromTo($(root, '.wv-tul'), { scale: .86, svgOrigin: '280 420' }, { scale: 1, duration: 1.3, ease: 'back.out(1.5)' }, B + .5)
      .to(fill, { opacity: .85, duration: .9 }, B + .6)
      .to(hl, { color: '#ff4b59', duration: 1.1, ease: 'power2.out' }, B + .8)
      .to(halo, { scale: 1.06, svgOrigin: '280 360', duration: 1.2, yoyo: true, repeat: 1, ease: 'sine.inOut' }, B + 1.6);
    t.fromTo($$(root, '.sl-w'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.0, ease: 'cinema' }, B + 1.2);
    ws.forEach((w, i) => t.fromTo(w, { opacity: .9, attr: { r: 150 } }, { opacity: 0, attr: { r: 330 }, duration: 1.7, ease: 'power2.out' }, B + .6 + i * .5));
    return t;
  };
  ['sl.trust', 'sl.local', 'sl.women'].forEach(k => { const f = U.fx[k]; U.fx[k] = root => f(root).timeScale(1.6); });

  /* ---------------- 4) DEMO ---------------- */
  C.demo = c => ({
    html: `<div class="sc dm">${logo()}<div class="dm-kick">${c.kicker}</div><div class="dm-cap" id="dmcap"></div><div class="dm-final">${c.finalTitle}</div>
      <div class="dm-bar"><i></i></div>
      <div class="dm-phone"><div class="dm-screen">${c.videoSrc ? `<video src="${c.videoSrc}" ${c.poster ? `poster="${c.poster}"` : ''} playsinline preload="metadata"></video>` : `<div class="dm-wait"><div class="dm-wait-t">ÇEKİM BEKLENİYOR</div><div class="dm-wait-s">${c.waitNote || ''}</div></div>`}</div></div>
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
  C.market = c => {
    const p2 = c.p2.chart
      ? `<div class="mk-p p2"><div class="pz-chart"><div class="pz-ct">${c.p2.chart.title}</div>
          <div class="pz-bw">${c.p2.chart.bars.map(b => `<div class="pz-b"><div class="pz-bv">${b.v.toLocaleString('tr-TR')}</div><div class="pz-bc" style="--h:${Math.round(b.v / Math.max(...c.p2.chart.bars.map(x => x.v)) * 250)}px"></div><div class="pz-by">${b.y}</div></div>`).join('')}</div>
          <div class="pz-cg"><b>${c.p2.chart.big}</b><span>${c.p2.chart.sub}</span></div>
          <div class="pz-hl">${c.p2.health}</div></div>
        <div class="pz-rows"><div class="pz-ln"></div>${c.p2.rows.map((r, i) => `<div class="pz-r${i === c.p2.rows.length - 1 ? ' som' : ''}"><div class="pz-rt"><span class="pz-tg">${r.tag}</span><span class="pz-v">${r.v}</span></div><div class="pz-n">${r.n}</div><div class="pz-f">${r.f}</div></div>`).join('')}<div class="pz-as">${c.p2.assume}</div></div></div>`
      : `<div class="mk-p p2"><div class="mk-rings">${c.p2.rings.map((r, i) => `<div class="mk-ring r${i}" style="--d:${640 - i * 210}px"><span>${r.name}</span></div>`).join('')}</div>
        <div class="mk-calc">${c.p2.rows.map((r, i) => `<div class="mk-c c${i}"><div class="mk-cv">${r.v}</div><div class="mk-cn">${r.n}</div><div class="mk-cf">${r.f}</div></div>`).join('')}</div></div>`;
    const sp = c.p1.split ? `<div class="mk-sp"><div class="mk-spt">${c.p1.split.title}</div><div class="mk-spb"><div class="a" style="flex:${c.p1.split.a.v}"></div><div class="b" style="flex:${c.p1.split.b.v}"></div></div><div class="mk-spr"><div class="a" style="flex:${c.p1.split.a.v}"><b>${c.p1.split.a.t}</b><span>${c.p1.split.a.l}</span></div><div class="b" style="flex:${c.p1.split.b.v}"><b>${c.p1.split.b.t}</b><span>${c.p1.split.b.l}</span></div></div></div>` : '';
    return {
      html: `<div class="sc mk">${logo()}
      <h1 class="stitle mk-h h1">${c.h1}</h1><h1 class="stitle mk-h h2">${c.h2}</h1>
      <div class="mk-p p1"><div class="mk-hero"><div class="mk-big u-cnt" data-value="${c.p1.value}"></div><div class="mk-bl">${c.p1.label}</div></div>
        <div class="mk-side">${c.p1.stats.map(s => `<div class="mk-s"><div class="mk-sv">${s.numeric ? `<span class="u-cnt" data-value="${s.value}"></span>` : s.value}</div><div class="mk-sl">${s.label}</div></div>`).join('')}${sp}</div>
        <div class="mk-tl">${c.p1.timeline.map(x => `<div class="mk-tp"><b>${x.d}</b><span>${x.t}</span></div>`).join('')}</div>
        ${c.p1.ref ? `<div class="mk-ref">${c.p1.ref}</div>` : ''}</div>
      ${p2}
      ${tag(c.internal)}${src(c)}</div>`,
      beats: [
        { id: 'uretici', trigger: 'auto', afterSec: .4, steps: [step('mk.p', 0, { n: 1 }), { p: 'counter', t: '.p1 .u-cnt', at: .9, o: { duration: 1.6, stagger: .2 } }] },
        beat('pazar', 'mk.p', {}, { n: 2 })]
    };
  };
  U.init['mk.p'] = root => { gs($$(root, '.mk-h,.mk-p'), { opacity: 0 }); };
  U.fx['mk.p'] = (root, r) => {
    const n = r.n, t = TL(), pv = n - 1;
    if (pv) t.to($$(root, `.mk-h.h${pv},.p${pv}`), { opacity: 0, y: -26, duration: .5, ease: 'power2.in' }, 0);
    t.set($$(root, `.mk-h.h${n},.p${n}`), { opacity: 1, y: 0 }, .45).fromTo($(root, `.mk-h.h${n}`), { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: .9, ease: 'cinema' }, .45);
    t.fromTo($$(root, `.p${n} > *`), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .18 }, .7);
    if (n === 1 && $(root, '.mk-spb')) t.fromTo($$(root, '.mk-spb > div'), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'cinema', transformOrigin: '0 50%', stagger: .15 }, 1.6).fromTo($$(root, '.mk-spr > div'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .7, ease: 'cinema', stagger: .15 }, 2.0);
    if (n === 2 && $(root, '.pz-chart')) {
      t.fromTo($$(root, '.pz-bc'), { scaleY: 0 }, { scaleY: 1, duration: .9, ease: 'cinema', stagger: .22, transformOrigin: '50% 100%' }, 1.0)
        .fromTo($$(root, '.pz-bv'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .5, stagger: .22 }, 1.5)
        .fromTo($(root, '.pz-cg'), { opacity: 0, scale: .9, transformOrigin: '0 50%' }, { opacity: 1, scale: 1, duration: .8, ease: 'back.out(1.6)' }, 2.5)
        .fromTo($(root, '.pz-ln'), { scaleY: 0 }, { scaleY: 1, duration: 1.8, ease: 'power2.inOut', transformOrigin: '50% 0' }, 1.6)
        .fromTo($$(root, '.pz-r'), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .8, ease: 'cinema', stagger: .7 }, 2.0)
        .fromTo($(root, '.pz-hl'), { opacity: 0 }, { opacity: 1, duration: .8 }, 3.4)
        .fromTo($(root, '.pz-as'), { opacity: 0 }, { opacity: 1, duration: .8 }, 4.4);
    } else if (n === 2) { gs($$(root, '.mk-ring'), { opacity: 0, scale: .9 }); t.to($$(root, '.mk-ring'), { opacity: 1, scale: 1, duration: .9, ease: 'cinema', stagger: .4 }, .7).fromTo($$(root, '.mk-c'), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .8, ease: 'cinema', stagger: .5 }, 1.0); }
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
  /* ---------------- 6b) GELİR KAYNAKLARI ---------------- */
  C.revenue = c => ({
    html: `<div class="sc rv">${logo()}<h1 class="stitle rv-h">${c.title}</h1>
      <div class="rv-grid">${c.streams.map((s, i) => `<div class="rv-c${i === 0 ? ' main' : ''}"><div class="fl-ic">${ic(s.icon)}</div><div class="rv-t">${s.t}</div><div class="rv-n">${s.n}</div></div>`).join('')}</div>
      <div class="md-note rv-n2">${c.note2}</div>${src(c)}</div>`,
    beats: [beat('kaynaklar', 'rv.grid', { trigger: 'auto', afterSec: .4 })]
  });
  U.init['rv.grid'] = root => { gs($$(root, '.rv-c,.rv-n2'), { opacity: 0 }); };
  U.fx['rv.grid'] = root => TL().fromTo($$(root, '.rv-c'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .2 }, .2).to($(root, '.rv-n2'), { opacity: 1, duration: .6 }, 1.6);

  /* ---------------- 7) REKABET ---------------- */
  C.matrix = c => {
    const cell = v => { const k = v[0], n = v.slice(1); return `<div class="mx-c k${k}">${k === 'v' ? ic('check', 'mx-ic') : k === 'p' ? '<i class="mx-half"></i>' : k === 'a' ? '<i class="mx-ann"></i>' : '<b>?</b>'}${n ? `<small>${n}</small>` : ''}</div>`; };
    return {
      html: `<div class="sc mx">${logo()}<h1 class="stitle mx-h">${c.title}</h1>
        <div class="mx-t" style="--n:${c.cols.length}"><div class="mx-r head"><div></div>${c.cols.map((x, i) => `<div class="mx-cell hd${i === 0 ? ' us' : ''}">${x}</div>`).join('')}</div>
        ${c.rows.map(r => `<div class="mx-r"><div class="mx-k">${r.k}</div>${r.v.map((v, i) => `<div class="mx-cell${i === 0 ? ' us' : ''}">${cell(v)}</div>`).join('')}</div>`).join('')}</div>
        <div class="mx-leg">${c.legend.map(l => `<span><i class="mxlg ${l.k}"></i>${l.t}</span>`).join('')}</div>
        <div class="mx-g"><div class="mx-gh">${c.global.h}</div><div class="mx-gl">${c.global.items.map(x => `<span>${x}</span>`).join('')}</div></div>${src(c)}</div>`,
      beats: [beat('tablo', 'mx.table', { trigger: 'auto', afterSec: .4 })]
    };
  };
  U.init['mx.table'] = root => { gs($$(root, '.mx-h,.mx-r,.mx-leg,.mx-g'), { opacity: 0 }); };
  U.fx['mx.table'] = root => TL().fromTo($(root, '.mx-h'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, 0).fromTo($$(root, '.mx-r'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .7, ease: 'cinema', stagger: .1 }, 0).to($(root, '.mx-leg'), { opacity: 1, duration: .6 }, .9).to($(root, '.mx-g'), { opacity: 1, duration: .8 }, 1.2);

  /* ---------------- 8) TEKNOLOJİ ---------------- */
  C.tech = c => ({
    html: `<div class="sc ag">${logo()}<div class="ag-k">${c.kicker}</div><h1 class="stitle ag-h">${c.title}</h1>
      <div class="ag-card"><div class="ag-ck">${c.card.k}</div><div class="ag-big">${c.card.v}</div><div class="ag-cl">${c.card.l}</div><div class="ag-cs">${c.card.s}</div><div class="ag-cok">${c.card.ok}</div></div>
      <div class="ag-list"><div class="ag-lh">${c.listH}</div>${c.items.map((x, i) => `<div class="ag-i"><div class="ag-n">${i + 1}</div><div class="ag-t">${x.t}</div>${x.badge ? `<div class="ag-b">${x.badge}</div>` : ''}</div>`).join('')}</div>
      ${tag(c.internal)}${src(c)}</div>`,
    beats: [beat('arge', 'tc.layers', { trigger: 'auto', afterSec: .4 })]
  });
  U.init['tc.layers'] = root => { gs($$(root, '.ag-k,.ag-h,.ag-card,.ag-lh,.ag-i'), { opacity: 0 }); };
  U.fx['tc.layers'] = root => TL().fromTo($$(root, '.ag-k,.ag-h'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .1 }, 0)
    .fromTo($(root, '.ag-card'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: 'cinema' }, .4)
    .to($(root, '.ag-lh'), { opacity: 1, duration: .6 }, .9)
    .fromTo($$(root, '.ag-i'), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .8, ease: 'cinema', stagger: .3 }, 1.1);

  /* ---------------- 8b) AR-GE: KAZANÇ + PLATFORM ---------------- */
  C.argeEarn = c => ({
    html: `<div class="sc ae">${logo()}<div class="ae-k">${c.kicker}</div><h1 class="stitle ae-h">${c.title}</h1><div class="ae-sub">${c.sub}</div>
      <div class="ae-c ae-l"><div class="ae-ck">${c.left.k}</div><div class="ae-big">${c.left.v}</div><div class="ae-cl">${c.left.l}</div><div class="ae-cs">${c.left.s}</div></div>
      <div class="ae-m"><div class="ae-mh">${c.mid.h}</div>${c.mid.rows.map(r => `<div class="ae-r"><div class="ae-rt">${r.a}<i>≠</i>${r.b}</div><div class="ae-rd">${r.d}</div></div>`).join('')}</div>
      <div class="ae-c ae-g"><div class="ae-ck">${c.goal.k}</div><div class="ae-big">${c.goal.v}</div><div class="ae-cl">${c.goal.l}</div><div class="ae-cs">${c.goal.s}</div></div>
      <div class="ae-msg">${c.msg.replace(/(sürdürülebilir bir iş kurar)/, '<em>$1</em>')}</div>${src(c)}</div>`,
    beats: [beat('kazanc', 'ae.in', { trigger: 'auto', afterSec: .4 }), beat('mesaj', 'ae.msg')]
  });
  U.init['ae.in'] = root => { gs($$(root, '.ae-k,.ae-h,.ae-sub,.ae-c,.ae-mh,.ae-r,.ae-msg'), { opacity: 0 }); };
  U.fx['ae.in'] = root => {
    const t = TL(), big = $$(root, '.ae-big'), cnt = { v: 0 };
    t.fromTo($$(root, '.ae-k,.ae-h,.ae-sub'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .12 }, 0)
      .fromTo($(root, '.ae-l'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: 'cinema' }, .6)
      .to($(root, '.ae-mh'), { opacity: 1, duration: .6 }, 1.2)
      .fromTo($$(root, '.ae-r'), { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: .8, ease: 'cinema', stagger: .35 }, 1.4)
      .fromTo($(root, '.ae-g'), { opacity: 0, y: 40, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'cinema' }, 2.7)
      .fromTo($(root, '.ae-g .ae-big'), { scale: 1.2, transformOrigin: '0 60%' }, { scale: 1, duration: 1, ease: 'power3.out' }, 2.9);
    return t;
  };
  U.init['ae.msg'] = () => {};
  U.fx['ae.msg'] = root => TL().fromTo($(root, '.ae-msg'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, 0)
    .fromTo($(root, '.ae-msg em'), { color: '#f1f1f1' }, { color: '#ff4b59', duration: .9, ease: 'power2.out' }, .8)
    .fromTo($(root, '.ae-msg em'), { textShadow: '0 0 0 rgba(228,42,56,0)' }, { textShadow: '0 0 30px rgba(228,42,56,.9)', duration: .8, yoyo: true, repeat: 1 }, .8);

  const APN = [{ x: 150, y: 400, ex: 670, ey: 485 }, { x: 150, y: 640, ex: 670, ey: 725 }, { x: 1250, y: 400, ex: 1250, ey: 485 }, { x: 1250, y: 640, ex: 1250, ey: 725 }, { x: 710, y: 860, ex: 960, ey: 860 }];
  C.argePlatform = c => ({
    html: `<div class="sc ap">${logo()}<div class="ae-k">${c.kicker}</div><h1 class="stitle ae-h">${c.title}</h1>
      <svg class="ap-svg" viewBox="0 0 1920 1080">${APN.map((p, i) => `<line class="ap-l ap-l${i}" x1="960" y1="600" x2="${p.ex}" y2="${p.ey}"/>`).join('')}${APN.map((p, i) => `<circle class="ap-d ap-d${i}" r="8" cx="960" cy="600"/>`).join('')}</svg>
      <div class="ap-h ap-hl">${c.leftH}</div><div class="ap-h ap-hr">${c.rightH}</div>
      <div class="ap-lb">${c.center}</div><div class="ap-core"><img src="assets/sef-logo.png" alt="ŞEF"></div>
      ${c.nodes.map((n, i) => `<div class="ap-n${i === 0 ? ' dash' : ''}" style="left:${APN[i].x}px;top:${APN[i].y}px"><div class="ap-nk">${n.k}</div><div class="ap-nt">${n.t}</div><div class="ap-nx">${n.d}</div></div>`).join('')}${src(c)}</div>`,
    beats: [beat('cekirdek', 'ap.core', { trigger: 'auto', afterSec: .4 }), beat('dallar', 'ap.nodes')]
  });
  U.init['ap.core'] = root => {
    gs($$(root, '.ae-k,.ae-h,.ap-h,.ap-lb,.ap-core,.ap-n,.ap-l,.ap-d'), { opacity: 0 });
    $$(root, '.ap-l').forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  };
  U.fx['ap.core'] = root => TL().fromTo($$(root, '.ae-k,.ae-h'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .1 }, 0)
    .fromTo($(root, '.ap-core'), { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .9, ease: 'back.out(1.8)' }, .5)
    .fromTo($(root, '.ap-lb'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .6 }, .9);
  U.init['ap.nodes'] = () => {};
  U.fx['ap.nodes'] = root => {
    const t = TL(), ls = $$(root, '.ap-l'), ds = $$(root, '.ap-d'), ns = $$(root, '.ap-n');
    t.to($$(root, '.ap-h'), { opacity: 1, duration: .6, stagger: .15 }, 0);
    APN.forEach((p, i) => {
      const T = .2 + i * .35;
      t.to(ls[i], { opacity: 1, strokeDashoffset: 0, duration: .7, ease: 'power2.out' }, T)
        .fromTo(ns[i], { opacity: 0, y: 24, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: 'cinema' }, T + .3)
        .fromTo(ds[i], { opacity: 1, attr: { cx: 960, cy: 600 } }, { attr: { cx: p.ex, cy: p.ey }, duration: 1.0, repeat: 2, ease: 'power1.in' }, T + .3)
        .set(ds[i], { opacity: 0 }, T + 3.3);
    });
    return t;
  };

  /* ---------------- 9) BÜYÜME + FİNANS + YATIRIM ---------------- */
  C.growth = c => ({
    html: `<div class="sc gw">${logo()}<h1 class="stitle gw-h g1">${c.h1}</h1><h1 class="stitle gw-h g2">${c.h3}</h1>
      <div class="gw-p q1"><div class="gx-big"><div class="gx-num"><span class="gx-a">${c.hero.a}</span><span class="gx-b">${c.hero.b}</span></div><div class="gx-cap">${c.hero.l}</div></div>
        <svg class="gx-svg" viewBox="0 0 1620 640"><path class="gx-p1" d="M40,500 C175,500 175,470 310,470 S445,430 580,430 S715,380 850,380 S975,300 1110,300"/><path class="gx-p2" d="M1110,300 C1230,300 1250,130 1370,130"/><circle class="gx-ball" r="11"/></svg>
        ${c.road.map((r, i) => `<div class="gx-n gx-n${i}${r.now ? ' now' : ''}${i === c.road.length - 1 ? ' dst' : ''}" style="left:${[40, 310, 580, 850, 1110, 1370][i]}px;top:${[500, 470, 430, 380, 300, 130][i]}px"><div class="gx-nd"></div><div class="gx-lb"><div class="gx-w">${r.w}</div><div class="gx-t">${r.t}</div></div></div>`).join('')}
        <div class="gx-chips">${c.kpis.map(k => `<div class="gx-c"><b>${k.v.replace('→', '<i>→</i>')}</b><span>${k.l}</span></div>`).join('')}</div></div>
      <div class="gw-p q2">
        <svg class="hx-svg" viewBox="0 0 1620 700">${HX.map((p, i) => `<line class="hx-l hx-l${i}" x1="810" y1="250" x2="${p.ax}" y2="${p.ay}"/>`).join('')}${HX.map((p, i) => `<circle class="hx-d hx-d${i}" r="8" cx="810" cy="250"/>`).join('')}${[640, 740, 880, 980].map((x, i) => `<circle class="hx-cd hx-cd${i}" r="6" cx="${x}" cy="520"/>`).join('')}<circle class="hx-wave" cx="810" cy="250" r="100"/></svg>
        <div class="hx-core"><img src="assets/sef-logo.png" alt="ŞEF"></div><div class="hx-st hx-s0">${c.hx.before}</div><div class="hx-st hx-s1">${c.hx.after}</div>
        ${HX.map((p, i) => `<div class="hx-n${p.pr ? ' pr' : ''}" style="left:${p.x}px;top:${p.y}px">${p.pr ? `<div class="hx-pr">${c.hx.pr}</div>` : ''}<div class="hx-nt">${c.uses[i].t}</div><div class="hx-nx">${c.uses[i].d}</div></div>`).join('')}
        <div class="hx-chh">${c.hx.ch}</div><div class="hx-chs">${c.hx.chips.map(x => `<div class="hx-ch">${x}</div>`).join('')}</div>
        <div class="hx-msg">${c.hx.msg.replace(/ölçeklenebilir/, '<em>$&</em>')}</div></div>
      ${tag(c.internal)}${src(c)}</div>`,
    beats: [beat('plan', 'gw.n', { trigger: 'auto', afterSec: .4 }, { n: 1 }), beat('kullanim', 'gw.n', {}, { n: 2 })]
  });
  const HX = [{ x: 0, y: 10, ax: 440, ay: 60, pr: 1 }, { x: 1180, y: 10, ax: 1180, ay: 60, pr: 1 }, { x: 0, y: 220, ax: 440, ay: 250 }, { x: 1180, y: 220, ax: 1180, ay: 250 }, { x: 0, y: 400, ax: 440, ay: 440 }, { x: 1180, y: 400, ax: 1180, ay: 440 }];
  U.init['gw.n'] = root => { gs($$(root, '.gw-h,.gw-p'), { opacity: 0 }); gs($$(root, '.hx-n,.hx-chh,.hx-ch,.hx-st,.hx-msg,.hx-l,.hx-d,.hx-cd,.hx-wave,.hx-core'), { opacity: 0 }); $$(root, '.hx-l').forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });

    gs($$(root, '.gw-badge,.gx-n,.gx-c,.gx-big,.gx-ball'), { opacity: 0 }); $$(root, '.gx-svg path').forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; }); };
  U.fx['gw.n'] = (root, r) => {
    const n = r.n, t = TL();
    if (n > 1) t.to($$(root, `.gw-h.g${n - 1},.q${n - 1}`), { opacity: 0, y: -26, duration: .5, ease: 'power2.in' }, 0);
    t.set($$(root, `.gw-h.g${n},.q${n}`), { opacity: 1, y: 0 }, .45).fromTo($(root, `.gw-h.g${n}`), { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, .45);
    if (n === 1) {
      const p1 = $(root, '.gx-p1'), p2 = $(root, '.gx-p2'), ball = $(root, '.gx-ball'), L1 = p1.getTotalLength(), L2 = p2.getTotalLength(), ns = $$(root, '.gx-n'), cnt = { v: 100 }, nb = $(root, '.gx-b');
      const at = (p, l) => { const q = p.getPointAtLength(l); ball.setAttribute('cx', q.x); ball.setAttribute('cy', q.y); };
      const D1 = 3.0, S = .9;
      t.set(ball, { opacity: 1 }, S).fromTo($(root, '.gx-big'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: 'cinema' }, .6)
        .set(nb, { opacity: .2 }, 0)
        .to(p1, { strokeDashoffset: 0, duration: D1, ease: 'power1.inOut' }, S)
        .to({ l: 0 }, { l: L1, duration: D1, ease: 'power1.inOut', onUpdate: function () { at(p1, this.targets()[0].l); } }, S);
      [0, 1, 2, 3, 4].forEach(i => t.fromTo(ns[i], { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .7, ease: 'back.out(2)' }, S + (i / 4) * D1 * .92));
      const T2 = S + D1 + .15;
      t.to(p2, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.in' }, T2)
        .to({ l: 0 }, { l: L2, duration: 1.1, ease: 'power2.in', onUpdate: function () { at(p2, this.targets()[0].l); } }, T2)
        .fromTo(ns[5], { opacity: 0, scale: .2 }, { opacity: 1, scale: 1, duration: .9, ease: 'back.out(2.2)' }, T2 + 1.0)
        .to(ball, { opacity: 0, duration: .3 }, T2 + 1.1)
        .to(nb, { opacity: 1, duration: .6 }, T2 + 1.0)
        .fromTo(nb, { scale: 1.18, transformOrigin: '0 60%' }, { scale: 1, duration: .9, ease: 'power3.out' }, T2 + 1.0)
        .fromTo($$(root, '.gx-c'), { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: .8, stagger: .22, ease: 'cinema' }, T2 + 1.5);
    }
    if (n === 99) t.fromTo($$(root, '.gw-i'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema', stagger: .3 }, .9).fromTo($(root, '.gw-next'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8 }, 2.0);
    if (n === 2) {
      const S = .9, ns = $$(root, '.hx-n'), ls = $$(root, '.hx-l'), ds = $$(root, '.hx-d'), core = $(root, '.hx-core');
      t.fromTo(core, { opacity: 0, scale: .5, filter: 'grayscale(1) brightness(.55)' }, { opacity: .6, scale: .62, duration: .8, ease: 'cinema' }, S)
        .fromTo($(root, '.hx-s0'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .6 }, S + .3)
        .set($(root, '.hx-wave'), { opacity: .9, attr: { r: 90 } }, S + 1.9)
        .to($(root, '.hx-wave'), { opacity: 0, attr: { r: 1000 }, duration: 1.5, ease: 'power2.out' }, S + 1.9)
        .to(core, { opacity: 1, scale: 1, filter: 'grayscale(0) brightness(1)', duration: .8, ease: 'back.out(1.8)' }, S + 1.9)
        .to($(root, '.hx-s0'), { opacity: 0, duration: .3 }, S + 1.9).fromTo($(root, '.hx-s1'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .6 }, S + 2.2);
      [0, 1, 2, 3, 4, 5].forEach(i => {
        const T = S + (i < 2 ? 2.3 + i * .15 : 3.0 + (i - 2) * .22), p = HX[i];
        t.to(ls[i], { opacity: 1, strokeDashoffset: 0, duration: .7, ease: 'power2.out' }, T)
          .fromTo(ns[i], { opacity: 0, y: 24, scale: .92 }, { opacity: 1, y: 0, scale: 1, duration: .7, ease: 'cinema' }, T + .3)
          .fromTo(ds[i], { opacity: 1, attr: { cx: 810, cy: 250 } }, { attr: { cx: p.ax, cy: p.ay }, duration: 1.0, repeat: 2, ease: 'power1.in' }, T + .3)
          .set(ds[i], { opacity: 0 }, T + 3.3);
      });
      const C0 = S + 4.4;
      t.fromTo($(root, '.hx-chh'), { opacity: 0 }, { opacity: 1, duration: .6 }, C0)
        .fromTo($$(root, '.hx-ch'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, stagger: .15, ease: 'cinema' }, C0)
        .fromTo($(root, '.hx-msg'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, C0 + 1.0)
        .fromTo($(root, '.hx-msg em'), { color: '#f1f1f1' }, { color: '#ff4b59', duration: .9, ease: 'power2.out' }, C0 + 1.8)
        .fromTo($(root, '.hx-msg em'), { textShadow: '0 0 0 rgba(228,42,56,0)' }, { textShadow: '0 0 30px rgba(228,42,56,.9)', duration: .8, yoyo: true, repeat: 1 }, C0 + 1.8);
      $$(root, '.hx-cd').forEach((d, i) => t.fromTo(d, { opacity: 1, attr: { cy: 520 } }, { attr: { cy: 345 }, duration: 1.1, repeat: 3, ease: 'power1.in' }, C0 + .5 + i * .2).set(d, { opacity: 0 }, C0 + 5.2 + i * .2));
    }
    return t;
  };

  /* ---------------- 10) MENTÖRLER ---------------- */
  C.mentors = c => ({
    html: `<div class="sc mt">${logo()}<h1 class="stitle mt-h">${c.title}</h1>
      <div class="mt-row${c.people.length > 4 ? ' n5' : c.people.length > 3 ? ' n4' : c.people.length > 2 ? ' n3' : ''}">${c.people.map(p => `<div class="mt-p"><div class="mt-ph">${p.portrait ? `<img src="${p.portrait}" alt="${p.name}">` : `<b>${p.init}</b>`}</div><div class="mt-tx"><div class="mt-n">${p.name}</div><div class="mt-r">${p.role}</div><div class="mt-x">${p.expertise}</div><ul>${p.facts.map(f => `<li>${f}</li>`).join('')}</ul></div></div>`).join('')}</div>
      <div class="mt-note">${c.note}</div>${tag(c.internal)}${src(c)}</div>`,
    beats: [beat('in', 'mt.in', { trigger: 'auto', afterSec: .4 })]
  });
  U.init['mt.in'] = root => { gs($$(root, '.mt-h,.mt-p,.mt-note'), { opacity: 0 }); };
  U.fx['mt.in'] = root => TL().fromTo($(root, '.mt-h'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .9, ease: 'cinema' }, 0).fromTo($$(root, '.mt-p'), { opacity: 0, y: 50, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'cinema', stagger: .25 }, .25).to($(root, '.mt-note'), { opacity: 1, duration: .6 }, 1.3);

  /* ---------------- 11) KAPANIŞ ---------------- */
  C.closing = c => ({
    html: `<div class="sc cl${c.videoSrc ? ' wv' : ''}"><div class="cl-glow"></div>${c.videoSrc ? `<svg class="cl-limbs" viewBox="0 0 500 520"><g class="lb lb-ar"><line x1="400" y1="210" x2="455" y2="265"/><circle cx="458" cy="268" r="19"/></g><g class="lb lb-al"><line x1="100" y1="210" x2="45" y2="265"/><circle cx="42" cy="268" r="19"/></g><g class="lb lb-lr"><line x1="290" y1="318" x2="290" y2="395"/><ellipse cx="306" cy="404" rx="30" ry="13"/></g><g class="lb lb-ll"><line x1="210" y1="318" x2="210" y2="395"/><ellipse cx="226" cy="404" rx="30" ry="13"/></g></svg>` : ''}<img class="cl-logo" src="assets/sef-logo.png" alt="ŞEF"><div class="cl-h">${c.title}</div>
      <div class="cl-thx"><div class="cl-t">${c.thanks}</div><div class="cl-s">${c.slogan}</div>${c.url ? `<div class="cl-link">${c.qr ? `<img class="cl-qr" src="${c.qr}" alt="QR">` : ''}<div class="cl-u">${c.url}</div></div>` : ''}</div>
      ${c.videoSrc ? `<div class="cl-btn"></div><div class="cl-phone"><div class="dm-screen"><div class="cl-off"></div><video src="${c.videoSrc}" ${c.poster ? `poster="${c.poster}"` : ''} playsinline preload="auto"></video></div></div>` : ''}</div>`,
    beats: [beat('thanks', 'cl.thanks', { trigger: 'auto', afterSec: 0 })]
  });
  U.init['cl.thanks'] = root => { gs($(root, '.cl-glow'), { xPercent: -50, yPercent: -50, opacity: 0 }); gs($$(root, '.cl-h,.cl-thx,.cl-phone,.cl-logo'), { opacity: 0 }); if ($(root, 'video')) { gs($$(root, '.cl-logo,.cl-limbs'), { x: -410 }); gs($(root, '.cl-glow'), { x: -300 }); gs($(root, '.cl-limbs'), { opacity: 0, display: 'none' }); gs($(root, '.cl-btn'), { opacity: 0 }); gs($(root, '.lb-ar'), { svgOrigin: '400 210', scale: 0 }); gs($(root, '.lb-al'), { svgOrigin: '100 210', scale: 0 }); gs($(root, '.lb-lr'), { svgOrigin: '290 318', scale: 0 }); gs($(root, '.lb-ll'), { svgOrigin: '210 318', scale: 0 }); } };
  U.fx['cl.title'] = root => TL().fromTo($(root, '.cl-glow'), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: 1.8, ease: 'power2.out' }, 0).fromTo($(root, '.cl-h'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: 'cinema' }, .2);
  U.fx['cl.thanks'] = root => {
    const t = TL(), v = $(root, 'video');
    t.fromTo($(root, '.cl-logo'), { opacity: 0 }, { opacity: 1, duration: .9, ease: 'power2.out' }, 0).fromTo($(root, '.cl-glow'), { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: 1.8, ease: 'power2.out' }, 0).fromTo($(root, '.cl-thx'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'cinema' }, .3);
    if (v) {
      v.onended = () => { const sc = $(root, '.sc'), thx = $(root, '.cl-thx'); gsap.to($(root, '.cl-phone'), { opacity: 0, y: 30, duration: .7, ease: 'power2.in' }); gsap.to($(root, '.cl-btn'), { opacity: 0, duration: .5 }); gsap.to(thx, { opacity: 0, duration: .4, onComplete: () => { sc.classList.remove('wv'); gsap.to(thx, { opacity: 1, duration: .8 }); } }); gsap.to($(root, '.cl-logo'), { x: 0, duration: 1.1, ease: 'power3.inOut' }); gsap.to($(root, '.cl-glow'), { x: 0, duration: 1.1 }); };
      const ch = $$(root, '.cl-logo,.cl-limbs'), arR = $(root, '.lb-ar'), arL = $(root, '.lb-al'), lgR = $(root, '.lb-lr'), lgL = $(root, '.lb-ll'), off = $(root, '.cl-off'), btn = $(root, '.cl-btn'), ph = $(root, '.cl-phone'), limbs = [arR, arL, lgR, lgL];
      const walk = (T, x1, n) => {
        const d = n * .3;
        t.to(ch, { x: x1, duration: d, ease: 'none' }, T)
          .fromTo(lgR, { rotation: -30 }, { rotation: 30, duration: .3, yoyo: true, repeat: n - 1, ease: 'sine.inOut' }, T)
          .fromTo(lgL, { rotation: 30 }, { rotation: -30, duration: .3, yoyo: true, repeat: n - 1, ease: 'sine.inOut' }, T)
          .fromTo(arL, { rotation: -22 }, { rotation: 22, duration: .3, yoyo: true, repeat: n - 1, ease: 'sine.inOut' }, T)
          .fromTo(ch, { y: 0 }, { y: -12, duration: .15, yoyo: true, repeat: n * 2 - 1, ease: 'sine.inOut' }, T)
          .to([lgR, lgL, arL], { rotation: 0, duration: .2 }, T + d);
      };
      t.set(ch, { x: -410 }, 0).set($(root, '.cl-glow'), { x: -300 }, 0)
        .fromTo(ph, { opacity: 0, y: 70, rotate: 3 }, { opacity: 1, y: 0, rotate: 0, duration: 1.3, ease: 'cinema' }, .1)
        .to(btn, { opacity: 1, duration: .6 }, .6)
        .set($(root, '.cl-limbs'), { display: 'block' }, .89).to($(root, '.cl-limbs'), { opacity: 1, duration: .2 }, .9)
        .to(limbs, { scale: 1, duration: .5, ease: 'back.out(2.6)', stagger: .08 }, .9);
      walk(1.6, 24, 6);
      t.to(arR, { rotation: -42, duration: .18, ease: 'power2.out' }, 3.45).to(arR, { rotation: -28, duration: .16, yoyo: true, repeat: 1 }, 3.65)
        .to(btn, { scaleX: .4, duration: .1, yoyo: true, repeat: 1 }, 3.6)
        .to(off, { opacity: 0, duration: .3, ease: 'power2.out' }, 3.62)
        .fromTo(ph, { scale: 1 }, { scale: 1.015, duration: .4, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 3.7)
        .call(() => {
          if (!v.paused) return;
          const go = () => { v.muted = false; const p = v.play(); if (p && p.catch) p.catch(() => { v.muted = true; v.play().catch(() => 0); }); };
          if (v.currentTime > .05) v.currentTime = 0;
          if (v.readyState >= 3) go(); else v.addEventListener('canplay', go, { once: true });
        }, null, 3.95)
        .to(arR, { rotation: 0, duration: .25 }, 4.1)
        .set(ch, { scaleX: -1 }, 4.2);
      walk(4.3, -410, 5);
      t.set(ch, { scaleX: 1 }, 5.85)
        .to(limbs, { scale: 0, duration: .4, ease: 'back.in(2)', stagger: .05 }, 5.9)
        .to($(root, '.cl-limbs'), { opacity: 0, duration: .1 }, 6.4).set($(root, '.cl-limbs'), { display: 'none' }, 6.5);
    }
    return t;
  };

  /* ---------------- EK: yoğun metin/tablo sayfası ---------------- */
  C.appendix = c => ({
    html: `<div class="sc ap">${logo()}<div class="ap-k">${c.kicker || 'EK'}</div><h1 class="ap-h">${c.title}</h1>
      <div class="ap-cols" style="--n:${c.cols.length}">${c.cols.map(k => `<div class="ap-c"><div class="ap-ch">${k.h}</div>${(k.lines || []).map(l => `<div class="ap-l">${l}</div>`).join('')}${k.table ? `<table class="ap-t"><thead><tr>${k.table.head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${k.table.rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}</div>`).join('')}</div>${src(c)}</div>`,
    beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'fadeUp', t: '.ap-c', o: { stagger: .15 } }] }]
  });
})();
