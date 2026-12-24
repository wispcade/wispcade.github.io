'use strict';
// Bütün görseller kodla çizilir. Zemin y = 0, yukarısı eksi. Kahraman sağa, düşmanlar sola bakar.
const Cizim = (() => {
  let c;
  const TAU = Math.PI * 2, { sin, cos, abs, min, max, floor } = Math;
  const rnd = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
  const el = (x, y, rx, ry, f, a = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, max(rx, .01), max(ry, .01), a, 0, TAU); c.fill(); };
  const yol = p => { c.beginPath(); for (let i = 0; i < p.length; i += 2) c[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); };
  const pl = (f, ...p) => { c.fillStyle = f; yol(p); c.closePath(); c.fill(); };
  const cz = (s, w, ...p) => { c.strokeStyle = s; c.lineWidth = w; yol(p); c.stroke(); };
  const eg = (s, w, x, y, a, b, x2, y2) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(a, b, x2, y2); c.stroke(); };
  const yay = (s, w, x, y, r, a, b) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
  const kt = (f, x, y, w, h) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
  const isik = (x, y, r, renk, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(1, `rgba(${renk},0)`);
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const icinde = (x, y, a, fn) => { c.save(); c.translate(x, y); c.rotate(a); fn(); c.restore(); };
  // Saldırı eğrisi: geri çekil, hızla in, dinlen
  const savur = (p, dinlen, geri, ileri) => !p ? dinlen : p < .35 ? dinlen + (geri - dinlen) * (p / .35)
    : p < .55 ? geri + (ileri - geri) * ((p - .35) / .2) : ileri + (dinlen - ileri) * ((p - .55) / .45);

  /* ---------- Arka planlar ---------- */
  const tekrar = (kay, ara, W, fn) => { for (let i = floor(kay / ara) - 1; i * ara - kay < W + ara; i++) fn(i * ara - kay, i); };
  const gok = (W, H, ...r) => { const g = c.createLinearGradient(0, -H, 0, 0); r.forEach((k, i) => g.addColorStop(i / (r.length - 1), k)); kt(g, 0, -H, W, H + 40); };
  const ARKA = [
    (W, H, k, t) => {
      gok(W, H, '#c9503f', '#f08a4b', '#ffd98f');
      isik(W * .68, -70, 130, '255,240,180', .8); el(W * .68, -70, 22, 22, '#fff3c4');
      tekrar(k * .08, 230, W, (x, i) => el(x, 20, 190, 62 + rnd(i) * 40, '#d4694c'));
      tekrar(k * .25, 84, W, (x, i) => {
        const b = 88 + rnd(i) * 40;
        pl('#8a3f45', x - 5, 0, x + 5, 0, x + 2, -b, x - 2, -b);
        el(x, -b, 34, 24, '#b9493f'); el(x - 18, -b + 12, 22, 16, '#a83f3d'); el(x + 20, -b + 10, 20, 15, '#c95a44');
      });
      tekrar(k * .6, 240, W, (x, i) => {
        x += rnd(i) * 90;
        pl('#4a2030', x - 15, 4, x + 15, 4, x + 8, -40, x + 9, -H, x - 9, -H, x - 8, -40);
        cz('#4a2030', 6, x, -95, x + 34, -124); cz('#4a2030', 5, x, -78, x - 28, -108);
        el(x + 40, -132, 40, 19, '#8f2f3a'); el(x - 34, -118, 34, 17, '#9c3639'); el(x, -160, 62, 24, '#a83c3a');
        pl('#ffcf5c', x + 10, -34, x + 20, -30, x + 10, -27); // yol işareti mantarı
      });
      kt('#3a1b2a', 0, 0, W, 60); kt('#7a3437', 0, -2, W, 6);
      tekrar(k, 26, W, (x, i) => el(x + rnd(i) * 20, 7 + rnd(i + 9) * 20, 4, 1.7, ['#c9503f', '#e58a3c', '#8f2f3a'][i % 3 + (i < 0 ? 2 : 0)] || '#c9503f', rnd(i) * 3));
      for (let i = 0; i < 14; i++) {
        const y = (t * (14 + rnd(i) * 16) + rnd(i + 3) * 170) % 170;
        el(((rnd(i + 5) * W - t * 18 - k * .8) % W + W) % W + sin(t * 2 + i) * 9, y - 165, 3.6, 1.8, i % 2 ? '#e8703a' : '#c9403a', t * 2 + i);
      }
    },
    (W, H, k, t) => {
      gok(W, H, '#0b2a36', '#155059', '#2c8a80');
      tekrar(k * .12, 260, W, (x, i) => pl('rgba(190,255,230,.1)', x + 40, -H, x + 82 + rnd(i) * 30, -H, x - 20, 0, x - 100, 0));
      tekrar(k * .28, 150, W, (x, i) => {
        kt('#114650', x - 11, -98, 22, 100); kt('#1a5a62', x - 15, -102, 30, 7); kt('#1a5a62', x - 14, -8, 28, 9);
        yay('#114650', 15, x + 75, -98, 72, Math.PI, TAU);
        if (i % 2) { cz('#0c343d', 1.6, x + 75, -165, x + 75, -112); el(x + 75, -106, 6, 8, '#ffe38a'); isik(x + 75, -106, 34, '255,227,138', .45); }
      });
      tekrar(k * .62, 330, W, (x, i) => {
        x += rnd(i) * 80;
        kt('#0a2630', x - 20, -H, 40, H); kt('#0f3540', x - 27, -14, 54, 16); kt('#0f3540', x - 24, -128, 48, 9);
        for (let y = 0; y < 3; y++) eg('#2f7f6b', 3, x - 16 + y * 14, -120, x - 20 + y * 14, -95, x - 14 + y * 14 + sin(t + y) * 3, -74 + y * 9);
      });
      kt('#0c2a33', 0, 0, W, 60); kt('#2f8c80', 0, -2, W, 3);
      tekrar(k, 62, W, (x, i) => { cz('#164450', 1.5, x, 1, x - 16, 40); el(x + 30, 13 + rnd(i) * 9, 15, 1.4, 'rgba(150,240,220,.22)'); });
      for (let i = 0; i < 16; i++) {
        const y = (t * (10 + rnd(i) * 18) + rnd(i + 3) * 170) % 170;
        yay('rgba(200,255,240,.45)', 1, ((rnd(i + 5) * W - k * .7) % W + W) % W + sin(t + i) * 5, -y, 1.5 + rnd(i) * 2.5, 0, TAU);
      }
    },
    (W, H, k, t) => {
      gok(W, H, '#1b0e1c', '#6a1f22', '#f0702c');
      tekrar(k * .06, 420, W, (x, i) => {
        const b = 105 + rnd(i) * 30;
        isik(x, -b, 60, '255,150,60', .55);
        pl('#3b1522', x - 150, 4, x - 14, -b, x + 14, -b, x + 160, 4);
        cz('#ff8a2b', 3, x + 2, -b, x - 5, -b + 30, x + 9, -b + 52, x + 4, -b + 76);
      });
      tekrar(k * .3, 34, W, (x, i) => { const b = 18 + rnd(i) * 58; kt(i % 2 ? '#2b111c' : '#321521', x, -b, 35, b + 2); kt('#4a2028', x, -b, 35, 3); });
      kt('#ff8a2b', 0, -7, W, 7); kt('#ffc45c', 0, -5 + sin(t * 2), W, 2);
      tekrar(k * .65, 290, W, (x, i) => { x += rnd(i) * 90; const b = 70 + rnd(i) * 60; pl('#190b14', x - 26, 4, x - 9, -b, x + 3, -b - 16, x + 12, -b + 12, x + 30, 4); cz('#d9482a', 1.6, x, -b + 10, x - 4, -b + 32, x + 6, -b + 50); });
      kt('#170a12', 0, 0, W, 60); kt('#3a1820', 0, -1, W, 4);
      tekrar(k, 74, W, (x, i) => cz(i % 3 ? '#8f2f1f' : '#ff6a1f', 1.6, x, 9 + rnd(i) * 7, x + 13, 13 + rnd(i) * 7, x + 25, 8 + rnd(i) * 9));
      for (let i = 0; i < 22; i++) {
        const o = (t * (.1 + rnd(i) * .14) + rnd(i + 3)) % 1;
        c.globalAlpha = 1 - o; el(((rnd(i + 5) * W + t * 12 - k * .8) % W + W) % W + sin(t * 3 + i) * 6, -o * 170, 1.6, 1.6, '#ffb03a');
      }
      c.globalAlpha = 1;
    }
  ];

  /* ---------- Eşyalar ---------- */
  // El noktası orijin, silah +x yönüne uzanır
  function silah(tip, r) {
    if (tip === 'kilic') { cz('#5a3a28', 4, -5, 0, 4, 0); cz('#d9b25a', 4, 5, -6, 5, 6); pl(r, 6, -3.2, 34, -2.6, 41, 0, 34, 2.6, 6, 3.2); cz('rgba(255,255,255,.6)', 1, 8, -.6, 34, -.6); }
    else if (tip === 'gurz') { cz('#5a3a28', 4, -8, 0, 28, 0); kt(r, 24, -12, 15, 24); kt('rgba(255,255,255,.25)', 24, -12, 15, 5); kt('rgba(0,0,0,.28)', 30, -12, 3, 24); }
    else if (tip === 'hancer') { cz('#3a2a30', 4, -4, 0, 3, 0); cz('#d9b25a', 3, 4, -4, 4, 4); pl(r, 5, -3, 16, -3, 23, 1, 14, 2.6, 5, 2.6); }
    else if (tip === 'yay') { yay(r, 3.6, -9, 0, 23, -1.12, 1.12); cz('#3a2a30', 4, 13.5, -4, 13.5, 4); }
    else { cz('#6b4a34', 3.6, -20, 0, 27, 0); yay('#d9b25a', 2.4, 32, 0, 7, 1, 5.3); el(32, 0, 4.6, 4.6, r); isik(32, 0, 16, '255,240,190', .55); }
  }
  function migfer(sekil, r) { // orijin başın ortası, yarıçap ~9
    if (sekil === 'kukuleta') { pl(r, -11, 7, -12, -3, -5, -12, 4, -12, 10, -4, 6, -5, 1, -4, -2, 8); }
    else if (sekil === 'tac') { pl(r, -9, -4, -10, -14, -5, -9, 0, -17, 5, -9, 10, -14, 9, -4); el(0, -8, 1.8, 1.8, '#ffb938'); }
    else {
      c.fillStyle = r; c.beginPath(); c.arc(0, -1, 10.5, Math.PI, 0); c.lineTo(10, 6); c.lineTo(-9, 7); c.fill();
      kt('#1b1418', 1, -2, 9, 3.4);
      if (sekil === 'maske') { for (const y of [4, 6.5]) cz('#1b1418', 1, 3, y, 9, y); el(6, -.4, 1.6, 1.4, '#ffd35c'); }
      else { eg('#f0e3c4', 4, -5, -8, -14, -12, -12, -22); eg('#f0e3c4', 4, 5, -9, 15, -13, 13, -23); }
    }
  }
  function ikonCiz(tuval, esya) {
    const T = ESYALAR[esya.id], r = T.renk;
    c = tuval.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, tuval.width, tuval.height);
    c.scale(tuval.width / 48, tuval.height / 48);
    c.lineCap = c.lineJoin = 'round';
    if (T.yuva === 'silah') {
      if (T.tip === 'hancer') { icinde(13, 34, -.9, () => silah('hancer', r)); icinde(35, 34, -2.2, () => silah('hancer', r)); }
      else if (T.tip === 'yay') icinde(20, 26, -.7, () => silah('yay', r));
      else icinde(T.tip === 'asa' ? 19 : 13, T.tip === 'asa' ? 29 : 35, -.8, () => silah(T.tip, r));
    } else if (T.yuva === 'migfer') { c.translate(24, 27); c.scale(1.5, 1.5); migfer(T.tip, r); }
    else if (T.yuva === 'zirh') {
      const cu = T.tip === 'cuppe';
      pl(r, 14, 9, 20, 12, 28, 12, 34, 9, 43, 17, 38, 24, 34, 21, cu ? 38 : 33, 41, cu ? 10 : 15, 41, 14, 21, 10, 24, 5, 17);
      if (T.tip === 'agir') { cz('rgba(255,255,255,.35)', 2, 24, 14, 24, 39); cz('rgba(0,0,0,.35)', 2, 16, 25, 32, 25); cz('rgba(0,0,0,.35)', 2, 16, 33, 32, 33); el(11, 16, 5, 5, 'rgba(255,255,255,.28)'); el(37, 16, 5, 5, 'rgba(255,255,255,.28)'); }
      else { cz('#d9b25a', 3, 14, 31, 34, 31); pl('rgba(0,0,0,.35)', 20, 12, 28, 12, 24, 21); }
    } else if (T.yuva === 'cizme') {
      for (const x of [0, 15]) { pl(r, 8 + x, 12, 18 + x, 12, 18 + x, 27, 27 + x, 32, 27 + x, 37, 8 + x, 37); kt('rgba(0,0,0,.35)', 8 + x, 35, 19, 3); kt('rgba(255,255,255,.3)', 8 + x, 12, 10, 4); }
    } else {
      eg('#d9b25a', 2, 10, 7, 24, 34, 38, 7);
      el(24, 29, 11, 11, '#d9b25a'); el(24, 29, 8.500, 8.500, r); el(21, 26, 2.6, 2, 'rgba(255,255,255,.65)');
    }
  }

  /* ---------- Kahraman ---------- */
  // p: {t, yuru, atak, giyili, st, flash, sersem, yatik}
  function kahraman(p) {
    const G = p.giyili, S = ESYALAR[G.silah.id], Z = G.zirh && ESYALAR[G.zirh.id], M = G.migfer && ESYALAR[G.migfer.id], B = G.cizme && ESYALAR[G.cizme.id];
    const t = p.t, zt = Z ? Z.tip : null, zr = Z ? Z.renk : '#8a6a52', br = B ? B.renk : '#4a3428';
    const a = p.yuru ? sin(t * 10) : 0, bob = p.yuru ? -abs(cos(t * 10)) * 2.5 : sin(t * 2.6) * .8;
    const hamle = p.atak && S.tip !== 'yay' && S.tip !== 'asa' ? savur(p.atak, 0, -4, 9) : 0;
    c.lineCap = c.lineJoin = 'round';
    el(0, 1, 19, 3.6, 'rgba(0,0,0,.35)');
    c.save(); c.translate(hamle, 0);
    // bacaklar
    if (zt !== 'cuppe') { for (const y of [-1, 1]) { const f = a * y * 9; cz(y < 0 ? '#2b1f28' : '#3a2a34', 6, y * 3, -22 + bob, y * 3 + f * .4, -11, y * 3 + f, -3 - max(0, a * y) * 3); cz(br, 6.5, y * 3 + f * .8, -6, y * 3 + f, -3, y * 3 + f + 4, -3); } }
    else cz(br, 6, -4 + a * 6, -3, a * 6, -3), cz(br, 6, 4 - a * 6, -3, 8 - a * 6, -3);
    c.translate(0, bob);
    // pelerin
    const d = p.yuru ? 11 : 3, w = sin(t * 5) * 3;
    pl('#a8322f', -3, -46, 4, -44, -4, -18, -10 - d + w, -9, -17 - d - w, -14);
    pl('#7f2428', -3, -46, -7, -30, -17 - d - w, -14, -12, -34);
    // gövde
    if (zt === 'agir') { pl(zr, -10, -45, 9, -45, 11, -32, 7, -19, -8, -19, -11, -32); cz('rgba(0,0,0,.35)', 1.6, -8, -32, 9, -32); cz('rgba(255,255,255,.35)', 1.6, 3, -43, 3, -22); el(-7, -43, 6.5, 5, zr); }
    else if (zt === 'cuppe') { pl(zr, -7, -46, 7, -46, 11, -20, 13 - a * 3, -3, -12 - a * 3, -3, -9, -22); cz('#d9b25a', 2.4, -8, -27, 9, -27); cz('rgba(0,0,0,.25)', 1.5, 2, -26, 4, -5); }
    else { pl(zr, -8, -45, 7, -45, 8, -19, -8, -19); cz('#d9b25a', 2.4, -7, -26, 7, -26); cz('rgba(0,0,0,.3)', 2, -6, -44, 6, -28); }
    // fener: omuzdan uzanan sırık
    const s = sin(t * 3) * 2 + a * 2;
    eg('#5a3a28', 3, -13, -28, -14, -84, 13, -78);
    cz('#2b1f28', 1, 13, -78, 13 + s, -71);
    isik(13 + s, -65, 46, '255,205,100', .5); kt('#5a3a28', 9 + s, -72, 8, 2.500); kt('#ffe9a0', 9.500 + s, -69.500, 7, 8); kt('#5a3a28', 9 + s, -61.500, 8, 2);
    // baş
    c.save(); c.translate(1, -53);
    el(0, 0, 8.500, 8.500, '#e8b48c'); pl('#3a2420', -9, 2, -9, -5, -3, -10, 5, -9, 8, -5, 0, -4, -4, 3);
    el(4.500, 0, 1.3, abs(sin(t * .9)) < .03 ? .3 : 1.7, '#241820');
    if (M) migfer(M.tip, M.renk);
    c.restore();
    pl('#a8322f', -9, -46, 8, -47, 9, -41, -8, -40);
    // kol ve silah
    let ang, ox = 5, oy = -40, uz = 13;
    if (S.tip === 'yay') ang = 0;
    else if (S.tip === 'asa') ang = savur(p.atak, .15, -1, -.1);
    else if (S.tip === 'hancer') { ang = savur(p.atak, .3, .7, 0); uz = savur(p.atak, 10, 4, 21); }
    else ang = savur(p.atak, S.tip === 'gurz' ? -.75 : -.35, -2.2, .75);
    if (S.tip === 'hancer') icinde(-4, -38, ang + .5, () => { cz('#c99a78', 5, 0, 0, 10, 0); c.translate(12, 0); silah('hancer', S.renk); });
    icinde(ox, oy, ang, () => {
      cz(zt ? zr : '#8a6a52', 6, 0, 0, uz * .6, 0); cz('#e8b48c', 5, uz * .7, 0, uz, 0);
      c.translate(uz, 0);
      if (S.tip === 'asa') c.rotate(-1.1 - ang * .3);
      silah(S.tip, S.renk);
      if (S.tip === 'yay') { const ge = p.atak && p.atak < .5 ? p.atak * 22 : 0; cz('#f0e6d0', 1, 1, -20.500, 1 - ge, 0, 1, 20.500); if (ge) cz('#f0e6d0', 2, 1 - ge, 0, 24 - ge, 0); }
    });
    c.restore();
  }

  /* ---------- Düşmanlar ---------- */
  // d: {renk, atak, t, yuru, bas}
  const goz = (x, y, r, renk) => { isik(x, y, r * 4, '255,220,130', .5); el(x, y, r, r, renk); };
  const DUSMAN = {
    mantar({ renk: [a, b, g], atak, t, yuru }) {
      const z = yuru ? abs(sin(t * 7)) : abs(sin(t * 2.5)) * .2, x = savur(atak, 0, 6, -13);
      cz('#8a6a52', 4, -5, -6, -7, -1); cz('#8a6a52', 4, 5, -6, 6, -1);
      c.translate(x, -z * 8); c.scale(1 + z * .06, 1 - z * .04);
      el(0, -13, 10, 12, a);
      c.fillStyle = b; c.beginPath(); c.ellipse(0, -21, 21, 17, 0, Math.PI, 0); c.quadraticCurveTo(0, -14, -21, -21); c.fill();
      el(-9, -28, 4, 3, g); el(5, -32, 4.500, 3, g); el(13, -25, 3, 2.4, g);
      el(-5, -14, 1.8, 2.6, '#2b1820'); el(2, -14, 1.8, 2.6, '#2b1820'); cz('#2b1820', 1.6, -5, -8, -1.500, atak ? -5 : -7, 2, -8);
    },
    kurt({ renk: [a, b, g], atak, t, yuru }) {
      const s = yuru ? sin(t * 13) : 0, x = savur(atak, 0, 7, -17), y = atak ? -savur(atak, 0, 0, 7) : -abs(s) * 2;
      for (const [bx, f] of [[-11, 1], [12, -1]]) { cz(b, 5, bx + 3, -16, bx + 3 - s * f * 7, -2); }
      c.translate(x, y);
      eg(b, 6, 19, -23, 31, -25 + s * 3, 33, -35 + sin(t * 4) * 3);
      el(3, -21, 20, 9.500, a); el(-9, -23, 11, 10.500, a);
      for (const [bx, f] of [[-13, -1], [10, 1]]) cz(a, 5.500, bx, -16, bx - s * f * 8, -1 - y);
      pl(b, -16, -31, -4, -35, 1, -29, 8, -33, 10, -26, 20, -28, 12, -22);
      icinde(-19, -29, savur(atak, 0, .3, -.25), () => {
        el(0, 0, 9.500, 8, a); pl(a, -3, -5, -17, 0, -16, 4, -2, 7); pl(b, 0, -6, 3, -17, 8, -5); el(-16, 1, 2, 2, '#1b1218');
        pl('#fff4dc', -13, 4, -11, atak ? 9 : 6, -9, 4.500, -7, atak ? 8 : 6, -5, 5); goz(-5, -2, 1.7, g);
      });
    },
    ucan({ renk: [a, b, g], atak, t }) {
      const k = sin(t * 16), y = -48 + sin(t * 2.6) * 6;
      el(0, 1, 11, 2.4, 'rgba(0,0,0,.25)');
      c.translate(savur(atak, 0, 6, -6), y);
      for (const s of [.75, 1]) { const f = s === 1 ? a : b; pl(f, 2, -3, 14 * s, -10 - k * 17 * s, 31 * s, -14 - k * 20 * s, 25 * s, 2 - k * 8, 6, 4); pl(f, 4, 2, 21 * s, 8 - k * 5, 14 * s, 17 - k * 3, 2, 7); }
      el(15, -7 - k * 11, 3.500, 3.500, b);
      el(0, 0, 6, 11, b, .35); el(-3, -9, 6.500, 6, a);
      eg(b, 1.6, -5, -14, -9, -21, -16, -20); eg(b, 1.6, -3, -14, -4, -23, -10, -26);
      goz(-7, -9, 2, g); if (atak && atak < .55) isik(-16, 0, 16 * atak * 2, '255,230,120', .9);
    },
    balcik({ renk: [a, b, g], atak, t, yuru }) {
      const z = sin(t * (yuru ? 8 : 3)) * .13;
      c.translate(savur(atak, 0, 5, -15), 0); c.scale(1 + z, 1 - z);
      c.fillStyle = b; c.beginPath(); c.moveTo(-24, 0); c.bezierCurveTo(-26, -24, -13, -37, 2, -36); c.bezierCurveTo(18, -35, 26, -20, 24, 0); c.fill();
      c.fillStyle = a; c.beginPath(); c.moveTo(-19, -3); c.bezierCurveTo(-21, -21, -10, -32, 1, -32); c.bezierCurveTo(13, -31, 19, -18, 18, -3); c.fill();
      el(-8, -25, 5, 3, g, -.5); yay(g, 1, 9, -11, 3, 0, TAU); yay(g, 1, 3, -21, 2, 0, TAU);
      el(-11, -14, 2.4, 3.4, '#123528'); el(-2, -14, 2.4, 3.4, '#123528'); el(-7, -6, atak ? 5 : 3, atak ? 3.500 : 1.2, '#123528');
    },
    bocek({ renk: [a, b, g], atak, t, yuru }) {
      const h = yuru ? 14 : 2;
      c.translate(savur(atak, 0, 5, -14), 0);
      for (let i = 0; i < 3; i++) { const s = sin(t * h + i * 2.1) * 4, x = -9 + i * 10; cz(b, 3, x, -13, x + (i - 1) * 9 - 2, -21, x + (i - 1) * 13 + s, -1); }
      el(5, -17, 19, 14, a); pl(b, 5, -31, 9, -31, 7, -5, 3, -5);
      for (const [x, y] of [[-4, -22], [15, -21], [12, -12]]) el(x, y, 2.600, 2.600, g);
      yay('rgba(255,255,255,.3)', 2, 4, -16, 14, 3.700, 4.900);
      el(-15, -13, 8.500, 7.500, b);
      const m = savur(atak, .2, .8, -.1);
      icinde(-21, -11, m, () => eg(g, 3, 0, 0, -9, -3, -11, 5)); icinde(-20, -9, -m, () => eg(g, 3, 0, 0, -8, 5, -11, 0));
      goz(-18, -16, 1.8, g);
    },
    insan({ renk: [a, b, g], atak, t, yuru, bas }) {
      const s = yuru ? sin(t * 8) : 0, y = yuru ? -abs(cos(t * 8)) * 2 : sin(t * 2.2);
      const kemik = bas === 'kafatasi', metal = bas === 'kask' || bas === 'can', cin = bas === 'cin';
      for (const f of [-1, 1]) cz(kemik ? a : b, kemik ? 3.500 : 6.500, f * 4, -21 + y, f * 4 + s * f * 5, -11, f * 4 + s * f * 9 - 1, -2, f * 4 + s * f * 9 - 5, -2);
      c.translate(savur(atak, 0, 3, -8), y);
      if (kemik) { cz(a, 3.500, 1, -44, 1, -21); for (const i of [0, 1, 2]) eg(a, 2.400, -7, -40 + i * 6, 1, -36 + i * 6, 8, -41 + i * 6); pl(b, -8, -24, 9, -24, 6, -14, 1, -18, -5, -12); }
      else {
        if (bas === 'geyik') pl(b, 0, -48, 15, -42, 21 + sin(t * 2) * 2, -4, 6, -9);
        pl(metal ? b : b, -9, -46, 10, -46, 11, -20, -8, -20);
        if (metal) { pl(a, -10, -46, 11, -46, 8, -29, -7, -29); cz('rgba(255,255,255,.35)', 1.500, -5, -43, -4, -32); el(8, -44, 6.500, 5, a); el(-8, -44, 6, 5, a); }
        else if (cin) { pl('#c9653a', -9, -30, 11, -30, 15, -16, 7, -19, 2, -13, -3, -19, -11, -15); }
        else { cz(g, 2.500, -8, -28, 10, -28); for (const x of [-6, 1, 8]) el(x, -47, 6, 5, '#8a5a44'); }
      }
      c.save(); c.translate(-1, -54);
      if (cin) { pl(a, 3, -2, 22, -11, 5, 5); pl(a, -4, -2, -15, -10, -7, 4); el(0, 0, 9.500, 9, a); pl('#c9653a', -10, -5, 2, -19, 11, -5); goz(-5, 0, 2, g); cz('#33401c', 1.600, -7, 5, -1, 4); }
      else if (kemik) { el(0, -1, 9, 9, a); kt(a, -7, 4, 9, 6); el(-4.500, 0, 2.600, 3, '#20303a'); el(3, 0, 2.200, 3, '#20303a'); goz(-4.500, 0, 1.200, g); for (const x of [-5, -2, 1]) cz('#20303a', 1, x, 6, x, 9.500); }
      else if (bas === 'kask') { pl(a, -10, 8, -10, -5, 0, -13, 9, -5, 9, 8); kt('#1b1218', -10, -3, 12, 4); goz(-6, -1, 1.700, g); eg(g, 5, 1, -12, 11, -21 + sin(t * 9) * 2, 19, -9); }
      else if (bas === 'can') { const q = sin(t * 3) * .09; icinde(0, -12, q, () => { pl(a, -4, -5, 4, -5, 8, 3, 9, 17, 14, 22, -14, 22, -9, 17, -8, 3); cz('#7a5228', 2, -10, 16, 10, 16); cz('rgba(255,255,255,.4)', 2, -4, 1, -5, 13); el(0, 24, 3.500, 3, '#7a5228'); }); goz(-5, 1, 2, g); }
      else { pl(a, -8, -5, 6, -8, 8, 0, 1, 5, -9, 15, -13, 12); el(-3, -1, 2.400, 3, '#2b1820'); goz(-3, -1, 1.300, g); for (const f of [-1, 1]) { const x = f < 0 ? -4 : 5; cz('#d8bd8f', 2.600, x, -7, x + f * 8, -18, x + f * 6, -29); cz('#d8bd8f', 2, x + f * 7, -17, x + f * 15, -23, x + f * 15, -30); cz('#d8bd8f', 1.800, x + f * 7, -22, x, -28); } }
      c.restore();
      icinde(-6, -41, savur(atak, .5, 2.100, -.55), () => {
        cz(kemik ? a : cin ? a : b, kemik ? 3.500 : 5.500, 0, 0, -12, 2); c.translate(-13, 2); c.scale(-1, 1); c.rotate(-.6);
        if (cin) silah('hancer', '#d8d2c0'); else if (bas === 'can') silah('gurz', a); else if (bas === 'geyik') { cz('#5a3a28', 3, -14, 0, 34, 0); eg('#efe3cc', 4, 32, 0, 38, 12, 20, 17); } else silah('kilic', kemik ? '#9ab5a8' : '#ff9a4d');
      });
    },
    balik({ renk: [a, b, g], atak, t }) {
      el(0, 1, 12, 2.400, 'rgba(0,0,0,.25)');
      c.translate(savur(atak, 0, 6, -6), -40 + sin(t * 2.200) * 6);
      const k = sin(t * 6) * 5;
      pl(b, 14, 0, 31, -13 + k, 27, k, 31, 12 + k); pl(b, -2, -13, 9, -25, 14, -8);
      el(0, 0, 19, 15, a); el(3, 6, 12, 7, 'rgba(255,255,255,.14)');
      c.fillStyle = '#0c2a33'; c.beginPath(); c.ellipse(-12, 5, 9, atak ? 8 : 5, .2, 0, TAU); c.fill();
      pl('#eafff0', -19, 1, -17, 6, -15, 1, -12, 6, -10, 1, -7, 5, -5, 1);
      el(-6, -6, 4, 4, '#eafff0'); el(-7, -6, 1.800, 1.800, '#0c2a33');
      eg(b, 2, -4, -14, -14, -33, -25, -20); isik(-25, -18, 22, '255,240,150', atak ? 1 : .7); el(-25, -18, 3.800, 3.800, g);
      icinde(4, 5, k * .06, () => pl(b, 0, 0, 13, 5, 7, 12));
    },
    agac({ renk: [a, b, g], atak, t, yuru }) {
      const s = yuru ? sin(t * 4) : 0;
      cz(b, 12, -9, -16, -12 + s * 7, -2); cz(b, 12, 11, -16, 14 - s * 7, -2);
      c.rotate(sin(t * 1.500) * .02); c.translate(savur(atak, 0, 4, -7), 0);
      cz(b, 8, 12, -60, 31, -74, 38, -98); cz(b, 5, 30, -74, 45, -76);
      pl(a, -19, -10, -15, -72, -21, -92, -7, -82, 2, -98, 9, -82, 20, -88, 16, -60, 22, -10, 6, -14, -6, -8);
      for (const x of [-9, 1, 11]) eg(b, 2, x, -76, x + 5, -48, x - 1, -18);
      el(-12, -92, 15, 9, '#b9493f'); el(8, -99, 17, 10, '#a83f3d'); el(40, -101, 14, 9, '#c95a44');
      pl('#2b1820', -15, -64, -5, -60, -13, -55); pl('#2b1820', 9, -65, -1, -60, 6, -55); goz(-10, -60, 2.400, g); goz(4, -60, 2.400, g);
      pl('#2b1820', -13, -44, -7, -47, -2, -43, 4, -47, 8, -42, 3, -36, -3, -40, -9, -35);
      icinde(-13, -62, savur(atak, .35, 1.900, -.65), () => { cz(a, 9, 0, 0, -22, 3, -36, 0); for (const y of [-8, 0, 8]) cz(a, 4, -35, 0, -46, y); });
    },
    kralice({ renk: [a, b, g], atak, t }) {
      const y = -8 + sin(t * 1.800) * 4;
      isik(0, -50, 74, '150,255,225', .28);
      for (let i = 0; i < 6; i++) { const x = -17 + i * 7; c.lineCap = 'round'; eg(i % 2 ? b : '#2f8c80', 7 - i * .3, x, -26 + y, x - 9 + sin(t * 2 + i) * 9, -10, x + sin(t * 2.500 + i) * 13, 0); }
      c.translate(savur(atak, 0, 4, -6), y);
      pl(b, -10, -70, 9, -70, 15, -44, 23, -14, 9, -20, 0, -12, -10, -20, -23, -14, -14, -44);
      pl('#2f8c80', -4, -68, 4, -68, 7, -22, -7, -22); cz(g, 2.600, -12, -47, 13, -47);
      for (const f of [0, 1, 2, 3]) eg('#123f4a', 5, 4, -92, 19 + f * 3, -82, 13 + f * 5 + sin(t * 2 + f) * 4, -50 + f * 3);
      el(0, -83, 10, 11, a); pl('#123f4a', -9, -86, -5, -95, 8, -95, 10, -80, 3, -89);
      goz(-5, -82, 2, '#fff'); goz(3, -82, 1.800, '#fff'); el(-2, -76, 2.600, atak ? 3 : 1, '#123f4a');
      pl(g, -10, -92, -13, -107, -6, -99, 0, -111, 6, -99, 12, -107, 10, -92); el(0, -97, 2.400, 2.400, '#e0453a');
      icinde(-9, -64, savur(atak, .2, 1.300, -.1), () => { cz(a, 5, 0, 0, -13, 6, -26, 0); isik(-32, -2, atak ? 26 : 14, '190,255,235', .9); el(-32, -2, 4.500, 4.500, g); });
      icinde(9, -64, -.5, () => cz(a, 5, 0, 0, 12, 9, 22, 4));
    },
    golem({ renk: [a, b, g], atak, t, yuru }) {
      const s = yuru ? sin(t * 4) : 0;
      kt(b, -23 + s * 5, -26, 18, 26); kt(b, 7 - s * 5, -26, 18, 26);
      c.translate(savur(atak, 0, 5, -9), -abs(s) * 2 + sin(t * 1.700));
      icinde(23, -66, -.25, () => { pl(b, -9, -7, 13, -9, 18, 20, 4, 24); pl(a, 0, 20, 22, 17, 24, 42, 4, 45); });
      pl(a, -30, -76, -11, -89, 17, -87, 31, -72, 24, -34, 9, -22, -14, -22, -26, -38);
      pl('rgba(255,255,255,.1)', -30, -76, -11, -89, 5, -88, -6, -62, -24, -56);
      const p = .65 + sin(t * 4) * .35; c.globalAlpha = p;
      cz(g, 3, -17, -62, -6, -50, -11, -38, 1, -28); cz(g, 2.500, -6, -50, 11, -55, 19, -44); isik(-2, -50, 30, '255,140,50', .6); c.globalAlpha = 1;
      pl(b, -17, -84, -13, -103, 7, -104, 12, -85, 0, -78); goz(-9, -92, 2.800, g); goz(2, -92, 2.500, g); cz(g, 2, -10, -84, 3, -84);
      icinde(-25, -68, savur(atak, .15, 2.200, -.75), () => { pl(b, 7, -9, -13, -7, -17, 16, 1, 20); pl(a, -2, 14, -25, 12, -28, 41, 0, 44); cz(g, 2, -22, 22, -10, 30, -14, 38); });
    },
    ejder({ renk: [a, b, g], atak, t, yuru, alev }) {
      const k = sin(t * 3.500), s = yuru ? sin(t * 4) : 0;
      c.lineCap = c.lineJoin = 'round';
      eg(a, 15, 34, -34, 74, -12, 92, -34 + sin(t * 2) * 7); eg(a, 7, 88, -30, 104, -44, 106, -56 + sin(t * 2) * 9);
      pl(b, 18, -58, 38, -98 - k * 13, 88, -112 - k * 22, 78, -76 - k * 8, 60, -62, 42, -46);
      for (const [x, f] of [[-13, 1], [30, -1]]) cz(b, 11, x, -26, x - 5 + s * f * 7, -12, x + s * f * 9, -3);
      el(10, -39, 36, 23, a); el(4, -30, 27, 13, '#d08a4a');
      for (let i = 0; i < 5; i++) pl(g, -10 + i * 11, -57 + abs(i - 1) * 2, -4 + i * 11, -70 + abs(i - 1) * 2, 2 + i * 11, -56 + abs(i - 1) * 2);
      for (const [x, f] of [[-18, -1], [24, 1]]) { cz(a, 12, x, -24, x - 7 + s * f * 7, -12, x - 2 + s * f * 9, -4); cz('#f0e3c4', 3, x - 12 + s * f * 9, -1, x - 5 + s * f * 9, -2); }
      pl(a, 8, -56, 14, -98 - k * 19, 52, -124 - k * 28, 58, -88 - k * 14, 44, -72 - k * 6, 30, -50);
      cz(b, 3, 8, -56, 14, -98 - k * 19, 52, -124 - k * 28); cz(b, 2, 14, -98 - k * 19, 58, -88 - k * 14); cz(b, 2, 14, -98 - k * 19, 44, -72 - k * 6);
      const hx = -52 + savur(atak, 0, 13, -17) - (alev ? 9 : 0), hy = -76 + sin(t * 1.800) * 4 + (alev ? 17 : 0);
      eg(a, 20, -14, -46, -24, -84, hx + 9, hy); eg('#d08a4a', 7, -20, -40, -31, -72, hx + 7, hy + 7);
      icinde(hx, hy, alev ? -.15 : 0, () => {
        const ag = alev || atak ? .38 : .08;
        icinde(3, 4, -ag, () => pl(b, 4, -3, -28, 0, -27, 5, 3, 7));
        eg('#f0e3c4', 5, 7, -7, 19, -12, 25, -23); eg('#f0e3c4', 4, 2, -8, 12, -17, 15, -27);
        el(2, -1, 14, 11, a); pl(a, -4, -10, -31, -3, -32, 3, -2, 7); el(-28, -2, 1.500, 1.200, '#1b0e14');
        pl('#fff4dc', -28, 3, -26, 8, -24, 3, -20, 8, -17, 3.500, -13, 8, -10, 4); goz(-5, -4, 2.800, g);
      });
    }
  };
  function dusmanCiz(id, p) {
    const T = DUSMANLAR[id], b = T.olcek || 1;
    c.save(); c.scale(b, b); c.lineCap = c.lineJoin = 'round';
    if (!['ucan', 'balik'].includes(T.cizim)) el(0, 1, T.tur ? 27 / b ** .5 : 17, 3.500, 'rgba(0,0,0,.35)');
    DUSMAN[T.cizim]({ renk: T.renk, bas: T.bas, ...p });
    c.restore();
  }

  function sandikCiz(n, acik = 0) {
    const [g, k, m] = [['#8a5a34', '#5a3a24', '#c9a26a'], ['#7f97a8', '#4a5f70', '#e6f2fa'], ['#7a2f52', '#4a1c3a', '#ffc94d']][n];
    c.lineCap = c.lineJoin = 'round';
    if (n === 2) isik(0, -12, 34, '255,200,80', .6);
    if (acik) { kt('#1b1218', -14, -18, 28, 8); isik(0, -18, 30, '255,225,140', acik); }
    kt(g, -15, -15, 30, 15); kt(k, -15, -4, 30, 4); kt(m, -15, -15, 4, 15); kt(m, 11, -15, 4, 15);
    icinde(15, -15, acik * 1.1, () => { c.fillStyle = g; c.beginPath(); c.moveTo(-30, 0); c.lineTo(-30, -5); c.quadraticCurveTo(-15, -15, 0, -5); c.lineTo(0, 0); c.fill(); cz(m, 2.500, -29, -1, -1, -1); });
    if (!acik) { kt(m, -4, -18, 8, 8); kt('#1b1218', -1, -15, 2, 3); }
  }

  /* ---------- Sahne ---------- */
  let parca = [], sarsinti = 0, afis = null, olenler = [], perde = 0;
  const yaz = (x, y, metin, renk, boy = 12, sure = .9) => { if (parca.length < 160) parca.push({ tur: 'yazi', x, y, vy: -34, metin, renk, boy, t: 0, sure }); };
  const kivilcim = (x, y, n, renk, hiz = 90) => { for (let i = 0; i < n && parca.length < 260; i++) { const a = rast(0, TAU), v = rast(.3, 1) * hiz; parca.push({ tur: 'nokta', x, y, vx: cos(a) * v, vy: sin(a) * v - 30, g: 200, renk, r: rast(1, 2.800), t: 0, sure: rast(.3, .7) }); } };
  const kisa = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' mn' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.', ',') + ' bin' : Math.round(n);
  const boyu = d => d.T.tur ? 100 : 46;

  function olaylar() {
    for (const o of Savas.olay) switch (o.tip) {
      case 'hasar': yaz(o.x + rast(-9, 9), -boyu(o.d) - rast(4, 16), kisa(o.n), o.krit ? '#ffd35c' : o.sureli ? '#ffa06a' : '#fff', o.krit ? 17 : o.sureli ? 10 : 12, .75); if (!o.sureli) kivilcim(o.x - 5, -28, o.krit ? 7 : 3, o.krit ? '#ffd35c' : '#fff'); break;
      case 'darbe': if (o.n > 0) yaz(HX - 16 + rast(-6, 6), -76, '-' + kisa(o.n), '#ff7a6a', 12); else yaz(HX - 16, -76, 'Kalkan', '#9fd4ff', 11); break;
      case 'yazi': yaz(o.x, -92, o.metin, '#d9f0ff', 12, 1.1); break;
      case 'olum': olenler.push({ d: o.d, x: o.x, t: 0 }); kivilcim(o.x, -22, o.d.T.tur ? 40 : 11, o.d.T.renk[0], o.d.T.tur ? 170 : 100); if (o.d.T.tur) sarsinti = .5; break;
      case 'sandik': parca.push({ tur: 'sandik', n: o.n, x: o.x, y: -20, vx: rast(-25, 15), vy: -170, t: 0, sure: 1.9 }); break;
      case 'seviye': yaz(HX, -98, 'Seviye ' + o.sv + '!', '#ffe38a', 18, 1.800); parca.push({ tur: 'halka', x: HX, y: -30, r: 70, renk: '#ffe38a', t: 0, sure: .7 }); kivilcim(HX, -30, 22, '#ffe38a', 140); break;
      case 'patlama': parca.push({ tur: 'halka', x: o.x, y: -24, r: o.r * .75, renk: o.buyu ? ESYALAR[Kayit.giyili.silah.id].renk : '#ff9a4d', t: 0, sure: .35 }); break;
      case 'yildirim': parca.push({ tur: 'simsek', x: o.x, t: 0, sure: .28 }); break;
      case 'zincir': parca.push({ tur: 'zincir', x: o.x, x2: o.x2, t: 0, sure: .22 }); break;
      case 'saldiri': if (o.silah === 'kilic' || o.silah === 'gurz') parca.push({ tur: 'yayiz', x: HX + 12, y: -34, r: o.silah === 'gurz' ? 50 : 44, ozel: o.ozel, t: 0, sure: .2 }); break;
      case 'sarsinti': sarsinti = .35; for (let i = 0; i < 9; i++) parca.push({ tur: 'nokta', x: HX + rast(10, 100), y: 0, vx: rast(-30, 30), vy: rast(-110, -40), g: 260, renk: '#c9b090', r: 2.600, t: 0, sure: .5 }); break;
      case 'uyari': yaz(o.x, -120, '!', '#ff5a4d', 26, .9); break;
      case 'dirilis': yaz(HX, -98, 'Fener yeniden yandı!', '#ffe38a', 15, 1.600); parca.push({ tur: 'halka', x: HX, y: -30, r: 90, renk: '#ffcf5c', t: 0, sure: .8 }); break;
      case 'bolum': olenler = []; perde = 1; afis = { ust: ASAMALAR[asamaNo(o.g)].ad, alt: 'Bölüm ' + bolumAdi(o.g), t: 0, sure: 1.500 }; break;
      case 'dalga': afis = o.boss ? { ust: o.boss, alt: 'Boss dalgası', t: 0, sure: 1.800 } : { ust: 'Dalga ' + o.n, alt: '', t: 0, sure: .9 }; break;
      case 'zafer': afis = { ust: 'Bölüm temizlendi', alt: '', t: 0, sure: 1.900 }; break;
      case 'final': afis = { ust: 'Sis dağıldı', alt: 'Kül Ejderi düştü. Son fener hâlâ yanıyor.', t: 0, sure: 5.800 }; break;
      case 'yenilgi': afis = { ust: 'Fener söndü', alt: 'Bölüm baştan başlıyor', t: 0, sure: 2.300 }; break;
    }
    Savas.olay.length = 0;
  }

  function sahne(ctx, gen, yuk, dt, t) {
    c = ctx;
    // Sahne 200 birim yüksekliğe göre çizilir; dar pencerede küçülür
    const o = min(yuk / 200, max(gen / 560, .62)), W = gen / o, H = yuk / o, ust = H - 30;
    Savas.W = W;
    olaylar();
    c.save(); c.scale(o, o); c.translate(0, ust);
    if ((sarsinti = max(0, sarsinti - dt)) > 0) c.translate(rast(-4, 4) * sarsinti * 2, rast(-3, 3) * sarsinti * 2);
    c.lineCap = c.lineJoin = 'round';
    ARKA[asamaNo(Kayit.g)](W, ust, Savas.yol, t);

    const k = Savas.k, S = Savas, oldu = S.faz === 'oldu';
    if (!oldu) isik(HX + 14, -58, 120, '255,205,110', .3);
    // Derinliğe göre: arkadakiler önce
    const cizilecek = S.dusman.map(d => ({ y: d.derin, fn: () => {
      const p = { t: t + d.faz, atak: d.tel > 0 ? .3 : d.anim, yuru: d.yuru && !d.sersem, alev: d.alev > 0 };
      c.save(); c.translate(d.x + (d.tel > 0 ? sin(t * 60) * 1.500 : 0), d.derin);
      if (d.tel > 0) isik(0, -45, 85, '255,80,50', .55 * (1 - d.tel / .9) + .15);
      if (d.flash > 0) c.filter = 'brightness(1.9)'; else if (d.yavas > 0) c.filter = 'hue-rotate(150deg) saturate(.7)';
      dusmanCiz(d.id, p);
      c.filter = 'none';
      if (d.yakT > 0) for (let i = 0; i < 3; i++) el(-9 + i * 9, -12 - ((t * 40 + i * 9) % 24), 3, 5, i % 2 ? '#ffcf5c' : '#ff7a2b');
      if (d.sersem > 0) for (let i = 0; i < 3; i++) el(cos(t * 6 + i * 2.1) * 13, -boyu(d) - 6 + sin(t * 6 + i * 2.1) * 4, 2.200, 2.200, '#ffe38a');
      if (!d.T.tur && d.can < d.canMax) { const y = -boyu(d) - (['ucan', 'balik'].includes(d.T.cizim) ? 26 : 18); kt('rgba(20,10,16,.8)', -15, y, 30, 4); kt('#ff6a55', -14, y + 1, 28 * max(0, d.can / d.canMax), 2); }
      if (d.alev > 0) { // ejder nefesi
        for (let i = 0; i < 16; i++) { const q = (t * 2.200 + i / 16) % 1; el(-86 - q * (d.x - 86 - HX), -56 + q * 24 + sin(i * 9 + t * 20) * 7 * q, 5 + q * 10, 4 + q * 8, ['#ffe38a', '#ff9a3d', '#e0482a'][i % 3]); }
      }
      c.restore();
    } }));
    cizilecek.push({ y: 5, fn: () => {
      c.save(); c.translate(HX, 5);
      if (oldu) { const q = min(1, (2.4 - S.t) * 2.500); c.rotate(-q * 1.450); c.globalAlpha = max(.25, 1 - (2.4 - S.t) * .35); }
      if (k.flash > 0) c.filter = 'brightness(1.7)';
      kahraman({ t, yuru: S.faz === 'yuru' || S.faz === 'bitti' || (S.faz === 'dovus' && k.yuru), atak: k.anim, giyili: Kayit.giyili });
      c.filter = 'none';
      if (k.kalkan > 0) { c.globalAlpha = .5; yay('#9fd4ff', 2.500, 1, -34, 40 + sin(t * 4), 0, TAU); c.globalAlpha = 1; }
      if (k.sersem > 0) for (let i = 0; i < 3; i++) el(cos(t * 6 + i * 2.1) * 13, -72 + sin(t * 6 + i * 2.1) * 4, 2.200, 2.200, '#ffe38a');
      c.restore();
    } });
    for (const q of olenler) cizilecek.push({ y: q.d.derin, fn: () => { c.save(); c.globalAlpha = max(0, 1 - q.t / .5); c.translate(q.x + q.t * 34, q.d.derin); c.rotate(q.t * .9); c.scale(1, 1 - q.t * .8); dusmanCiz(q.d.id, { t: q.d.faz, atak: 0, yuru: false }); c.restore(); } });
    cizilecek.sort((a, b) => a.y - b.y).forEach(q => q.fn());
    olenler = olenler.filter(q => (q.t += dt) < .5);

    for (const m of S.mermi) {
      if (!m.dost) { isik(m.x, m.y, 15, '255,190,90', .7); el(m.x, m.y, 4.500, 4.500, m.renk); el(m.x + 7, m.y, 3, 2.400, m.renk); continue; }
      const r = ESYALAR[Kayit.giyili.silah.id].renk;
      if (m.tur === 'ok') { cz('#6b4a34', 2, m.x - 20, m.y, m.x, m.y); pl(r, m.x - 1, m.y - 3.500, m.x + 7, m.y, m.x - 1, m.y + 3.500); }
      else if (m.tur === 'bicak') icinde(m.x, m.y, m.x * .06, () => silah('hancer', r));
      else if (m.tur === 'kesik') { c.globalAlpha = .75; yay('#eaf6ff', 6, m.x - 24, -34, 33, -1.050, 1.050); yay(r, 2.500, m.x - 31, -34, 33, -.9, .9); c.globalAlpha = 1; }
      else { isik(m.x, m.y, 24, '255,235,170', .8); el(m.x, m.y, 7, 7, r); el(m.x - 2, m.y - 2, 3, 3, '#fff'); }
    }

    for (const p of parca) {
      p.t += dt;
      const q = min(1, p.t / p.sure);
      if (p.vx) p.x += p.vx * dt;
      if (p.vy) p.y += p.vy * dt;
      if (p.g) p.vy += p.g * dt;
      c.globalAlpha = q > .6 ? (1 - q) / .4 : 1;
      if (p.tur === 'yazi') { p.vy *= .97; c.font = `800 ${p.boy}px "Segoe UI",sans-serif`; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(25,12,20,.85)'; c.strokeText(p.metin, p.x, p.y); c.fillStyle = p.renk; c.fillText(p.metin, p.x, p.y); }
      else if (p.tur === 'nokta') el(p.x, p.y, p.r, p.r, p.renk);
      else if (p.tur === 'halka') { c.globalAlpha = 1 - q; yay(p.renk, 5 * (1 - q) + 1, p.x, p.y, p.r * q ** .5, 0, TAU); }
      else if (p.tur === 'yayiz') { c.globalAlpha = (1 - q) * .8; yay(p.ozel ? '#ffe38a' : '#fff', 6 * (1 - q) + 1, p.x, p.y, p.r, -1.400 + q, -.2 + q * 1.200); }
      else if (p.tur === 'simsek') { c.globalAlpha = 1 - q; const l = [p.x + 10, -ust]; for (let i = 1; i < 6; i++) l.push(p.x + rast(-9, 9), -ust + ust * i / 6); l.push(p.x, 0); cz('#bcd4ff', 5, ...l); cz('#fff', 2, ...l); }
      else if (p.tur === 'zincir') { c.globalAlpha = 1 - q; cz('#a8c8ff', 3, p.x, -30, (p.x + p.x2) / 2, -30 + rast(-14, 14), p.x2, -30); }
      else if (p.tur === 'sandik') { p.vy += 480 * dt; if (p.y > 8) { p.y = 8; p.vy *= -.4; p.vx *= .5; } c.save(); c.translate(p.x, p.y); c.scale(.85, .85); sandikCiz(p.n); c.restore(); }
    }
    c.globalAlpha = 1;
    parca = parca.filter(p => p.t < p.sure);

    // Boss can çubuğu
    const boss = S.dusman.find(d => d.T.tur), cg = min(320, W * .5);
    if (boss) {
      const x = W / 2 - cg / 2, y = -ust + 22;
      yaziCiz(boss.T.ad, W / 2, y - 6, 12, '#ffe9c4');
      kt('rgba(20,10,16,.8)', x - 2, y - 2, cg + 4, 10); kt(boss.T.tur === 2 ? '#e0453a' : '#e58a3c', x, y, cg * max(0, boss.can / boss.canMax), 6);
    }
    if (afis) {
      afis.t += dt;
      const q = afis.t / afis.sure;
      if (q >= 1) afis = null;
      else {
        c.globalAlpha = min(1, q * 7, (1 - q) * 5);
        yaziCiz(afis.ust, W / 2, -ust * .5 - 14, 26, '#fff1cf', 'Constantia,Georgia,serif');
        if (afis.alt) yaziCiz(afis.alt, W / 2, -ust * .5 + 7, 13, '#ffd9a0');
        c.globalAlpha = 1;
      }
    }
    c.restore();
    if ((perde = max(0, perde - dt * 2.200)) > 0) { c.globalAlpha = perde; kt('#1c1216', 0, 0, gen, yuk); c.globalAlpha = 1; }
  }
  function yaziCiz(m, x, y, boy, renk, aile = '"Segoe UI",sans-serif') {
    c.font = `700 ${boy}px ${aile}`; c.textAlign = 'center'; c.lineWidth = boy / 5; c.strokeStyle = 'rgba(28,14,20,.85)';
    c.strokeText(m, x, y); c.fillStyle = renk; c.fillText(m, x, y);
  }

  // Panellerdeki küçük tuvaller: ortası alt orta nokta
  function kucuk(tuval, olcek, fn) {
    c = tuval.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, tuval.width, tuval.height);
    c.translate(tuval.width / 2, tuval.height - 10 * olcek);
    c.scale(olcek, olcek);
    fn();
  }
  return {
    sahne, ikonCiz, kisa,
    portre: (tv, t) => kucuk(tv, 2.4, () => { c.translate(-10, 0); kahraman({ t, yuru: false, atak: 0, giyili: Kayit.giyili }); }),
    sandik: (tv, n, acik) => kucuk(tv, 3.400, () => sandikCiz(n, acik)),
    dusman: (tv, id, t) => kucuk(tv, DUSMANLAR[id].tur ? .5 : 1, () => { if (['ucan', 'balik'].includes(DUSMANLAR[id].cizim)) { c.scale(.75, .75); c.translate(3, 8); } if (DUSMANLAR[id].cizim === 'ejder') { c.scale(.8, .8); c.translate(-14, 0); } dusmanCiz(id, { t, atak: 0, yuru: false }); })
  };
})();
