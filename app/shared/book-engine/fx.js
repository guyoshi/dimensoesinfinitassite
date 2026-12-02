/* Efeitos por tema (st, st2, st3, vd, vd2, ds1, ds2). Sem bibliotecas. Respeita perfil Completo/Equilibrado/Desempenho e movimento reduzido. */
(() => {
  'use strict';
  const rnd = (a, b) => a + Math.random() * (b - a);
  let theme = 'st', root = null, cvs = null, ctx = null, W = 0, H = 0, raf = 0, last = 0, run = false;
  let cfg = { preset: 'full', lantern: false };
  let trail = [], lastTrail = 0;
  let parts = [], shoots = [], mouse = { x: .5, y: .5 }, sprites = {}, timers = [];

  const SPR = {
    st: [['#ffffff', 1], ['#ffe9c2', 1.3], ['#c9b8ff', 1.1]],
    st2: [['#ff4fd0', 1], ['#6aa8ff', 1.1], ['#b87bff', .9], ['#ffb36b', .6]],
    st3: [['#ff2a3d', 1], ['#ff7a3a', .8], ['#e4e8f5', .9], ['#ff4f8a', .7]],
    vd: [['#9cf0ff', 1], ['#46d3f2', 1.2], ['#ffc46b', .8]],
    vd2: [['#e9b955', 1], ['#b985ff', 1.25], ['#7fe0ff', .8], ['#37d9c4', .7]],
    ds1: [['#f2b765', 1], ['#d4501e', .8], ['#eadfc9', .7]],
    ds2: [['#e6b567', 1], ['#efe3d0', .8], ['#c97a6b', .7]]
  };
  function sprite(col) {
    if (sprites[col]) return sprites[col];
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, col); gr.addColorStop(.35, col + 'aa'); gr.addColorStop(1, col + '00');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return (sprites[col] = c);
  }
  function count() {
    const base = { st: 150, st2: 120, st3: 110, vd: 70, vd2: 64, ds1: 55, ds2: 55 }[theme] || 60;
    return cfg.preset === 'full' ? base : Math.round(base * .45);
  }
  function seed() {
    parts = [];
    const n = count(), pal = SPR[theme];
    for (let i = 0; i < n; i++) {
      const [col, k] = pal[i % pal.length];
      const z = theme === 'st' ? rnd(.2, 1) : rnd(.3, 1);
      parts.push({ x: rnd(0, W), y: rnd(0, H), z, col, s: rnd(2.5, 9) * k * (theme === 'st' ? .45 : 1), vx: 0, vy: 0, ph: rnd(0, 6.28), tw: rnd(.6, 2.2) });
      const p = parts[i];
      if (theme === 'st2') { p.b = i % 3 === 0; p.vx = rnd(-4, 4); p.vy = p.b ? -rnd(22, 62) : rnd(2, 9); p.s = p.b ? rnd(4, 15) : rnd(3, 9) * k; p.amp = rnd(6, 22); }
      else if (theme === 'st3') { p.sh = i % 4 === 2; p.rot = rnd(0, 6.28); p.rs = rnd(-1.2, 1.2); p.vx = rnd(-8, 8); p.vy = p.sh ? rnd(5, 18) : -rnd(16, 54); p.s = p.sh ? rnd(7, 20) : rnd(3, 9) * k; p.amp = rnd(4, 14); }
      else if (theme === 'vd') { p.vx = rnd(-8, 8); p.vy = rnd(-22, -6); }
      else if (theme === 'vd2') { p.v = i % 2; p.vx = (p.v ? 1 : -1) * rnd(6, 16); p.vy = (p.v ? -1 : 1) * rnd(8, 20); p.amp = rnd(10, 34); }
      else if (theme === 'ds1' || theme === 'ds2') { p.vx = rnd(-5, 5); p.vy = rnd(-4, 4); }
      else { p.vx = -rnd(1, 4) * z; p.vy = 0; }
    }
  }
  function resize() {
    if (!cvs) return;
    const d = Math.min(devicePixelRatio || 1, cfg.preset === 'full' ? 1.5 : 1);
    W = innerWidth; H = innerHeight; cvs.width = W * d; cvs.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0); seed();
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((t - last) / 1000, .05); if (cfg.preset === 'balanced' && t - last < 32) return;
    last = t;
    ctx.clearRect(0, 0, W, H);
    const mx = (mouse.x - .5), my = (mouse.y - .5), tw = performance.now() / 1000;
    for (const p of parts) {
      p.x += p.vx * dt * (theme === 'st' ? 1 : p.z); p.y += p.vy * dt * p.z;
      if (theme === 'st2') p.x += Math.sin(tw * (p.b ? 1.6 : .5) + p.ph) * p.amp * dt;
      if (theme === 'st3') { p.x += Math.sin(tw * .6 + p.ph) * p.amp * dt; p.rot += (p.rs || 0) * dt; }
      if (theme === 'vd2') p.x += Math.sin(tw * .7 + p.ph) * p.amp * dt * (p.v ? 1 : -1);
      if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
      let a = theme === 'st' ? .35 + .65 * Math.abs(Math.sin(tw * p.tw + p.ph)) : .25 + .55 * Math.abs(Math.sin(tw * p.tw * .6 + p.ph));
      if (theme === 'ds1' || theme === 'ds2') a *= .6;
      const ox = theme === 'st' ? -mx * 40 * p.z : 0, oy = theme === 'st' ? -my * 24 * p.z : 0;
      ctx.globalAlpha = a * (theme === 'st' ? p.z : 1);
      const s = p.s * (theme === 'st' ? p.z + .3 : p.z);
      if (theme === 'st2' && p.b) {
        ctx.globalAlpha = .2 + .35 * p.z; ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, s / 2, 0, 6.29); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x - s * .16, p.y - s * .16, Math.max(.6, s * .09), 0, 6.29); ctx.fill();
        continue;
      }
      if (theme === 'st3' && p.sh) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(Math.abs(Math.cos(p.rot * .6)) * .8 + .2, 1);
        ctx.globalAlpha = .25 + .5 * p.z; ctx.fillStyle = '#d9deee'; ctx.strokeStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(0, -s * .9); ctx.lineTo(s * .38, 0); ctx.lineTo(0, s * .9); ctx.lineTo(-s * .38, 0); ctx.closePath();
        ctx.globalAlpha *= .55; ctx.fill(); ctx.globalAlpha *= 1.4; ctx.lineWidth = .8; ctx.stroke(); ctx.restore(); continue;
      }
      ctx.drawImage(sprite(p.col), p.x + ox - s / 2, p.y + oy - s / 2, s, s);
    }
    if (theme === 'st2' || theme === 'st3') {
      /* rastro bioluminescente do cursor */
      for (let i = trail.length - 1; i >= 0; i--) {
        const q = trail[i]; q.life -= dt; if (q.life <= 0) { trail.splice(i, 1); continue; }
        q.x += q.vx * dt; q.y += q.vy * dt;
        ctx.globalAlpha = Math.min(1, q.life); const s = 4 + 12 * q.life;
        ctx.drawImage(sprite(q.col), q.x - s / 2, q.y - s / 2, s, s);
      }
    }
    if (theme === 'st') {
      for (let i = shoots.length - 1; i >= 0; i--) {
        const s = shoots[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt;
        const k = 1 - s.life / s.max; if (k <= 0) { shoots.splice(i, 1); continue; }
        const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * .12, s.y - s.vy * .12);
        g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * .12, s.y - s.vy * .12); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }
  function start() {
    if (run || cfg.preset === 'performance' || document.hidden || !cvs) return;
    run = true; cvs.style.display = ''; last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function stop() { run = false; cancelAnimationFrame(raf); if (ctx) ctx.clearRect(0, 0, W, H); if (cvs) cvs.style.display = 'none'; }

  /* ---------- camadas DOM por tema ---------- */
  /* Spacetheft 2: abismo bioluminescente (desenhos próprios, gerados em código) */
  function jelly(i) {
    const arms = [18, 32, 46, 60, 74, 88, 102].map((x, k) => `<path style="animation-delay:-${(k * .45).toFixed(2)}s" d="M${x},58 C${x - 12},90 ${x + 14},116 ${x - 4},146 S${x + 10},${182 + (k % 3) * 18} ${x - 2},${200 + (k % 3) * 20}"/>`).join('');
    return `<div class="fx-jelly j${i}"><svg viewBox="0 0 120 250"><g class="tent" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round">${arms}</g><g class="bell"><path d="M8,58 C8,-12 112,-12 112,58 C98,50 90,68 76,57 C66,68 54,68 44,57 C30,68 22,50 8,58Z" fill="currentColor" fill-opacity=".24" stroke="currentColor" stroke-width="1.6"/><path d="M30,42 C34,12 86,12 90,42" fill="none" stroke="currentColor" stroke-width="3" opacity=".7"/><ellipse cx="60" cy="38" rx="13" ry="9" fill="#fff" opacity=".35"/></g></svg></div>`;
  }
  function coral(side, seed) {
    let n = seed, d = ''; const r = () => (n = (n * 9301 + 49297) % 233280) / 233280;
    const grow = (x, y, a, len, depth) => {
      const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      d += `<path d="M${x.toFixed(0)},${y.toFixed(0)} Q${((x + x2) / 2 + (r() - .5) * 14).toFixed(0)},${((y + y2) / 2).toFixed(0)} ${x2.toFixed(0)},${y2.toFixed(0)}" stroke-width="${depth * 1.5}"/>`;
      if (depth > 1) { grow(x2, y2, a - .3 - r() * .4, len * .78, depth - 1); grow(x2, y2, a + .3 + r() * .4, len * .74, depth - 1); }
    };
    grow(70, 262, -1.7, 66, 5); grow(150, 262, -1.35, 48, 4); grow(18, 262, -1.45, 36, 4);
    return `<svg class="fx-coral ${side}" viewBox="0 0 240 262"><g fill="none" stroke="currentColor" stroke-linecap="round">${d}</g></svg>`;
  }
  const rootHTML = {
    st3: () => `<div class="fx-layer fx-void"></div><div class="fx-layer fx-scan"></div><svg class="fx-citadel" viewBox="0 0 400 400" aria-hidden="true"><g fill="none" stroke="currentColor">${[190, 150, 112, 76, 42].map((r, i) => `<circle class="cr c${i}" cx="200" cy="200" r="${r}" stroke-width="${i % 2 ? 1 : 2}" stroke-dasharray="${[3, 18, 6, 34, 4][i]} ${[9, 6, 12, 8, 14][i]}"/>`).join('')}</g><g stroke="currentColor" stroke-width="1" opacity=".6">${Array.from({ length: 24 }, (_, k) => `<path d="M200,${10 + (k % 2) * 8} v${14 + (k % 3) * 6}" transform="rotate(${k * 15} 200 200)"/>`).join('')}</g><path d="M200,160 L214,200 L200,240 L186,200Z" fill="currentColor" opacity=".55"/></svg><div class="fx-warship" id="fxWarship"><svg viewBox="0 0 420 110" aria-hidden="true"><path d="M2,58 L120,44 L330,40 L418,52 L330,62 L120,70 Z" fill="#12040a" stroke="#ff2a3d" stroke-width="1.4"/><path d="M118,44 L150,8 L200,38 M250,40 L292,14 L318,40 M120,70 L152,104 L204,70 M250,62 L290,98 L318,62" fill="#12040a" stroke="#ff2a3d" stroke-width="1.2"/><path d="M180,36 L190,20 L200,36 M232,36 L240,24 L250,36" fill="none" stroke="#ff2a3d" stroke-width="1.2"/><circle cx="12" cy="57" r="6" fill="#ff5a3a"/><g fill="#ff7a3a">${[150, 190, 230, 270, 300].map(x => `<rect x="${x}" y="52" width="6" height="3"/>`).join('')}</g></svg></div><div class="fx-layer fx-flash" id="fxFlash"></div><div class="fx-layer fx-slash" id="fxSlash"><i></i><i></i><i></i><i></i></div>`,
    st2: () => `<div class="fx-layer fx-abyss"></div><div class="fx-layer fx-rays"></div><div class="fx-eyes" id="fxEyes"><i></i><i></i><b></b><b></b></div>${[1, 2, 3, 4, 5].map(jelly).join('')}${coral('c-l', 7)}${coral('c-r', 31)}<div class="fx-layer fx-dive" id="fxDive">${Array.from({ length: 34 }, () => `<i style="left:${rnd(0, 100).toFixed(1)}%;--s:${rnd(8, 54).toFixed(0)}px;--d:${rnd(0, .18).toFixed(2)}s;--x:${rnd(-40, 40).toFixed(0)}px"></i>`).join('')}</div>`,
    st: () => `<div class="fx-layer fx-nebula"></div><div class="fx-ship" id="fxShip"><svg viewBox="0 0 120 80" aria-hidden="true"><path d="M8 52h104l-14 18H24z" fill="#1a0f3a"/><path d="M58 8v44M58 12c20 4 32 18 34 34H58zM58 16c-16 4-26 16-28 30h28z" fill="#2a1a6e" stroke="#e9b44c" stroke-width="1.4"/><path d="M58 8l14 4-14 4z" fill="#d23fa5"/></svg></div><div class="fx-layer fx-hyper" id="fxHyper"></div>`,
    vd: () => `<div class="fx-layer fx-glow"></div><div class="fx-layer fx-dots"></div>`,
    vd2: () => `<div class="fx-layer fx-aurora2"></div><svg class="fx-layer fx-staff" viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width="1.1">${[0, 1, 2, 3, 4].map(i => `<path d="M-20,${280 + i * 16} C240,${230 + i * 20} 420,${360 + i * 12} 640,${300 + i * 16} C860,${240 + i * 18} 1020,${340 + i * 12} 1220,${290 + i * 16}"/>`).join('')}</g>
      <g fill="none" stroke="currentColor" stroke-width="1.1" opacity=".7">${[0, 1, 2, 3, 4].map(i => `<path d="M-20,${470 + i * 16} C200,${520 + i * 14} 420,${420 + i * 18} 640,${480 + i * 14} C880,${540 + i * 12} 1010,${440 + i * 16} 1220,${490 + i * 14}"/>`).join('')}</g>
      <circle r="5" class="note-a"><animateMotion dur="19s" repeatCount="indefinite" path="M-20,312 C240,262 420,392 640,332 C860,272 1020,372 1220,322"/></circle>
      <circle r="5" class="note-b"><animateMotion dur="23s" repeatCount="indefinite" path="M1220,522 C1010,472 880,572 640,512 C420,452 200,552 -20,502"/></circle>
      <circle r="3.5" class="note-a"><animateMotion dur="19s" begin="-9s" repeatCount="indefinite" path="M-20,312 C240,262 420,392 640,332 C860,272 1020,372 1220,322"/></circle>
      <circle r="3.5" class="note-b"><animateMotion dur="23s" begin="-11s" repeatCount="indefinite" path="M1220,522 C1010,472 880,572 640,512 C420,452 200,552 -20,502"/></circle></svg>`,
    ds1: () => `<div class="fx-layer fx-vignette"></div><div class="fx-layer fx-grain"></div><div class="fx-layer fx-flicker" id="fxFlicker"></div>${ink()}`,
    ds2: () => `<div class="fx-layer fx-dawn"></div><div class="fx-layer fx-mist"></div><div class="fx-layer fx-vignette"></div><div class="fx-layer fx-grain"></div><svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="di-mirage"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="1" seed="3"><animate attributeName="baseFrequency" dur="14s" values="0.008 0.02;0.012 0.028;0.008 0.02" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="4"/></filter></svg>`
  };
  function ink() {
    const p = 'M0,0 C60,40 20,110 90,160 C130,190 60,240 120,300 L0,300 Z';
    const s = (cls, extra = '') => `<svg class="fx-ink ${cls}" viewBox="0 0 170 330" aria-hidden="true"><path d="${p}" fill="#030101"/><path d="M0,150 C40,170 70,160 100,200 C120,225 90,250 130,280" fill="none" stroke="#030101" stroke-width="7" stroke-linecap="round"/>${extra}</svg>`;
    return s('ink-l') + s('ink-r') + `<svg class="fx-ink ink-b" viewBox="0 0 1180 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0,160 C120,100 180,150 300,112 C420,70 520,150 640,118 C780,85 880,150 1020,110 C1100,90 1150,125 1180,100 L1180,160 Z" fill="#030101"/></svg>`;
  }
  const heroHTML = {
    st3: () => `<div class="fx-beam"></div><svg class="fx-fleet" viewBox="0 0 520 120" aria-hidden="true">${[[40,20,1],[150,62,.7],[250,12,.55],[330,78,.85],[430,34,.6]].map(([x,y,k],n)=>`<g class="fl f${n}" transform="translate(${x} ${y}) scale(${k})"><path d="M0,14 L70,0 L96,10 L70,20 Z M20,12 L8,30 L40,18 Z M48,4 L56,-12 L66,2 Z" fill="#05020a" stroke="#d9deee" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="14" r="2.6" fill="#ff3a50"/></g>`).join('')}</svg>`,
    st2: () => `<div class="fx-astro"><div class="astro-glow"></div><div class="astro-3d"><i class="a1"></i><i class="a2"></i><i class="a3"></i><i class="a4"></i></div><div class="astro-orb"></div>${[0, 1, 2, 3].map(i => `<b class="astro-star s${i}"></b>`).join('')}</div>`,
    st: () => `<div class="fx-vortex"></div>`,
    vd: () => `<div class="fx-portal"><div class="core"></div><div class="ring r1"></div><div class="ring r2"></div><div class="ring r3"></div></div>
      <svg class="fx-rail" viewBox="0 0 1100 140" preserveAspectRatio="none" aria-hidden="true"><path id="railA" d="M-10,120 C150,40 260,150 420,70 C560,0 660,130 820,60 C940,10 1040,60 1110,30" fill="none" stroke="#f2922e" stroke-width="7" stroke-linecap="round" opacity=".85"/><path d="M-10,138 C150,58 260,168 420,88 C560,18 660,148 820,78 C940,28 1040,78 1110,48" fill="none" stroke="#f2922e" stroke-width="4" stroke-linecap="round" opacity=".5"/></svg>
      ${[0, 1, 2, 3, 4].map(i => `<i class="fx-spark" style="animation-delay:-${i * 1.7}s"></i>`).join('')}
      <svg class="fx-roots" viewBox="0 0 430 150" aria-hidden="true"><g stroke="#10202b" stroke-width="5" fill="none" stroke-linecap="round"><path d="M120,150 C110,100 80,90 70,40 M105,110 C80,100 50,110 30,80 M130,140 C150,90 140,60 170,20 M150,100 C190,90 210,60 230,30"/><path d="M300,150 C310,100 340,90 360,40 M315,110 C340,100 370,112 400,80 M290,140 C270,90 280,60 250,20"/></g></svg>`,
    vd2: () => `<div class="fx-mask"><svg viewBox="0 0 240 200" aria-hidden="true"><defs><clipPath id="mkL"><rect x="0" y="0" width="120" height="200"/></clipPath><clipPath id="mkR"><rect x="120" y="0" width="120" height="200"/></clipPath>
      <path id="mkP" d="M62,22 C92,6 148,6 178,22 C206,42 208,92 182,124 C166,144 150,152 120,184 C90,152 74,144 58,124 C32,92 34,42 62,22Z"/></defs>
      <g clip-path="url(#mkL)" class="mk-l"><use href="#mkP" fill="rgba(217,164,65,.10)" stroke="#e9b955" stroke-width="3"/><path d="M52,70 C70,56 100,62 112,84 C92,92 66,92 52,70Z" fill="rgba(233,185,85,.5)"/><path d="M96,112 C106,130 112,142 120,160" stroke="#e9b955" stroke-width="2" fill="none"/></g>
      <g clip-path="url(#mkR)" class="mk-r"><use href="#mkP" fill="rgba(140,80,255,.14)" stroke="#b985ff" stroke-width="3"/><path d="M188,70 C170,56 140,62 128,84 C148,92 174,92 188,70Z" fill="rgba(185,133,255,.55)"/><path d="M144,112 C134,130 128,142 120,160" stroke="#b985ff" stroke-width="2" fill="none"/></g>
      <path d="M120,10 L120,186" stroke="#fff" stroke-width="1" class="mk-seam" opacity=".6"/></svg>
      <i class="mk-ring r1"></i><i class="mk-ring r2"></i>${[0, 1, 2, 3, 4, 5].map(i => `<b class="mk-shard s${i}"></b>`).join('')}</div>`,
    ds1: () => '',
    ds2: () => `<div class="fx-herodawn"></div>`
  };

  function schedule() {
    timers.forEach(clearTimeout); timers = [];
    if (cfg.preset === 'performance') return;
    const loop = (fn, a, b) => { const go = () => { if (!document.hidden && cfg.preset !== 'performance') fn(); timers.push(setTimeout(go, rnd(a, b))); }; timers.push(setTimeout(go, rnd(a * .4, b * .6))); };
    if (theme === 'st') {
      loop(() => { shoots.push({ x: rnd(W * .2, W), y: rnd(0, H * .4), vx: -rnd(500, 800), vy: rnd(260, 420), life: 0, max: rnd(.7, 1.1) }); }, 7000, 16000);
      loop(() => { const s = document.getElementById('fxShip'); if (!s) return; s.classList.remove('go'); void s.offsetWidth; s.style.top = rnd(8, 40) + '%'; s.classList.add('go'); }, 38000, 70000);
    }
    if (theme === 'st2') {
      loop(() => { const e = document.getElementById('fxEyes'); if (!e) return; e.classList.remove('go'); void e.offsetWidth; e.style.left = rnd(30, 74) + '%'; e.style.top = rnd(9, 46) + '%'; e.classList.add('go'); }, 14000, 28000);
    }
    if (theme === 'st3') {
      loop(() => { const f = document.getElementById('fxFlash'); if (!f) return; f.classList.remove('go'); void f.offsetWidth; f.style.setProperty('--fx', rnd(15, 85).toFixed(0) + '%'); f.classList.add('go'); }, 9000, 22000);
      loop(() => { const s = document.getElementById('fxWarship'); if (!s) return; s.classList.remove('go'); void s.offsetWidth; s.style.top = rnd(6, 38) + '%'; s.classList.add('go'); }, 36000, 64000);
    }
    if (theme === 'ds1') {
      loop(() => { const f = document.getElementById('fxFlicker'); if (!f) return; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }, 9000, 22000);
    }
  }

  window.DIFX = {
    init(B, o) {
      theme = B.book.theme; root = o.root;
      root.innerHTML = '<canvas id="fxCanvas"></canvas>' + (rootHTML[theme]?.() || '');
      cvs = root.querySelector('#fxCanvas'); ctx = cvs.getContext('2d');
      document.body.classList.add('fx-' + theme);
      addEventListener('resize', () => { clearTimeout(window.__dfx); window.__dfx = setTimeout(resize, 150); });
      addEventListener('mousemove', e => {
        mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight;
        if ((theme === 'st2' || theme === 'st3') && run && performance.now() - lastTrail > 45) {
          lastTrail = performance.now(); if (trail.length > 40) trail.shift();
          trail.push({ x: e.clientX + rnd(-8, 8), y: e.clientY + rnd(-8, 8), vx: rnd(-8, 8), vy: -rnd(8, 30), life: rnd(.6, 1.2), col: SPR[theme][trail.length % 3][0] });
        }
        if (theme === 'ds1') document.body.classList.toggle('ink-away', e.clientX > innerWidth - 230 || e.clientY > innerHeight - 150 || e.clientX < 300);
        if (cfg.lantern) { document.body.style.setProperty('--lx', e.clientX + 'px'); document.body.style.setProperty('--ly', e.clientY + 'px'); }
      }, { passive: true });
      document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
      resize();
    },
    configure(c) {
      const prev = cfg.preset; cfg = Object.assign(cfg, c);
      document.body.classList.toggle('fx-light', cfg.preset === 'balanced');
      if (!cvs) return;
      if (cfg.preset === 'performance') stop(); else { if (prev !== cfg.preset) { resize(); } start(); }
      schedule();
    },
    afterRender() {
      const h = document.getElementById('heroFx');
      if (h) h.innerHTML = heroHTML[theme]?.() || '';
    },
    transition() {
      if (theme === 'st2') { const d = document.getElementById('fxDive'); if (d) { d.classList.remove('go'); void d.offsetWidth; d.classList.add('go'); } }
      if (theme === 'st3') { const d = document.getElementById('fxSlash'); if (d) { d.classList.remove('go'); void d.offsetWidth; d.classList.add('go'); } }
      if (theme === 'st') { const hz = document.getElementById('fxHyper'); if (hz) { hz.classList.remove('go'); void hz.offsetWidth; hz.classList.add('go'); } }
    },
    suspend() { stop(); timers.forEach(clearTimeout); timers=[]; },
    resume() { start(); schedule(); },
    contemplate(on) {
      document.body.classList.toggle('fx-max', on);
    }
  };
})();
