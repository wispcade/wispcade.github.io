'use strict';
// Bütün sesler ve müzik tarayıcıda üretilir, ses dosyası yoktur
const Ses = (() => {
  let ac = null, efekt, muzik, gurultu;
  const sonCalis = {};

  // Tarayıcı sese ancak ilk tıklama veya tuştan sonra izin verir
  function baslat() {
    if (!ac) {
      try { ac = new AudioContext(); } catch { return; }
      const sinir = ac.createDynamicsCompressor();
      sinir.connect(ac.destination);
      efekt = ac.createGain(); efekt.connect(sinir);
      muzik = ac.createGain(); muzik.connect(sinir);
      // Müziğe hafif yankı
      const g = ac.createDelay(1), geri = ac.createGain(), az = ac.createBiquadFilter();
      g.delayTime.value = .33; geri.gain.value = .32; az.type = 'lowpass'; az.frequency.value = 1500;
      muzik.connect(g); g.connect(az); az.connect(geri); geri.connect(g); geri.connect(sinir);
      gurultu = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const v = gurultu.getChannelData(0);
      for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
      duzey();
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  }
  function duzey() {
    if (!ac) return;
    efekt.gain.setTargetAtTime(Kayit.ayar.efekt ** 2 * .9, ac.currentTime, .03);
    muzik.gain.setTargetAtTime(Kayit.ayar.muzik ** 2 * .9, ac.currentTime, .03);
  }

  function zarf(g, t, ses, giris, sure) {
    g.gain.setValueAtTime(.0001, t);
    g.gain.linearRampToValueAtTime(ses, t + giris);
    g.gain.exponentialRampToValueAtTime(.0001, t + sure);
  }
  function nota(f1, f2, sure, tip, ses, gecik = 0, hedef = efekt, giris = .005, t = ac.currentTime + gecik) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tip;
    o.frequency.setValueAtTime(f1, t);
    if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(f2, t + sure);
    zarf(g, t, ses, giris, sure);
    o.connect(g); g.connect(hedef);
    o.start(t); o.stop(t + sure + .02);
  }
  function hisirti(f1, f2, sure, ses, tip = 'bandpass', hedef = efekt, t = ac.currentTime) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = gurultu;
    f.type = tip; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + sure);
    zarf(g, t, ses, .004, sure);
    s.connect(f); f.connect(g); g.connect(hedef);
    s.start(t, Math.random() * .5, sure + .02);
  }
  const dizi = (notalar, ara, sure, tip, ses) => notalar.forEach((n, i) => nota(n, n, sure, tip, ses, i * ara));

  const EFEKT = {
    saldiri({ silah, ozel }) {
      const k = ozel ? 1.5 : 1;
      if (silah === 'kilic') hisirti(2600, 700, .13, .22 * k);
      else if (silah === 'gurz') { nota(130, 45, .2, 'sine', .4 * k); hisirti(500, 120, .13, .2 * k, 'lowpass'); }
      else if (silah === 'hancer') hisirti(4200, 1800, .06, .14 * k);
      else if (silah === 'yay') { nota(420, 170, .09, 'triangle', .2 * k); hisirti(3200, 1200, .08, .08 * k); }
      else { nota(520, 980, .17, 'sine', .15 * k); nota(780, 1300, .15, 'sine', .07 * k); }
    },
    hasar({ krit, sureli }) { if (sureli) return; if (krit) { nota(900, 320, .1, 'square', .08); hisirti(1800, 500, .09, .18); } else hisirti(900, 300, .06, .1); },
    darbe() { nota(190, 80, .12, 'triangle', .22); },
    olum({ d }) { if (d.T.tur) { nota(160, 32, .9, 'sawtooth', .22); hisirti(900, 90, .9, .35, 'lowpass'); } else nota(300, 85, .17, 'triangle', .15); },
    sandik({ n }) { dizi([[660, 880], [660, 880, 1100], [660, 880, 1100, 1320, 1760]][n], .07, .22, 'sine', .15); },
    seviye() { dizi([523, 659, 784, 1047], .09, .4, 'triangle', .2); },
    patlama() { hisirti(700, 90, .25, .26, 'lowpass'); },
    yildirim() { hisirti(5000, 400, .22, .2, 'highpass'); },
    zincir() { hisirti(4200, 1500, .09, .1, 'highpass'); },
    sarsinti() { nota(85, 34, .35, 'sine', .45); },
    uyari() { nota(330, 330, .12, 'square', .07); nota(330, 330, .12, 'square', .07, .18); },
    dalga({ boss }) { if (boss) { nota(98, 98, .9, 'sawtooth', .12); nota(104, 104, .9, 'sawtooth', .1); } },
    zafer() { dizi([523, 784, 1047], .11, .35, 'triangle', .16); },
    final() { dizi([392, 523, 659, 784, 1047, 1319], .16, .8, 'triangle', .2); },
    yenilgi() { dizi([392, 330, 262, 196], .17, .45, 'triangle', .17); },
    dirilis() { dizi([330, 494, 659, 988], .07, .5, 'sine', .18); },
    // Arayüz
    kusan() { hisirti(2400, 900, .07, .16); nota(620, 620, .08, 'triangle', .12, .04); },
    ac() { hisirti(500, 1700, .16, .16); dizi([784, 988, 1319], .06, .28, 'sine', .13); },
    parcala() { hisirti(3800, 700, .2, .2); },
    guclendir() { nota(1250, 1240, .3, 'triangle', .17); nota(1880, 1860, .25, 'sine', .09); dizi([784, 1175], .1, .3, 'sine', .11); },
    puan() { nota(700, 1050, .1, 'sine', .15); }
  };
  function cal(tip, v = {}) {
    if (!ac || ac.state !== 'running' || !Kayit.ayar.efekt || !EFEKT[tip]) return;
    // Aynı ses üst üste binip gürültüye dönüşmesin
    if (ac.currentTime - (sonCalis[tip] ?? -1) < .06) return;
    sonCalis[tip] = ac.currentTime;
    EFEKT[tip](v);
  }

  /* ---------- Müzik ---------- */
  // gam: yarım ton dizisi, akor: gam basamakları, ezgi: 32 adımlık döngü (-1 boş)
  const PARCA = [
    { kok: 57, bpm: 84, gam: [0, 2, 3, 5, 7, 8, 10], akor: [0, 5, 2, 6], tini: 'triangle',
      ezgi: [4, -1, 2, -1, 0, -1, 2, 4, 5, -1, 4, -1, 2, -1, -1, -1, 4, -1, 6, -1, 7, -1, 6, 4, 3, -1, 4, -1, 1, -1, -1, -1] },
    { kok: 50, bpm: 68, gam: [0, 2, 3, 5, 7, 9, 10], akor: [0, 3, 6, 4], tini: 'sine',
      ezgi: [7, -1, -1, 4, -1, -1, 8, -1, 7, -1, -1, -1, 5, -1, -1, -1, 6, -1, -1, 4, -1, -1, 2, -1, 4, -1, -1, -1, -1, -1, 1, -1] },
    { kok: 52, bpm: 100, gam: [0, 1, 4, 5, 7, 8, 10], akor: [0, 1, 0, 6], tini: 'triangle',
      ezgi: [0, -1, 0, 1, 2, -1, 1, 0, 1, -1, 3, -1, 1, -1, -1, -1, 4, -1, 4, 5, 4, -1, 2, 1, 0, -1, 1, -1, -1, -1, 0, -1] }
  ];
  let adim = 0, siradaki = 0, calan = -1;
  function muzikAdim(asama, boss) {
    if (!ac || ac.state !== 'running' || !Kayit.ayar.muzik) { siradaki = 0; return; }
    const P = PARCA[asama], sn = 60 / P.bpm / 2 / (boss ? 1.15 : 1);
    if (calan !== asama) { calan = asama; adim = 0; }
    if (siradaki < ac.currentTime) siradaki = ac.currentTime + .05;
    const hz = b => 440 * 2 ** ((P.kok + P.gam[((b % 7) + 7) % 7] + 12 * Math.floor(b / 7) - 69) / 12);
    while (siradaki < ac.currentTime + .3) {
      const t = siradaki, i = adim % 32, kok = P.akor[i >> 3], calNota = (f, sure, tip, ses, giris) => nota(f, f, sure, tip, ses, 0, muzik, giris, t);
      if (i % 8 === 0) for (const b of [0, 2, 4]) calNota(hz(kok + b), sn * 9, 'triangle', .1, .5);
      if (i % 8 === 0 || i % 8 === 5 || (boss && i % 2 === 0)) calNota(hz(kok) / 2, sn * 1.8, 'triangle', .26, .01);
      // İkinci turda ezgi susar, müzik nefes alır
      if (P.ezgi[i] >= 0 && (boss || adim % 64 < 32)) calNota(hz(P.ezgi[i]) * 2, sn * 2.4, P.tini, .13, .01);
      if (boss) { if (i % 4 === 0) nota(120, 42, .18, 'sine', .5, 0, muzik, .004, t); if (i % 4 === 2) hisirti(1800, 900, .08, .12, 'bandpass', muzik, t); }
      siradaki += sn; adim++;
    }
  }
  return { baslat, duzey, cal, muzikAdim };
})();
