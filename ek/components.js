window.COMPONENTS = (() => {
  const T = c => c.title ? `<h1 class="stitle">${c.title}</h1>` : '';
  const src = c => c.source ? `<div class="src">${c.source}</div>` : '';
  const arc = (cx, cy, r, a0, a1) => { const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const initials = n => n.split(' ').map(w => w[0]).slice(0, 2).join('');
  const avatar = p => p.portrait ? `<img class="av" src="${p.portrait}">` : `<div class="av ghost">${initials(p.name)}</div>`;
  return {
    statement: c => ({ html: `<div class="sc statement ${c.align || 'left'}">${c.kicker ? `<div class="kicker">${c.kicker}</div>` : ''}<div class="lines">${c.lines.map((l, i) => `<div class="ln${c.emph === i ? ' emph' : ''}">${l}</div>`).join('')}</div>${c.sub ? `<div class="sub">${c.sub}</div>` : ''}${c.logo ? `<img class="slogo ${c.logo}" data-shared="logo" src="assets/${c.logo === 'mark' ? 'sef-mark-white' : 'sef-logo'}.png">` : ''}${src(c)}</div>`,
      beats: [{ id: 'in', trigger: 'click', steps: [{ p: c.kinetic ? 'splitChars' : 'maskUp', t: '.ln', o: { stagger: c.kinetic ? .02 : .18 } }, ...(c.sub ? [{ p: 'fadeUp', t: '.sub', at: .9 }] : [])] }] }),

    team: c => ({ html: `<div class="sc${c.logo ? ' tl' : ''}">${c.logo ? '<img class="tlogo" src="assets/sef-logo.png">' : ''}${T(c)}<div class="team">${c.people.map(p => `<div class="person">${avatar(p)}<div class="pname">${p.name}</div><div class="prole">${p.role}</div><ul>${(p.tags || []).map(t => `<li>${t}</li>`).join('')}</ul></div>`).join('')}</div>${src(c)}</div>`,
      beats: [{ id: 'in', trigger: 'click', steps: c.logo
        ? [{ p: 'logoLift', t: '.tlogo' }, { p: 'fadeUp', t: '.stitle', at: .7 }, { p: 'popIn', t: '.person', at: 1, o: { stagger: .2, duration: 1 } }]
        : [{ p: 'popIn', t: '.person', o: { stagger: .14 } }] },
        ...c.people.map((p, i) => ({ id: 'focus-' + i, trigger: 'click', steps: [{ p: 'grow', t: `.person:nth-child(${i + 1})` }, ...(i ? [{ p: 'shrink', t: `.person:nth-child(${i})` }] : [])] })),
        { id: 'unite', trigger: 'click', steps: [{ p: 'shrink', t: `.person:nth-child(${c.people.length})` }] }] }),

    metrics: c => ({ html: `<div class="sc">${T(c)}<div class="metrics">${c.items.map((m, i) => `<div class="m${i === 0 ? ' hero' : ''}"><div class="mv" data-value="${m.value}" data-dec="${m.decimals || 0}" data-pre="${m.prefix || ''}" data-suf="${m.suffix || ''}"></div><div class="ml">${m.label}</div></div>`).join('')}</div>${src(c)}</div>`,
      beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'fadeUp', t: '.m', o: { stagger: .2 } }, { p: 'counter', t: '.mv', at: .2, o: { stagger: .2, duration: 1.8 } }] }] }),

    bars: c => { const max = Math.max(...c.items.map(i => i.value)); return { html: `<div class="sc">${T(c)}<div class="bars">${c.items.map((i, k) => `<div class="brow${c.highlight === k ? ' hi' : ''}"><div class="btop"><span class="bl">${i.label}</span><span class="bv" data-value="${i.value}" data-dec="${i.decimals || 0}" data-suf="${c.unit || ''}"></span></div><div class="btrack"><div class="bfill" style="width:${i.value / max * 100}%"></div></div></div>`).join('')}</div>${src(c)}</div>`,
      beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'fadeIn', t: '.bl' }, { p: 'barGrow', t: '.bfill', at: .2, o: { stagger: .12 } }, { p: 'counter', t: '.bv', at: .2, o: { stagger: .12 } }] }] }; },

    line: c => { const W = 1560, H = 520, xs = c.series.flatMap(s => s.points.map(p => p[0])), ys = c.series.flatMap(s => s.points.map(p => p[1])); const x0 = Math.min(...xs), x1 = Math.max(...xs), y1 = Math.max(...ys) * 1.1;
      const X = x => (x - x0) / (x1 - x0) * W, Y = y => H - y / y1 * H;
      const paths = c.series.map((s, i) => `<path class="ls ${s.kind}" data-i="${i}" d="${s.points.map((p, k) => (k ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('')}"/>`).join('');
      const ticks = [...new Set(xs)].map(x => `<text class="tk" x="${X(x)}" y="${H + 48}" text-anchor="middle">${(c.xLabels || {})[x] || x}</text>`).join('');
      return { html: `<div class="sc">${T(c)}<svg class="chart" viewBox="-20 -20 ${W + 40} ${H + 90}"><line class="ax" x1="0" y1="${H}" x2="${W}" y2="${H}"/>${ticks}${paths}${c.series.map(s => { const l = s.points[s.points.length - 1]; return `<text class="endlbl ${s.kind}" x="${X(l[0]) - 10}" y="${Y(l[1]) - 34}" text-anchor="end">${s.name}</text>`; }).join('')}</svg>${src(c)}</div>`,
        beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'fadeIn', t: '.chart .ax,.chart .tk,.chart .endlbl' }, ...c.series.map((s, i) => ({ p: 'drawSvg', t: `.ls[data-i="${i}"]`, at: .3 + i * 1.3, o: { duration: 1.4 } }))] }] }; },

    roadmap: c => ({ html: `<div class="sc">${T(c)}<div class="road"><svg class="rl" viewBox="0 0 1620 560" preserveAspectRatio="none"><path class="rline" d="M0 540 L1620 20"/></svg>${c.phases.map((p, i) => `<div class="ph" style="left:${i * (1260 / Math.max(1, c.phases.length - 1))}px;top:${540 - i * (1260 / Math.max(1, c.phases.length - 1)) * (520 / 1620)}px"><div class="dot"></div><div class="pw">${p.when}</div><div class="pt">${p.title}</div><ul>${(p.items || []).map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>${src(c)}</div>`,
      beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'drawSvg', t: '.rline', o: { duration: 1.6 } }, { p: 'fadeUp', t: '.ph', at: .5, o: { stagger: .45 } }] }] }),

    compare: c => ({ html: `<div class="sc">${T(c)}<div class="cmp" style="--n:${c.columns.length}"><div class="crow head"><div></div>${c.columns.map((n, i) => `<div class="cc${i === 0 ? ' us' : ''}">${n}</div>`).join('')}</div>${c.rows.map(r => `<div class="crow"><div class="crit">${r.criterion}</div>${r.values.map((v, i) => `<div class="cc${i === 0 ? ' us' : ''}">${v === true ? `<svg class="chk c${i}" viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg>` : v === false ? '<span class="no">–</span>' : v}</div>`).join('')}</div>`).join('')}</div>${src(c)}</div>`,
      beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'fadeUp', t: '.crow', o: { stagger: .1 } }] }, { id: 'checks', trigger: 'click', steps: [{ p: 'drawSvg', t: '.chk.c0 path', o: { stagger: .15, duration: .6 } }, { p: 'drawSvg', t: '.chk:not(.c0) path', at: .9, o: { stagger: .05, duration: .5 } }] }] }),

    device: c => ({ html: `<div class="sc device"><div class="dtext">${T(c)}${c.caption ? `<p class="cap">${c.caption}</p>` : ''}</div><div class="phone back"></div><div class="phone"><div class="screen">${c.videoSrc ? `<video src="${c.videoSrc}" muted playsinline></video>` : `<div class="mock"><div class="mb w60"></div><div class="mb w90"></div><div class="mb w75"></div><div class="mtag">TEMSİLİ EKRAN</div></div>`}</div></div>${src(c)}</div>`,
      beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'fadeUp', t: '.phone.back', o: { duration: 1.3 } }, { p: 'fadeUp', t: '.phone:not(.back)', at: .2, o: { duration: 1.3 } }, { p: 'fadeUp', t: '.dtext', at: .4 }, { p: 'fadeUp', t: '.mb', at: .9, o: { stagger: .15 } }] }] }),

    trl: c => ({ html: `<div class="sc">${T(c)}<div class="trl">${Array.from({ length: 9 }, (_, i) => `<div class="tc${i + 1 === c.current ? ' cur' : ''}${i + 1 > c.current ? ' fut' : ''}"><div class="tb" style="height:${60 + i * 52}px"></div><div class="tn">${i + 1}</div></div>`).join('')}</div>${c.note ? `<p class="cap">${c.note}</p>` : ''}${src(c)}</div>`,
      beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'barGrow', t: '.tb', o: { axis: 'y', stagger: .1 } }, { p: 'fadeIn', t: '.tn', at: .4, o: { stagger: .1 } }] }, { id: 'cur', trigger: 'click', steps: [{ p: 'grow', t: '.tc.cur' }] }] }),

    donut: c => { const tot = c.segments.reduce((a, s) => a + s.value, 0); let a = -Math.PI / 2; const segs = c.segments.map((s, i) => { const a1 = a + s.value / tot * Math.PI * 2 - .03, d = arc(380, 380, 300, a + .0, a1); a += s.value / tot * Math.PI * 2; return `<path class="seg s${i}" d="${d}"/>`; }).join('');
      return { html: `<div class="sc donut">${T(c)}<div class="dwrap"><div class="dgraph"><svg viewBox="0 0 760 760" class="dsvg">${segs}</svg>${c.center ? `<div class="dcenter"><b>${c.center.value}</b><span>${c.center.label}</span></div>` : ''}</div><ul class="dleg">${c.segments.map((s, i) => `<li class="s${i}"><span class="dv" data-value="${Math.round(s.value / tot * 100)}" data-suf="%"></span> ${s.label}</li>`).join('')}</ul></div>${src(c)}</div>`,
        beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'drawSvg', t: '.seg', o: { stagger: .35, duration: 1.1 } }, { p: 'fadeIn', t: '.dcenter', at: .6 }, { p: 'fadeUp', t: '.dleg li', at: .3, o: { stagger: .3 } }, { p: 'counter', t: '.dv', at: .3, o: { stagger: .3, duration: 1.0 } }] }] }; },

    rings: c => ({ html: `<div class="sc rings">${T(c)}<div class="rwrap">${c.rings.map((r, i) => `<div class="ring r${i}" style="--d:${760 - i * 230}px"><span>${r.label}</span></div>`).join('')}</div>${src(c)}</div>`,
      beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'scaleIn', t: '.ring', o: { stagger: .4 } }] }] }),

    people: c => ({ html: `<div class="sc">${T(c)}<div class="pgrid">${c.people.map(p => `<div class="pp">${avatar(p)}<div class="pname">${p.name}</div><div class="prole">${p.line || ''}</div></div>`).join('')}</div>${src(c)}</div>`,
      beats: [{ id: 'in', trigger: 'click', steps: [{ p: 'popIn', t: '.pp', o: { stagger: .12 } }] }] }),

    lab: c => ({ html: `<div class="sc lab"><div class="grid" id="labgrid">${['A', 'B', 'C', 'D', 'E', 'F'].map(k => `<div class="cell sq" id="sq${k}"></div>`).join('')}</div>
      <div class="cellrow">
        <svg viewBox="0 0 200 120" class="labsvg"><path class="draw1" d="M10 100 C60 10 140 10 190 100"/></svg>
        <svg viewBox="0 0 200 120" class="labsvg"><path id="m1" class="morph1" d="M100 10 L190 110 L10 110 Z"/><path id="m2" style="display:none" d="M100 10 A50 50 0 1 1 99.9 10 Z"/></svg>
        <svg viewBox="0 0 200 120" class="labsvg"><path id="mp" class="mpath" d="M10 100 Q100 -40 190 100"/><circle class="orb" r="9" cx="0" cy="0"/></svg>
        <div class="bigc"><span class="cnt" data-value="12500" data-pre="₺" data-suf="" data-dec="0"></span></div>
        <div class="kin">Ev mutfakları</div>
        <div class="maskbox"></div>
      </div></div>`,
      beats: [
        { id: 'stagger', trigger: 'click', steps: [{ p: 'fadeUp', t: '.sq', o: { stagger: .08 } }] },
        { id: 'draw', trigger: 'click', steps: [{ p: 'drawSvg', t: '.draw1', o: { duration: 1.4 } }] },
        { id: 'morph', trigger: 'click', steps: [{ p: 'morph', t: '.morph1', o: { target: '#m2' } }] },
        { id: 'path', trigger: 'click', steps: [{ p: 'motionPath', t: '.orb', o: { path: '#mp' } }] },
        { id: 'counter', trigger: 'click', steps: [{ p: 'counter', t: '.cnt' }] },
        { id: 'kinetic', trigger: 'click', steps: [{ p: 'splitChars', t: '.kin' }] },
        { id: 'mask', trigger: 'click', steps: [{ p: 'maskRight', t: '.maskbox' }] },
        { id: 'flip', trigger: 'click', steps: [{ p: 'flipLayout', t: '#labgrid', o: { container: '#labgrid', items: '.sq', cls: 'alt', stagger: .06 } }] }] })
  };
})();
