/* 宿舍灭虫行动: scene backgrounds, bug sprites and tool drawings. World is 400 x 560. */
(function () {
  'use strict';
  const W = 400, H = 560, TAU = Math.PI * 2;

  function rr(c, x, y, w, h, r) {
    r = Math.min(r || 0, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function box(c, x, y, w, h, fill, stroke, r) {
    rr(c, x, y, w, h, r); c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.5; c.stroke(); }
  }
  function line(c, a, b, d, e) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
  function ell(c, x, y, rx, ry, rot, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); c.fillStyle = fill; c.fill(); }

  function floor(c, top, a, b) {
    const g = c.createLinearGradient(0, top, 0, H); g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fillRect(0, top, W, H - top);
    c.strokeStyle = 'rgba(100,92,78,.25)'; c.lineWidth = 1;
    let y = top, step = 14;
    while (y < H) { y += step; step *= 1.35; line(c, 0, y, W, y); }
    for (let i = -8; i <= 18; i++) { const x = i * 40 - 40; line(c, x, top, W / 2 + (x - W / 2) * 2, H); }
  }

  /* ---------- tools ---------- */
  function toolSlipper(c) {
    ell(c, 0, -7, 11, 14, 0, '#2d7fc1'); ell(c, 0, 10, 9, 11, 0, '#2d7fc1');
    ell(c, -3, -9, 4.5, 8, 0, 'rgba(255,255,255,.18)');
    rr(c, -13, -14, 26, 10, 5); c.fillStyle = '#1d5f97'; c.fill();
  }
  function tapeStrip(c) {
    rr(c, -20, -8, 40, 16, 2); c.fillStyle = 'rgba(246,224,130,.72)'; c.fill();
    c.strokeStyle = 'rgba(176,146,40,.55)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-18, -6, 36, 3);
  }
  function toolTape(c) {
    tapeStrip(c);
    c.beginPath(); c.arc(22, -18, 12, 0, TAU); c.fillStyle = '#efcf5c'; c.fill();
    c.strokeStyle = '#b8952a'; c.lineWidth = 1.2; c.stroke();
    c.beginPath(); c.arc(22, -18, 6, 0, TAU); c.fillStyle = '#fbfcf9'; c.fill();
  }
  function toolSwatter(c) {
    rr(c, -3, 22, 6, 30, 3); c.fillStyle = '#2f3a42'; c.fill();
    c.fillStyle = '#e0a91f'; c.fillRect(-4, 18, 8, 7);
    c.save(); c.beginPath(); c.ellipse(0, 0, 19, 21, 0, 0, TAU); c.clip();
    c.strokeStyle = 'rgba(70,80,90,.5)'; c.lineWidth = 0.8;
    for (let i = -20; i <= 20; i += 5) { line(c, i, -22, i, 22); line(c, -20, i, 20, i); }
    c.restore();
    c.strokeStyle = '#e0a91f'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(0, 0, 20, 22, 0, 0, TAU); c.stroke();
  }

  /* ---------- bugs (drawn facing +x, centred on body) ---------- */
  function roach(c, t) {
    c.lineCap = 'round'; c.strokeStyle = '#3a1e0e'; c.lineWidth = 1.3;
    const lx = [-5, 0, 5], lo = [-9, -2, 6];
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const ph = Math.sin(t * 32 + (i === 1 ? 0 : Math.PI) + (s > 0 ? Math.PI : 0)) * 2.6;
      c.beginPath(); c.moveTo(lx[i], 0); c.lineTo(lx[i] + lo[i] * 0.5 + ph, s * 8); c.lineTo(lx[i] + lo[i] + ph, s * 12.5); c.stroke();
    }
    c.lineWidth = 0.9; c.beginPath();
    c.moveTo(11, -1.5); c.quadraticCurveTo(19, -5, 25, -12);
    c.moveTo(11, 1.5); c.quadraticCurveTo(19, 5, 25, 12); c.stroke();
    ell(c, -1, 0, 11.5, 5.8, 0, '#7a4320');
    ell(c, -2.5, -1.8, 8, 2.2, 0, 'rgba(190,120,70,.55)');
    c.strokeStyle = '#4a250e'; c.lineWidth = 0.9; line(c, -12, 0, 4, 0);
    ell(c, 7.5, 0, 3.8, 4.8, 0, '#b98a52');
    ell(c, 8, 0, 1.6, 2.2, 0, '#5e3416');
    ell(c, 11, 0, 2, 2.6, 0, '#3a1e0e');
  }
  function mosquito(c, t) {
    c.lineCap = 'round'; c.strokeStyle = '#2a2a2a'; c.lineWidth = 0.7;
    for (const s of [-1, 1]) { line(c, 2, 0, -4, s * 12); line(c, 3, 0, 4, s * 13); line(c, 4, 0, 11, s * 11); }
    const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 70));
    ell(c, -1, -5 * f - 1, 7.5, 2.4, -0.35, 'rgba(190,215,230,.75)');
    ell(c, -1, 5 * f + 1, 7.5, 2.4, 0.35, 'rgba(190,215,230,.75)');
    ell(c, -5, 0, 7, 1.9, 0, '#2a2a2a');
    c.fillStyle = '#e8e8e8'; for (const x of [-9, -6, -3]) c.fillRect(x, -1.9, 1, 3.8);
    ell(c, 2.8, 0, 2.8, 2.3, 0, '#333'); ell(c, 6.3, 0, 1.6, 1.6, 0, '#222');
    c.lineWidth = 0.8; line(c, 7.5, 0, 14, 0);
  }
  function stink(c, t) {
    c.lineCap = 'round'; c.strokeStyle = '#3d332a'; c.lineWidth = 1.3;
    const lx = [-4, 1, 5];
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const ph = Math.sin(t * 14 + (i === 1 ? 0 : Math.PI) + (s > 0 ? Math.PI : 0)) * 1.8;
      c.beginPath(); c.moveTo(lx[i], s * 5); c.lineTo(lx[i] - 2 + ph, s * 11); c.lineTo(lx[i] - 5 + ph + i * 2, s * 14); c.stroke();
    }
    c.lineWidth = 1.1;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(12, s * 1.5); c.lineTo(17, s * 6); c.lineTo(22, s * 9); c.stroke(); }
    c.fillStyle = '#efe6d0'; for (const s of [-1, 1]) c.fillRect(17, s * 6 - 1, 2, 2);
    c.fillStyle = '#7c6a53'; c.beginPath();
    c.moveTo(13, 0); c.lineTo(8, -4); c.lineTo(5, -10); c.lineTo(-6, -8.5);
    c.quadraticCurveTo(-13, -6, -13, 0); c.quadraticCurveTo(-13, 6, -6, 8.5);
    c.lineTo(5, 10); c.lineTo(8, 4); c.closePath(); c.fill();
    c.fillStyle = '#958168'; c.beginPath(); c.moveTo(4, -5.5); c.lineTo(4, 5.5); c.lineTo(-7, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(45,34,24,.35)';
    for (const p of [[1, -6], [-3, -4], [-1, 6], [-5, 4], [6, -2], [6, 3], [-9, -2], [-9, 3]]) c.fillRect(p[0], p[1], 1.6, 1.6);
    ell(c, -10, 0, 2.8, 5, 0, '#4a3f33');
    c.fillStyle = '#ece2cb'; for (const y of [-7.6, 7.6]) for (const x of [-8, -3]) c.fillRect(x, y - 0.8, 2.2, 1.6);
    c.fillStyle = '#6a5a46'; c.beginPath(); c.moveTo(8, -3.4); c.lineTo(14, -1.6); c.lineTo(14, 1.6); c.lineTo(8, 3.4); c.closePath(); c.fill();
    ell(c, 10.5, -2.6, 1, 1, 0, '#2b2118'); ell(c, 10.5, 2.6, 1, 1, 0, '#2b2118');
  }
  function moth(c, t) {
    const f = 0.45 + 0.55 * Math.abs(Math.sin(t * 38));
    c.save(); c.scale(1, f);
    c.fillStyle = '#d4c6a6';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-2, 0); c.lineTo(-11, s * 11); c.quadraticCurveTo(-14, s * 4, -10, 0); c.closePath(); c.fill(); }
    c.fillStyle = '#b5a27e';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(4, 0); c.lineTo(-6, s * 15); c.quadraticCurveTo(-12, s * 12, -9, s * 5); c.lineTo(-2, 0); c.closePath(); c.fill(); }
    c.fillStyle = 'rgba(90,75,50,.45)';
    for (const s of [-1, 1]) { c.beginPath(); c.arc(-4, s * 8, 1.6, 0, TAU); c.fill(); }
    c.restore();
    ell(c, -2, 0, 7, 2.6, 0, '#8b7a5c'); ell(c, 5, 0, 2.4, 2.4, 0, '#7b6a4e');
    c.strokeStyle = '#6b5b40'; c.lineWidth = 0.9; c.lineCap = 'round';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(6, s); c.quadraticCurveTo(10, s * 4, 12, s * 8); c.stroke(); }
  }

  /* ---------- 室内: 上床下桌 ---------- */
  function indoor(c) {
    c.fillStyle = '#eef1ea'; c.fillRect(0, 0, W, 432);
    c.fillStyle = '#dfe5dc'; c.fillRect(0, 0, W, 8);
    c.fillStyle = '#a8cfb4'; c.fillRect(0, 272, W, 160);   // 墙裙
    c.fillStyle = '#7fb393'; c.fillRect(0, 268, W, 5);
    floor(c, 432, '#cbc5b8', '#e4dfd4');
    c.fillStyle = '#5f8f74'; c.fillRect(0, 426, W, 7);

    // window + curtain
    c.fillStyle = '#8a8f8c'; c.fillRect(248, 30, 148, 3);
    box(c, 264, 40, 120, 140, '#7c8e97', null, 3);
    let g = c.createLinearGradient(0, 44, 0, 176); g.addColorStop(0, '#b9dcef'); g.addColorStop(1, '#eaf3ee');
    c.fillStyle = g; c.fillRect(269, 45, 110, 130);
    c.fillStyle = '#bccdc2'; c.fillRect(272, 128, 26, 47); c.fillRect(302, 112, 30, 63); c.fillRect(338, 136, 38, 39);
    c.fillStyle = '#dbe6de'; for (let y = 118; y < 170; y += 10) { c.fillRect(306, y, 6, 4); c.fillRect(320, y, 6, 4); }
    c.fillStyle = '#7c8e97'; c.fillRect(322, 45, 4, 130); c.fillRect(269, 108, 110, 3);
    c.fillStyle = '#e3a64a'; c.beginPath(); c.moveTo(250, 33); c.lineTo(292, 33);
    c.quadraticCurveTo(272, 110, 284, 198); c.lineTo(250, 198); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(120,70,10,.28)'; c.lineWidth = 1.5; for (const x of [260, 271]) line(c, x, 36, x, 196);

    // wardrobe
    box(c, 268, 206, 124, 224, '#dccaa8', '#a8916a', 2);
    c.strokeStyle = '#a8916a'; c.lineWidth = 1.5; line(c, 330, 208, 330, 428);
    c.fillStyle = '#7d6a4c'; c.fillRect(322, 300, 3, 22); c.fillRect(335, 300, 3, 22);
    c.fillStyle = 'rgba(120,100,70,.3)'; for (let y = 216; y < 242; y += 6) { c.fillRect(280, y, 38, 2); c.fillRect(342, y, 38, 2); }

    // loft bed frame + shelf
    const frame = '#4e6476';
    c.fillStyle = frame; c.fillRect(16, 64, 8, 368); c.fillRect(222, 64, 8, 368);
    box(c, 24, 162, 198, 50, '#dccaa8', '#a8916a', 0);
    const cols = ['#c94f3d', '#3f7cac', '#e2b33c', '#5a9367', '#8a5aa8', '#e07b39', '#2f4858'];
    for (let i = 0, x = 30; x < 196; i++) { const w = 7 + (i * 5) % 6, h = 28 + (i * 13) % 14; c.fillStyle = cols[i % 7]; c.fillRect(x, 210 - h, w, h); x += w + 1; }
    c.fillStyle = frame; c.fillRect(16, 150, 214, 12);
    box(c, 22, 132, 204, 18, '#f3f2ec', '#c8c6bc', 3);
    box(c, 72, 118, 154, 32, '#6e9cc1', null, 8);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
    for (let x = 88; x < 222; x += 18) line(c, x, 120, x, 148); line(c, 74, 133, 224, 133);
    box(c, 28, 124, 44, 22, '#fbfbf7', '#cfcdc4', 8);
    c.fillStyle = frame; c.fillRect(16, 90, 152, 5); for (let x = 40; x < 168; x += 24) c.fillRect(x, 94, 3, 30);
    c.fillRect(232, 150, 5, 282); c.fillRect(252, 150, 5, 282);
    for (let y = 190; y < 430; y += 44) c.fillRect(232, y, 25, 4);

    // sticky notes
    c.save(); c.translate(150, 232); c.rotate(-0.08); c.fillStyle = '#f6dd6e'; c.fillRect(-11, -11, 22, 22);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-7, -5, 14, 1.5); c.fillRect(-7, 0, 10, 1.5); c.restore();
    c.save(); c.translate(178, 236); c.rotate(0.1); c.fillStyle = '#f2a7b8'; c.fillRect(-9, -9, 18, 18); c.restore();

    // desk
    box(c, 20, 300, 206, 12, '#c9a878', '#9b7e55', 2);
    box(c, 166, 312, 56, 118, '#dccaa8', '#a8916a', 0);
    c.strokeStyle = '#a8916a'; c.lineWidth = 1.5; line(c, 166, 350, 222, 350); line(c, 166, 390, 222, 390);
    c.fillStyle = '#7d6a4c'; for (const y of [330, 369, 410]) c.fillRect(186, y, 16, 3);
    c.fillStyle = '#9b7e55'; c.fillRect(24, 312, 7, 118);

    // laptop, lamp, mug
    box(c, 64, 250, 82, 48, '#2e3b44', null, 4);
    g = c.createLinearGradient(0, 254, 0, 294); g.addColorStop(0, '#5e93b8'); g.addColorStop(1, '#93c1d6');
    c.fillStyle = g; c.fillRect(69, 255, 72, 38);
    c.fillStyle = 'rgba(255,255,255,.7)'; [[74, 262, 30], [80, 269, 40], [80, 276, 24], [74, 283, 34]].forEach(a => c.fillRect(a[0], a[1], a[2], 3));
    box(c, 56, 296, 98, 5, '#9aa3a8', null, 2);
    c.strokeStyle = '#3c4a52'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(200, 298); c.lineTo(196, 262); c.lineTo(180, 250); c.stroke();
    ell(c, 200, 298, 12, 3, 0, '#3c4a52');
    c.fillStyle = '#e2b33c'; c.beginPath(); c.moveTo(168, 246); c.lineTo(186, 240); c.lineTo(190, 257); c.closePath(); c.fill();
    box(c, 34, 282, 14, 17, '#cf5b45', null, 2);
    c.strokeStyle = '#cf5b45'; c.lineWidth = 2.5; c.beginPath(); c.arc(49, 290, 4, -1.4, 1.4); c.stroke();

    // thermos 暖水壶 + trash can
    box(c, 44, 376, 18, 54, '#d0473a', null, 5);
    c.fillStyle = '#efe4c8'; for (const p of [[49, 388], [56, 398], [49, 410], [56, 420]]) { c.beginPath(); c.arc(p[0], p[1], 2, 0, TAU); c.fill(); }
    box(c, 46, 366, 14, 12, '#8b9497', null, 3);
    box(c, 104, 396, 30, 36, '#7aa36b', null, 3);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(104, 396, 30, 5);

    // slippers on the floor
    for (const s of [[316, 494, 1.2], [344, 500, 1.36]]) { c.save(); c.translate(s[0], s[1]); c.rotate(s[2]); c.scale(0.75, 0.75); toolSlipper(c); c.restore(); }
  }

  /* ---------- 阳台 ---------- */
  function shirt(c, cx, top, w, h, col) {
    const hw = w / 2, sl = w * 0.28;
    c.beginPath(); c.moveTo(cx - hw * 0.42, top);
    c.lineTo(cx - hw, top + 6); c.lineTo(cx - hw - sl * 0.6, top + h * 0.32); c.lineTo(cx - hw + 4, top + h * 0.42);
    c.lineTo(cx - hw + 4, top + h); c.lineTo(cx + hw - 4, top + h); c.lineTo(cx + hw - 4, top + h * 0.42);
    c.lineTo(cx + hw + sl * 0.6, top + h * 0.32); c.lineTo(cx + hw, top + 6); c.lineTo(cx + hw * 0.42, top);
    c.quadraticCurveTo(cx, top + 12, cx - hw * 0.42, top); c.closePath();
    c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1.2; c.stroke();
  }
  function hook(c, cx, top) {
    c.strokeStyle = '#5a6066'; c.lineWidth = 1.6; c.beginPath();
    c.moveTo(cx, top + 2); c.lineTo(cx, 68); c.arc(cx + 3, 68, 3, Math.PI, TAU); c.stroke();
  }
  function sock(c, x, y, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9, y); c.lineTo(x + 9, y + 24);
    c.quadraticCurveTo(x + 9, y + 34, x, y + 34); c.lineTo(x - 6, y + 34);
    c.quadraticCurveTo(x - 10, y + 28, x - 4, y + 26); c.lineTo(x, y + 24); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x, y + 3, 9, 3);
    c.fillStyle = '#e05a7a'; c.fillRect(x + 2, y - 6, 5, 9);
  }
  function balcony(c) {
    let g = c.createLinearGradient(0, 0, 0, 332);
    g.addColorStop(0, '#4f6f9a'); g.addColorStop(0.5, '#b98a9a'); g.addColorStop(1, '#f0c08c');
    c.fillStyle = g; c.fillRect(0, 0, W, 332);
    const bl = [[0, 196, 92], [104, 168, 112], [226, 214, 84], [318, 186, 82]];
    c.fillStyle = '#5d6380'; bl.forEach(b => c.fillRect(b[0], b[1], b[2], 332 - b[1]));
    let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    bl.forEach(b => { for (let y = b[1] + 10; y < 318; y += 16) for (let x = b[0] + 8; x < b[0] + b[2] - 10; x += 14) { c.fillStyle = rnd() < 0.55 ? '#ffd27a' : '#474c66'; c.fillRect(x, y, 8, 9); } });

    c.fillStyle = '#d6dad3'; c.fillRect(0, 0, W, 22); c.fillStyle = '#b8beb6'; c.fillRect(0, 22, W, 4);
    // bulb
    c.strokeStyle = '#555'; c.lineWidth = 1.5; line(c, 352, 26, 352, 36);
    box(c, 347, 34, 10, 7, '#7b8085', null, 1);
    ell(c, 352, 48, 9, 10, 0, '#fff4c4');
    // drying pole + clothes
    c.strokeStyle = '#8b9093'; c.lineWidth = 2; line(c, 34, 26, 34, 62); line(c, 372, 26, 372, 62);
    c.fillStyle = '#9ea4a7'; c.fillRect(14, 60, 372, 5);
    shirt(c, 80, 74, 70, 86, '#e46a4f'); hook(c, 80, 74);
    box(c, 136, 70, 34, 92, '#f2d16b', null, 2);
    c.fillStyle = 'rgba(200,120,40,.45)'; c.fillRect(136, 140, 34, 4); c.fillRect(136, 148, 34, 4);
    c.fillStyle = '#e05a7a'; c.fillRect(140, 64, 5, 9); c.fillRect(161, 64, 5, 9);
    shirt(c, 228, 76, 76, 92, '#f1f3f5'); hook(c, 228, 76);
    c.fillStyle = 'rgba(0,0,0,.15)'; for (const y of [104, 120, 136, 152]) c.fillRect(227, y, 3, 3);
    sock(c, 286, 72, '#3d5a80'); sock(c, 312, 72, '#3d5a80');

    // railing + parapet
    c.fillStyle = '#4f5862'; c.fillRect(0, 248, W, 6); for (let x = 10; x < W; x += 22) c.fillRect(x, 254, 3, 70);
    c.fillStyle = '#e6e9e3'; c.fillRect(0, 326, W, 108);
    c.fillStyle = '#c7cdc5'; c.fillRect(0, 320, W, 8);
    c.strokeStyle = 'rgba(120,130,120,.3)'; c.lineWidth = 1;
    [352, 378, 404].forEach((y, i) => { line(c, 0, y, W, y); for (let x = (i % 2) * 20; x < W; x += 40) line(c, x, y - 26, x, y); });
    floor(c, 434, '#b9b2a4', '#d5cfc3');
    c.fillStyle = '#a7ada6'; c.fillRect(0, 430, W, 5);

    // floor drain 地漏
    ell(c, 200, 505, 18, 8, 0, '#9a978f'); ell(c, 200, 505, 13, 5.5, 0, '#55534e');
    c.strokeStyle = '#8a877f'; c.lineWidth = 1.4; for (const x of [192, 197, 202, 207]) line(c, x, 501, x, 509);

    // plant
    [[50, 380, 7, 26, -0.5], [40, 386, 6, 22, -1.1], [60, 384, 6, 24, 0.4], [52, 372, 5, 20, 0.05], [66, 390, 5, 18, 1]]
      .forEach(l => ell(c, l[0], l[1], l[2], l[3], l[4], '#4f9a5a'));
    c.fillStyle = '#c4683f'; c.beginPath(); c.moveTo(26, 400); c.lineTo(76, 400); c.lineTo(70, 448); c.lineTo(32, 448); c.closePath(); c.fill();
    box(c, 22, 396, 58, 8, '#b25a34', null, 2);

    // basin + washing machine
    ell(c, 128, 482, 32, 11, 0, '#d9534f'); ell(c, 128, 479, 26, 7, 0, '#b8403c');
    box(c, 286, 330, 102, 120, '#f4f5f2', '#b9bdb7', 6);
    c.fillStyle = '#dfe2dc'; c.fillRect(288, 332, 98, 18);
    ell(c, 368, 341, 5, 5, 0, '#9aa2a6'); c.fillStyle = '#6bb38a'; c.fillRect(296, 338, 22, 6);
    c.beginPath(); c.arc(337, 398, 30, 0, TAU); c.fillStyle = '#cfd6da'; c.fill();
    c.strokeStyle = '#9aa2a6'; c.lineWidth = 4; c.stroke();
    ell(c, 337, 398, 22, 22, 0, '#7f9bb0'); ell(c, 329, 390, 7, 5, -0.6, 'rgba(255,255,255,.4)');
  }

  const SCENES = {
    indoor: {
      name: '室内', draw: indoor, floor: { y0: 452, y1: 548 },
      crawl: [{ x: 30, y: 96, w: 190, h: 50 }, { x: 256, y: 40, w: 128, h: 150 }, { x: 14, y: 170, w: 230, h: 250 }, { x: 270, y: 210, w: 118, h: 210 }],
      hide: [{ x: 150, y: 132, n: 'quilt' }, { x: 330, y: 330, n: 'wardrobe' }, { x: 268, y: 110, n: 'curtain' }],
      mix: { roach: 0.36, mosquito: 0.32, stink: 0.32 }
    },
    balcony: {
      name: '阳台', draw: balcony, floor: { y0: 458, y1: 548 }, drain: { x: 200, y: 505 }, bulb: { x: 352, y: 48 },
      crawl: [{ x: 50, y: 84, w: 60, h: 72 }, { x: 138, y: 74, w: 30, h: 84 }, { x: 196, y: 86, w: 64, h: 78 }, { x: 12, y: 256, w: 266, h: 160 }],
      hide: [{ x: 80, y: 118, n: 'tshirt' }, { x: 228, y: 124, n: 'shirt' }, { x: 152, y: 110, n: 'towel' }],
      mix: { stink: 0.42, moth: 0.22, mosquito: 0.18, roach: 0.18 }
    }
  };

  window.DORM = {
    W, H, scenes: SCENES, tapeStrip,
    sprites: { roach, mosquito, stink, moth },
    tools: { slipper: toolSlipper, swatter: toolSwatter, tape: toolTape }
  };
})();
