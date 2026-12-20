/* 宿舍灭虫行动 / Dorm Bug Hunt: game loop, input, scoring. All player-facing text comes from i18n.js. */
(function () {
  'use strict';
  const D = window.DORM, W = D.W, H = D.H, ROUND = 60;
  const $ = id => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d'), stage = $('stage');
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TOOLS = { slipper: { r: 24 }, swatter: { r: 32 }, tape: { r: 22 } };
  const BUGS = { roach: { r: 11, pts: 10 }, mosquito: { r: 9, pts: 8 }, stink: { r: 12, pts: 15 }, moth: { r: 12, pts: 6 } };
  const T = (k, v) => window.I18N.t(k, v);
  const TC = { good: '#23794a', bad: '#c8392b', warn: '#a8640a', muted: '#56675e' };

  const S = {
    scene: 'indoor', tool: 'slipper', running: false, time: ROUND, score: 0, stink: 0,
    bugs: [], fx: [], texts: [], clouds: [], decals: [], spawnT: 0, combo: 0, lastKill: -9,
    shake: 0, t: 0, ptr: null, muted: false, stats: null
  };
  let dpr = 1, scale = 1, bg = null;
  const rand = (a, b) => a + Math.random() * (b - a);
  const sc = () => D.scenes[S.scene];

  function loadBest() { try { return JSON.parse(localStorage.getItem('dorm-bug-best') || '{}') || {}; } catch (e) { return {}; } }
  function saveBest(b) { try { localStorage.setItem('dorm-bug-best', JSON.stringify(b)); } catch (e) { /* storage blocked */ } }
  const best = loadBest();

  /* ---------- sizing ---------- */
  function resize() {
    const avail = document.querySelector('.tools').clientWidth;
    const maxH = Math.max(380, window.innerHeight - 250);
    const w = Math.floor(Math.min(avail, 520, maxH * W / H)), h = Math.floor(w * H / W);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; stage.style.width = w + 'px';
    scale = w / W; buildBg();
  }
  function buildBg() {
    bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
    const b = bg.getContext('2d'); b.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0); sc().draw(b);
  }

  /* ---------- spawning ---------- */
  function edge(maxY) {
    const s = Math.floor(Math.random() * 3);
    if (s === 0) return { x: rand(30, W - 30), y: -16 };
    if (s === 1) return { x: -16, y: rand(30, maxY) };
    return { x: W + 16, y: rand(30, maxY) };
  }
  const zonePt = z => ({ x: rand(z.x + 8, z.x + z.w - 8), y: rand(z.y + 8, z.y + z.h - 8) });
  const anyZone = () => { const c = sc().crawl; return c[Math.floor(Math.random() * c.length)]; };
  function pickType(mix) { let r = Math.random(); for (const k in mix) { r -= mix[k]; if (r <= 0) return k; } return 'stink'; }

  function makeBug(type, demo) {
    const s = sc(), b = { type, t: 0, life: demo ? 1e9 : rand(6.5, 9.5), ang: rand(0, 6.28), state: 'move', demo: !!demo };
    if (type === 'roach') {
      const f = s.floor;
      if (s.drain && Math.random() < 0.65) { b.x = s.drain.x; b.y = s.drain.y; b.emerge = 0.5; }
      else { const l = Math.random() < 0.5; b.x = l ? -14 : W + 14; b.y = rand(f.y0, f.y1); }
      b.speed = rand(90, 135); b.ang = Math.atan2(rand(f.y0, f.y1) - b.y, W / 2 + rand(-110, 110) - b.x);
      b.turn = rand(0.4, 1); b.pause = 0;
    } else if (type === 'mosquito') {
      Object.assign(b, edge(H - 80)); b.tx = rand(40, W - 40); b.ty = rand(40, H - 100); b.speed = rand(62, 88); b.ph = rand(0, 6);
    } else if (type === 'stink') {
      b.zone = anyZone(); const p = zonePt(b.zone);
      Object.assign(b, edge(320)); b.tx = p.x; b.ty = p.y; b.state = 'fly'; b.speed = rand(16, 28); b.turn = rand(0.8, 2);
    } else {
      Object.assign(b, edge(300)); b.state = 'fly'; b.orbR = rand(24, 58); b.orbA = rand(0, 6.28);
      b.orbW = rand(2.2, 3.4) * (Math.random() < 0.5 ? -1 : 1);
      b.tx = s.bulb.x + Math.cos(b.orbA) * b.orbR; b.ty = s.bulb.y + 18 + Math.sin(b.orbA) * b.orbR * 0.7;
    }
    return b;
  }
  function demo() {
    S.bugs = []; const s = sc();
    const types = S.scene === 'indoor' ? ['roach', 'stink', 'mosquito', 'stink'] : ['stink', 'moth', 'roach', 'stink', 'mosquito'];
    for (const ty of types) {
      const b = makeBug(ty, true);
      if (ty === 'roach') { b.x = rand(60, W - 60); b.y = rand(s.floor.y0, s.floor.y1); b.emerge = 0; }
      else if (ty === 'mosquito') { b.x = rand(60, W - 60); b.y = rand(60, 380); }
      else if (ty === 'stink') { const p = zonePt(b.zone); b.x = p.x; b.y = p.y; b.state = 'move'; }
      else { b.state = 'orbit'; b.x = b.tx; b.y = b.ty; }
      S.bugs.push(b);
    }
  }

  /* ---------- movement ---------- */
  function flyTo(b, dt, sp) {
    const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy), st = sp * dt;
    b.ang = Math.atan2(dy, dx);
    if (d <= st) { b.x = b.tx; b.y = b.ty; return true; }
    b.x += dx / d * st; b.y += dy / d * st; return false;
  }
  function moveBug(b, dt) {
    const s = sc();
    if (b.type === 'roach') {
      if (b.emerge > 0) { b.emerge -= dt; return; }
      if (b.pause > 0) { b.pause -= dt; return; }
      b.x += Math.cos(b.ang) * b.speed * dt; b.y += Math.sin(b.ang) * b.speed * dt;
      if (b.leaving) { if (b.x < -24 || b.x > W + 24) gone(b, true); return; }
      b.turn -= dt;
      if (b.turn <= 0) { b.turn = rand(0.35, 1.1); b.ang += rand(-1.5, 1.5); if (Math.random() < 0.35) b.pause = rand(0.15, 0.55); }
      const f = s.floor;
      if (b.y < f.y0) { b.y = f.y0; b.ang = -b.ang; } else if (b.y > f.y1) { b.y = f.y1; b.ang = -b.ang; }
      if (b.t > 0.9) { if (b.x < 14) { b.x = 14; b.ang = Math.PI - b.ang; } else if (b.x > W - 14) { b.x = W - 14; b.ang = Math.PI - b.ang; } }
      if (b.t > b.life) { b.leaving = true; b.ang = b.x < W / 2 ? Math.PI : 0; b.speed = Math.max(b.speed, 150); b.pause = 0; }
    } else if (b.type === 'mosquito') {
      b.ph += dt;
      if (!b.leaving && Math.hypot(b.tx - b.x, b.ty - b.y) < 14) { b.tx = rand(30, W - 30); b.ty = rand(30, H - 90); }
      const a = Math.atan2(b.ty - b.y, b.tx - b.x) + Math.sin(b.ph * 6) * 0.9;
      b.ang = a; b.x += Math.cos(a) * b.speed * dt; b.y += Math.sin(a) * b.speed * dt + Math.sin(b.ph * 13) * 0.5;
      if (b.leaving) { if (b.y > H + 12) gone(b, true); }
      else if (b.t > b.life) { b.leaving = true; b.tx = rand(W * 0.3, W * 0.7); b.ty = H + 40; b.speed *= 1.4; }
    } else if (b.type === 'stink') {
      if (b.state === 'fly') {
        if (flyTo(b, dt, b.leaving ? 110 : 130)) { if (b.leaving) gone(b, true); else { b.state = 'move'; b.ang = rand(0, 6.28); } }
        return;
      }
      b.turn -= dt;
      if (b.turn <= 0) {
        b.turn = rand(0.8, 2.2); b.ang += rand(-1.3, 1.3);
        if (Math.random() < 0.14 && b.t < b.life - 2.5) { b.zone = anyZone(); const p = zonePt(b.zone); b.tx = p.x; b.ty = p.y; b.state = 'fly'; return; }
      }
      b.x += Math.cos(b.ang) * b.speed * dt; b.y += Math.sin(b.ang) * b.speed * dt;
      const z = b.zone;
      if (b.x < z.x || b.x > z.x + z.w) { b.x = Math.max(z.x, Math.min(z.x + z.w, b.x)); b.ang = Math.PI - b.ang; }
      if (b.y < z.y || b.y > z.y + z.h) { b.y = Math.max(z.y, Math.min(z.y + z.h, b.y)); b.ang = -b.ang; }
      if (b.t > b.life) { const hd = s.hide[Math.floor(Math.random() * s.hide.length)]; b.hideName = hd.n; b.tx = hd.x; b.ty = hd.y; b.state = 'fly'; b.leaving = true; }
    } else {
      if (b.state === 'fly') { if (flyTo(b, dt, b.leaving ? 140 : 120)) { if (b.leaving) gone(b, true); else b.state = 'orbit'; } return; }
      b.orbA += b.orbW * dt;
      const j = Math.sin(b.t * 9) * 6, bl = s.bulb;
      const tx = bl.x + Math.cos(b.orbA) * (b.orbR + j), ty = bl.y + 18 + Math.sin(b.orbA) * (b.orbR * 0.7 + j);
      b.ang = Math.atan2(ty - b.y, tx - b.x);
      const k = Math.min(1, dt * 8); b.x += (tx - b.x) * k; b.y += (ty - b.y) * k;
      if (b.t > b.life) { b.leaving = true; b.state = 'fly'; b.tx = rand(0, W); b.ty = -30; }
    }
  }

  /* ---------- scoring ---------- */
  const text = (x, y, s, c) => S.texts.push({ x, y, s, c, t: 0 });
  function addScore(v) { S.score = Math.max(0, S.score + v); }
  function addStink(v) { S.stink = Math.min(100, S.stink + v); if (S.stink >= 100 && S.running) end(true); }
  function cloud(x, y, k) {
    const bl = [];
    for (let i = 0; i < 5; i++) bl.push({ dx: rand(-26, 26) * k, dy: rand(-22, 14) * k, r: rand(28, 46) * k, v: rand(-6, 6) });
    S.clouds.push({ x, y, t: 0, life: 5.5, bl });
  }
  function gone(b, esc) {
    b.gone = true;
    if (!esc || b.demo || !S.running) return;
    S.stats.escaped++;
    const cx = Math.max(60, Math.min(W - 60, b.x));
    if (b.type === 'roach') { addScore(-3); text(cx, b.y - 14, T('float.roachEscaped'), 'bad'); }
    else if (b.type === 'mosquito') { addScore(-3); text(cx, H - 40, T('float.bitten'), 'bad'); }
    else if (b.type === 'stink') { addScore(-4); cloud(b.x, b.y, 0.55); text(b.x, b.y - 16, T('float.hid', { place: T('hide.' + b.hideName) }), 'bad'); addStink(12); }
    else text(cx, 40, T('float.mothGone'), 'muted');
  }
  function kill(b, kind) {
    b.dead = true; b.dk = kind; b.dt = 0; b.tapeRot = rand(-0.4, 0.4);
    S.combo = (S.t - S.lastKill < 1.5) ? S.combo + 1 : 1; S.lastKill = S.t;
    const p = BUGS[b.type].pts + (S.combo > 1 ? (S.combo - 1) * 2 : 0);
    addScore(p); S.stats[b.type]++;
    text(b.x, b.y - 16, '+' + p + (S.combo > 1 ? T('float.combo', { n: S.combo }) : ''), 'good');
    if (kind === 'splat') S.decals.push({ x: b.x, y: b.y, a: b.ang, t: 0, col: 'rgba(92,52,24,' });
    sfx('kill');
  }
  function squash(b, tool) {
    b.dead = true; b.dk = tool === 'slipper' ? 'splat' : 'zap'; b.dt = 0; S.combo = 0; S.stats.squash++;
    addScore(-5); cloud(b.x, b.y, tool === 'slipper' ? 1 : 0.8);
    text(b.x, b.y - 18, T('float.stinky'), 'bad');
    if (tool === 'slipper') S.decals.push({ x: b.x, y: b.y, a: b.ang, t: 0, col: 'rgba(120,140,40,' });
    sfx('stink'); addStink(tool === 'slipper' ? 28 : 20);
  }
  function dodge(b) {
    S.combo = 0; sfx('miss');
    if (b.type === 'roach') { b.speed = Math.min(230, b.speed * 1.3); b.ang += Math.PI + rand(-0.6, 0.6); b.pause = 0; }
    else if (b.type === 'mosquito') { b.tx = rand(30, W - 30); b.ty = rand(30, H - 90); b.speed = Math.min(140, b.speed * 1.15); b.ph += 2; }
    else if (b.type === 'moth') { b.orbW *= -1.2; b.orbR = rand(24, 60); }
  }
  function hit(x, y) {
    const tool = S.tool;
    S.fx.push({ tool, x, y, t: 0, rot: tool === 'swatter' ? 0 : rand(-0.45, 0.45), sp: Array.from({ length: 7 }, () => ({ a: rand(0, 6.28), l: rand(10, 24) })) });
    if (tool === 'slipper' && !reduce) S.shake = 5;
    sfx(tool);
    if (!S.running) return;
    let pick = null, bd = 1e9;
    for (const b of S.bugs) {
      if (b.dead || b.gone || b.emerge > 0.25) continue;
      const d = Math.hypot(b.x - x, b.y - y);
      if (d < TOOLS[tool].r + BUGS[b.type].r && d < bd) { bd = d; pick = b; }
    }
    if (!pick) { S.combo = 0; return; }
    const t = pick.type;
    if (t === 'roach') {
      if (tool === 'slipper') kill(pick, 'splat');
      else { dodge(pick); text(pick.x, pick.y - 16, T(tool === 'tape' ? 'float.roachTape' : 'float.roachZap'), 'warn'); }
    } else if (t === 'mosquito' || t === 'moth') {
      if (tool === 'swatter') kill(pick, 'zap');
      else { dodge(pick); text(pick.x, pick.y - 16, T(tool === 'slipper' ? 'float.flySlipper' : 'float.flyTape'), 'warn'); }
    } else if (tool === 'tape') kill(pick, 'tape');
    else squash(pick, tool);
  }

  /* ---------- round flow ---------- */
  function grade(s, stunk) {
    const k = stunk ? 'fail' : s >= 420 ? 'excellent' : s >= 260 ? 'good' : s >= 130 ? 'pass' : 'fail';
    return [T('grade.' + k), T(stunk ? 'grade.stunkNote' : 'grade.' + k + 'Note')];
  }
  function start() {
    Object.assign(S, { running: true, time: ROUND, score: 0, stink: 0, bugs: [], fx: [], texts: [], clouds: [], decals: [], spawnT: 0.4, combo: 0, lastKill: -9 });
    S.stats = { roach: 0, mosquito: 0, stink: 0, moth: 0, squash: 0, escaped: 0 };
    $('startPanel').hidden = true; $('endPanel').hidden = true; audio();
  }
  let lastEnd = null;
  function end(stunk) {
    S.running = false;
    const s = Math.round(S.score), prev = best[S.scene] || 0;
    if (s > prev) { best[S.scene] = s; saveBest(best); }
    lastEnd = { s, prev, stunk, st: S.stats, scene: S.scene, date: new Date() };
    renderEnd(true);
    $('endPanel').hidden = false; sfx(stunk ? 'stink' : 'end');
  }
  /* Fills the inspection sheet from the last result; re-run on language change. */
  function renderEnd(animate) {
    const e = lastEnd; if (!e) return;
    const g = grade(e.s, e.stunk), st = e.st, d = e.date;
    const n = v => T('end.count', { n: v });
    $('endDate').textContent = d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate();
    $('r-scene').textContent = T('scene.' + e.scene);
    $('r-roach').textContent = n(st.roach); $('r-mosquito').textContent = n(st.mosquito);
    $('r-moth').textContent = n(st.moth); $('r-stink').textContent = n(st.stink);
    $('r-squash').textContent = T('end.times', { n: st.squash }); $('r-escaped').textContent = n(st.escaped);
    $('row-moth').hidden = e.scene !== 'balcony';
    $('endScore').textContent = e.s;
    const stamp = $('stamp'); stamp.textContent = g[0];
    if (animate) { stamp.style.animation = 'none'; void stamp.offsetWidth; stamp.style.animation = ''; }
    let note = T('end.sentence', { s: g[1] });
    if (e.s > e.prev && e.prev > 0) note += T('end.newBest'); else if (e.prev > 0) note += T('end.best', { n: e.prev });
    $('endNote').textContent = note;
    $('switchBtn').textContent = T(e.scene === 'indoor' ? 'end.toBalcony' : 'end.toIndoor');
  }
  /* Text that depends on the current scene or state (static text is handled by i18n.js). */
  function refreshText() {
    const name = S.scene;
    $('startTitle').textContent = T('start.title', { scene: T('scene.' + name) });
    $('sceneNote').textContent = T('note.' + name); $('tip').innerHTML = T('tip.' + name);
    const bl = $('bestLine'); bl.hidden = !best[name]; bl.textContent = best[name] ? T('start.best', { n: best[name] }) : '';
    $('muteBtn').textContent = T(S.muted ? 'ui.soundOff' : 'ui.soundOn');
    renderEnd(false);
  }
  function setScene(name) {
    S.scene = name; S.running = false;
    document.querySelectorAll('.seg').forEach(b => b.setAttribute('aria-selected', String(b.dataset.scene === name)));
    Object.assign(S, { fx: [], texts: [], clouds: [], decals: [], stink: 0, score: 0, time: ROUND });
    buildBg(); demo();
    refreshText();
    document.querySelectorAll('.guide li').forEach(li => { li.hidden = !li.dataset.in.split(' ').includes(name); });
    $('endPanel').hidden = true; $('startPanel').hidden = false;
  }
  function setTool(t) {
    S.tool = t;
    document.querySelectorAll('.tool').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === t)));
  }

  /* ---------- sound ---------- */
  let ac = null, nbuf = null;
  function audio() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  }
  function tone(type, f0, f1, dur, vol, delay) {
    if (!ac || S.muted) return;
    const t0 = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, type, freq) {
    if (!ac || S.muted) return;
    if (!nbuf) { nbuf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.4), ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t0 = ac.currentTime;
    s.buffer = nbuf; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t0); s.stop(t0 + dur);
  }
  function sfx(k) {
    switch (k) {
      case 'slipper': noise(0.09, 0.6, 'lowpass', 900); tone('sine', 140, 50, 0.12, 0.35); break;
      case 'swatter': tone('sawtooth', 2200, 500, 0.13, 0.06); noise(0.08, 0.15, 'highpass', 3000); break;
      case 'tape': noise(0.16, 0.18, 'bandpass', 2500); break;
      case 'kill': tone('triangle', 620, 1240, 0.12, 0.12, 0.04); break;
      case 'miss': tone('sine', 420, 300, 0.12, 0.06, 0.03); break;
      case 'stink': tone('square', 220, 70, 0.4, 0.05); break;
      case 'end': tone('triangle', 520, 780, 0.15, 0.12); tone('triangle', 780, 1040, 0.2, 0.12, 0.15); break;
    }
  }

  /* ---------- update + render ---------- */
  function update(dt) {
    S.t += dt;
    if (S.running) {
      S.time -= dt;
      if (S.time <= 0) { S.time = 0; end(false); }
      const prog = 1 - S.time / ROUND;
      S.spawnT -= dt;
      const live = S.bugs.filter(b => !b.dead && !b.gone && !b.leaving).length;
      if (S.running && S.spawnT <= 0 && live < 5 + Math.floor(prog * 5)) { S.bugs.push(makeBug(pickType(sc().mix))); S.spawnT = rand(1.0, 1.4) - prog * 0.55; }
      S.stink = Math.max(0, S.stink - dt * 1.5);
    }
    for (const b of S.bugs) {
      if (b.gone) continue;
      if (b.dead) { b.dt += dt; if (b.dt > 0.7) b.gone = true; continue; }
      b.t += dt; moveBug(b, dt);
    }
    S.bugs = S.bugs.filter(b => !b.gone);
    for (const arr of [S.fx, S.texts, S.clouds, S.decals]) for (const o of arr) o.t += dt;
    S.fx = S.fx.filter(o => o.t < 0.5); S.texts = S.texts.filter(o => o.t < 1.1);
    S.clouds = S.clouds.filter(o => o.t < o.life); S.decals = S.decals.filter(o => o.t < 6);
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 40);
  }

  function drawBug(b) {
    const sp = D.sprites[b.type];
    ctx.save(); ctx.translate(b.x, b.y);
    if (b.dead) {
      const k = b.dt / 0.7;
      if (b.dk === 'splat') { ctx.rotate(b.ang); ctx.globalAlpha = Math.max(0, 1 - k); ctx.scale(1.25, 0.6); sp(ctx, 0); }
      else if (b.dk === 'zap') { ctx.translate(0, b.dt * b.dt * 420); ctx.rotate(b.ang + b.dt * 14); ctx.globalAlpha = Math.max(0, 1 - k); sp(ctx, 0); }
      else { ctx.translate(0, -b.dt * 80); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, k - 0.3) / 0.7); ctx.rotate(b.ang); sp(ctx, 0); ctx.rotate(-b.ang + b.tapeRot); D.tapeStrip(ctx); }
    } else {
      if (b.emerge > 0) ctx.globalAlpha = Math.max(0.15, 1 - b.emerge / 0.5);
      ctx.rotate(b.ang); sp(ctx, b.t);
    }
    ctx.restore();
  }
  function drawDecal(d) {
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.a);
    ctx.fillStyle = d.col + Math.max(0, 0.5 * (1 - d.t / 6)) + ')';
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 8, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, 4, 5, 3, 0.6, 0, 7); ctx.ellipse(-9, -5, 4, 3, -0.4, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawCloud(c) {
    const a = 0.7 * (1 - c.t / c.life) * Math.min(1, c.t / 0.25), gr = Math.min(1, c.t / 0.6) * (1 + c.t * 0.12);
    for (const b of c.bl) {
      const x = c.x + b.dx * gr + b.v * c.t, y = c.y + b.dy * gr - c.t * 6, r = b.r * gr + 2;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(176,188,64,' + a + ')'); g.addColorStop(0.6, 'rgba(150,170,60,' + a * 0.6 + ')'); g.addColorStop(1, 'rgba(150,170,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(96,120,30,' + a + ')'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const x0 = c.x + i * 14, y0 = c.y - 20 - c.t * 14; ctx.beginPath();
      for (let j = 0; j <= 12; j++) { const yy = y0 - j * 2.2, xx = x0 + Math.sin(j * 0.9 + c.t * 6 + i) * 4; if (j) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
      ctx.stroke();
    }
  }
  function drawFx(f) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
    if (f.tool === 'slipper') {
      const s = f.t < 0.07 ? 1.7 - f.t / 0.07 * 0.7 : 1;
      ctx.globalAlpha = f.t < 0.18 ? 1 : Math.max(0, 1 - (f.t - 0.18) / 0.2); ctx.scale(s, s); D.tools.slipper(ctx);
    } else if (f.tool === 'swatter') {
      ctx.globalAlpha = Math.max(0, 1 - f.t / 0.4); ctx.scale(1.3, 1.3); D.tools.swatter(ctx);
      if (f.t < 0.22) {
        ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.6;
        for (const p of f.sp) { const l = p.l * (1 + f.t * 4); ctx.beginPath(); ctx.moveTo(Math.cos(p.a) * 5, Math.sin(p.a) * 5); ctx.lineTo(Math.cos(p.a) * l + rand(-3, 3), Math.sin(p.a) * l + rand(-3, 3)); ctx.stroke(); }
      }
    } else { ctx.globalAlpha = Math.max(0, 1 - f.t / 0.5); D.tapeStrip(ctx); }
    ctx.restore();
  }
  function drawText(t) {
    const k = t.t / 1.1;
    ctx.save(); ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    ctx.font = '16px "ZCOOL KuaiLe","PingFang SC","Microsoft YaHei",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const x = Math.max(64, Math.min(W - 64, t.x)), y = Math.max(20, t.y - t.t * 30);
    ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(251,252,249,.92)'; ctx.strokeText(t.s, x, y);
    ctx.fillStyle = TC[t.c]; ctx.fillText(t.s, x, y); ctx.restore();
  }
  function drawCursor() {
    const p = S.ptr, r = TOOLS[S.tool].r;
    ctx.save(); ctx.strokeStyle = 'rgba(29,43,36,.5)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.translate(p.x + r + 8, p.y + r + 4); ctx.scale(0.6, 0.6); ctx.globalAlpha = 0.9; D.tools[S.tool](ctx);
    ctx.restore();
  }
  const ORDER = { roach: 0, stink: 1, moth: 2, mosquito: 3 };
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const sh = S.shake * dpr, ox = sh ? rand(-sh, sh) : 0, oy = sh ? rand(-sh, sh) : 0;
    ctx.fillStyle = '#fbfcf9'; ctx.fillRect(0, 0, cv.width, cv.height);
    if (bg) ctx.drawImage(bg, ox, oy);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, ox, oy);
    const s = sc();
    if (s.bulb) {
      const g = ctx.createRadialGradient(s.bulb.x, s.bulb.y, 4, s.bulb.x, s.bulb.y, 90), a = 0.32 + Math.sin(S.t * 23) * 0.03;
      g.addColorStop(0, 'rgba(255,236,170,' + a + ')'); g.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = g; ctx.fillRect(s.bulb.x - 90, s.bulb.y - 90, 180, 180);
    }
    S.decals.forEach(drawDecal);
    S.bugs.slice().sort((a, b) => ORDER[a.type] - ORDER[b.type]).forEach(drawBug);
    S.clouds.forEach(drawCloud);
    if (S.stink > 1) { ctx.fillStyle = 'rgba(150,165,50,' + (S.stink / 100 * 0.22) + ')'; ctx.fillRect(0, 0, W, H); }
    S.fx.forEach(drawFx);
    S.texts.forEach(drawText);
    if (S.ptr && S.running) drawCursor();
  }
  let lastHud = '';
  function hud() {
    const a = Math.round(S.score), b = Math.ceil(S.time), c = Math.round(S.stink), key = a + '|' + b + '|' + c;
    if (key === lastHud) return; lastHud = key;
    $('score').textContent = a; $('time').textContent = b; $('stinkNum').textContent = c;
    const bar = $('stinkBar'); bar.style.width = c + '%';
    bar.style.backgroundColor = c < 40 ? 'var(--good)' : c < 70 ? 'var(--warn)' : 'var(--stamp)';
  }

  /* ---------- input ---------- */
  function pt(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); audio(); const p = pt(e); S.ptr = e.pointerType === 'mouse' ? p : null; hit(p.x, p.y); });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') S.ptr = pt(e); });
  cv.addEventListener('pointerleave', () => { S.ptr = null; });
  document.querySelectorAll('.tool').forEach(b => b.addEventListener('click', () => setTool(b.dataset.tool)));
  document.querySelectorAll('.seg').forEach(b => b.addEventListener('click', () => setScene(b.dataset.scene)));
  window.addEventListener('keydown', e => { const m = { '1': 'slipper', '2': 'swatter', '3': 'tape' }[e.key]; if (m) setTool(m); });
  $('startBtn').addEventListener('click', start);
  $('againBtn').addEventListener('click', start);
  $('switchBtn').addEventListener('click', () => setScene(S.scene === 'indoor' ? 'balcony' : 'indoor'));
  $('muteBtn').addEventListener('click', e => {
    S.muted = !S.muted; e.currentTarget.textContent = T(S.muted ? 'ui.soundOff' : 'ui.soundOn');
    e.currentTarget.setAttribute('aria-pressed', String(S.muted));
  });
  window.addEventListener('langchange', refreshText);
  let rz = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(resize); });

  /* guide icons */
  const MINI = { roach: 0.85, mosquito: 1.35, stink: 1.25, moth: 1.15 };
  document.querySelectorAll('canvas.mini').forEach(m => {
    const r = Math.min(window.devicePixelRatio || 1, 2), c = m.getContext('2d');
    m.width = 40 * r; m.height = 40 * r; c.scale(r, r); c.translate(20, 22); c.rotate(-Math.PI / 2 + 0.35);
    const k = MINI[m.dataset.bug]; c.scale(k, k); D.sprites[m.dataset.bug](c, 0.3);
  });

  resize(); setScene('indoor');
  let last = performance.now();
  function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); render(); hud(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
})();
