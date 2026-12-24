'use strict';
/* ---------- Kayıt ---------- */
const KAYIT_AD = 'od:fener';
const Kayit = {
  sv: 1, xp: 0, g: 1, enUst: 1, bitti: false, tekrar: false,
  giyili: { silah: { id: 'kilic1', g: 1, n: 0, k: 1, ek: [] }, migfer: null, zirh: null, cizme: null, tilsim: null },
  puan: { kuvvet: 0, dayanim: 0, ceviklik: 0 }, toz: 0, zaman: 0, ayar: { efekt: .5, muzik: .35 },
  envanter: [], sandik: [[], [], []] // sandıklar düştükleri bölümün numarasını taşır
};
(function yukle() {
  let v;
  try { v = JSON.parse(localStorage.getItem(KAYIT_AD)); } catch { return; }
  if (!v || typeof v !== 'object') return;
  // Bozuk veya elle değiştirilmiş kayıt oyunu çökertmesin
  const sayi = (x, a, b, y) => Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : y;
  const tam = (x, a, b, y) => Math.floor(sayi(x, a, b, y));
  const esya = (e, yuva) => {
    if (!e || !Object.hasOwn(ESYALAR, e.id) || (yuva && ESYALAR[e.id].yuva !== yuva)) return null;
    const ek = (Array.isArray(e.ek) ? e.ek : []).filter(x => Array.isArray(x) && Object.hasOwn(EK_STAT, x[0])).slice(0, 2).map(x => [x[0], sayi(x[1], 0, EK_STAT[x[0]][1], 0)]);
    return { id: e.id, g: tam(e.g, 1, SON_BOLUM, 1), n: tam(e.n, 0, 2, 0), k: sayi(e.k, .9, 1.1, 1), p: tam(e.p, 0, EN_ARTI, 0), ek };
  };
  Kayit.sv = tam(v.sv, 1, 99, 1);
  Kayit.xp = sayi(v.xp, 0, 1e12, 0);
  Kayit.enUst = tam(v.enUst, 1, SON_BOLUM, 1);
  Kayit.g = tam(v.g, 1, Kayit.enUst, 1);
  Kayit.bitti = v.bitti === true;
  Kayit.tekrar = v.tekrar === true;
  Kayit.toz = tam(v.toz, 0, 1e6, 0);
  Kayit.zaman = sayi(v.zaman, 0, Date.now(), 0);
  for (const a in Kayit.ayar) Kayit.ayar[a] = sayi(v.ayar?.[a], 0, 1, Kayit.ayar[a]);
  for (const p in PUANLAR) Kayit.puan[p] = tam(v.puan?.[p], 0, 98, 0);
  if (bosPuan() < 0) for (const p in PUANLAR) Kayit.puan[p] = 0;
  for (const y in Kayit.giyili) Kayit.giyili[y] = esya(v.giyili?.[y], y) || (y === 'silah' ? Kayit.giyili.silah : null);
  if (Array.isArray(v.envanter)) Kayit.envanter = v.envanter.map(e => esya(e)).filter(Boolean).slice(0, ENVANTER_SINIR);
  for (let i = 0; i < 3; i++) if (Array.isArray(v.sandik?.[i])) Kayit.sandik[i] = v.sandik[i].slice(0, 500).map(g => tam(g, 1, SON_BOLUM, 1));
})();
// Dağıtılmamış puan sayılmaz, hesaplanır: eski kayıtlar da puanlarını alır
function bosPuan() { return Kayit.sv - 1 - Kayit.puan.kuvvet - Kayit.puan.dayanim - Kayit.puan.ceviklik; }
function kaydet() { Kayit.zaman = Date.now(); try { localStorage.setItem(KAYIT_AD, JSON.stringify(Kayit)); } catch {} }

/* ---------- Savaş ---------- */
const HX = 130; // kahramanın sahnedeki yeri
const Savas = {
  W: 900, yol: 0, faz: 'yuru', t: 0, dalga: 0, dusman: [], mermi: [], olay: [], st: null,
  k: { can: 1, kalkan: 0, bekle: 0, anim: 0, animS: .3, vurdu: true, sayac: 0, ozel: false, garanti: false, sersem: 0, flash: 0, dirildi: false, yuru: false },

  bildir(tip, v) { this.olay.push({ tip, ...v }); },
  statYenile() {
    const eski = this.st?.can;
    this.st = karakterStat(Kayit.sv, Kayit.giyili, Kayit.puan);
    // Eşya değiştirince can oranı korunur
    this.k.can = eski ? Math.min(this.st.can, this.k.can * this.st.can / eski) : this.st.can;
  },
  basla(g) {
    Kayit.g = g;
    this.statYenile();
    this.dusman = []; this.mermi = []; this.dalga = 0; this.faz = 'yuru'; this.t = 1.3;
    Object.assign(this.k, { can: this.st.can, kalkan: 0, bekle: 0, anim: 0, vurdu: true, sayac: 0, garanti: false, sersem: 0, dirildi: false });
    this.bildir('bolum', { g });
  },

  dogur(id, x) {
    const T = DUSMANLAR[id], v = dusmanDeger(id, Kayit.g);
    const d = { id, T, x, derin: rast(-3, 13), pay: rast(0, 22), can: v.can, canMax: v.can, v, bekle: rast(.2, .8), anim: 0, animS: .45, vurdu: true,
      yak: 0, yakT: 0, kan: [], yavas: 0, sersem: 0, flash: 0, birik: 0, birikT: 0, yeni: true, ozT: 5, tel: 0, alev: 0, cagirdi: false, faz: rast(0, 9), yuru: true };
    this.dusman.push(d);
    return d;
  },
  dalgaKur() {
    this.dalga++;
    const g = Kayit.g, boss = bossu(g), son = this.dalga === dalgaSayisi(g), bas = Math.max(560, this.W + 40);
    if (boss && son) this.dogur(boss, bas);
    else {
      const n = 3 + Math.floor(bolumNo(g) / 3) + (this.dalga > 1 ? 1 : 0), h = havuz(g);
      for (let i = 0; i < n; i++) this.dogur(sec(h), bas + i * rast(38, 70));
    }
    if (this.st.oz.kalkan) this.k.kalkan = this.st.can * this.st.oz.kalkan / 100;
    this.bildir('dalga', { n: this.dalga, boss: boss && son ? DUSMANLAR[boss].ad : null });
  },

  adim(dt) {
    const k = this.k, st = this.st;
    k.flash = Math.max(0, k.flash - dt);
    if (this.faz === 'oldu' || this.faz === 'bitti') {
      if (this.faz === 'bitti') this.yol += 60 * dt;
      if ((this.t -= dt) <= 0) this.basla(this.sonraki);
      return;
    }
    k.can = Math.min(st.can, k.can + st.yenileme * dt);
    if (k.anim > 0) {
      k.anim += dt / k.animS;
      if (!k.vurdu && k.anim >= .5) { k.vurdu = true; this.saldir(); }
      if (k.anim >= 1) k.anim = 0;
    }
    if (this.faz === 'yuru') {
      this.yol += 110 * dt;
      k.can = Math.min(st.can, k.can + st.can * .14 * dt); // dalga arasında soluklanır
      if ((this.t -= dt) <= 0) { this.faz = 'dovus'; this.dalgaKur(); }
    } else {
      k.sersem = Math.max(0, k.sersem - dt);
      k.bekle -= dt;
      const hedefVar = this.yakin(st.menzil).length > 0;
      // Uzakta duran düşmana yakın dövüşçü kendisi yürür (dünya ona doğru kayar)
      k.yuru = !hedefVar && !k.sersem && !k.anim && this.dusman.length > 0 && this.dusman.every(d => d.x < 560 && !d.yuru);
      if (k.yuru) { this.yol += 130 * dt; for (const d of this.dusman) d.x -= 130 * dt; }
      if (k.bekle <= 0 && !k.sersem && hedefVar) {
        k.bekle = 1 / st.hiz;
        k.animS = Math.min(.42, .85 / st.hiz);
        k.anim = .001; k.vurdu = false;
        k.ozel = ++k.sayac % st.ozelS === 0;
      }
    }
    this.mermiler(dt);
    for (const d of [...this.dusman]) { this.dusmanAdim(d, dt); if (this.faz === 'oldu') return; }
    if (this.faz === 'dovus' && !this.dusman.length) {
      if (this.dalga >= dalgaSayisi(Kayit.g)) this.bolumBitti();
      else { this.faz = 'yuru'; this.t = 1.6; }
    }
  },
  bolumBitti() {
    const g = Kayit.g;
    this.faz = 'bitti'; this.t = 2;
    if (g === SON_BOLUM && !Kayit.bitti) { Kayit.bitti = true; this.t = 6; this.bildir('final'); } else this.bildir('zafer');
    if (g < SON_BOLUM) Kayit.enUst = Math.max(Kayit.enUst, g + 1);
    this.sonraki = Kayit.tekrar ? g : Math.min(SON_BOLUM, g + 1);
    kaydet();
  },

  // Menzildekiler, yakından uzağa
  yakin(m) { return this.dusman.filter(d => d.can > 0 && d.x - HX <= m).sort((a, b) => a.x - b.x); },
  at(m) { this.mermi.push({ x: HX + 26, y: -38, vx: 620, delme: 0, carpan: 1, vurulan: new Set(), dost: true, ...m }); },

  saldir() {
    const st = this.st, oz = this.k.ozel, hedef = this.yakin(st.menzil + 20);
    this.bildir('saldiri', { silah: st.tip, ozel: oz });
    if (st.tip === 'kilic') {
      hedef.slice(0, 2).forEach(d => this.vur(d, 1));
      if (oz) this.at({ tur: 'kesik', carpan: 1, delme: 99, vx: 480 });
    } else if (st.tip === 'gurz') {
      hedef.forEach(d => { this.vur(d, oz ? 1.3 : 1); if (oz) this.sersemlet(d, 1.1); });
      if (oz) this.bildir('sarsinti', {});
    } else if (st.tip === 'hancer') {
      if (hedef[0]) this.vur(hedef[0], 1);
      if (oz) for (const i of [0, 1, 2]) this.at({ tur: 'bicak', y: -46 + i * 9, vx: 640 - i * 50, carpan: .9 });
    } else if (st.tip === 'yay') {
      const delme = 1 + (st.oz.delme || 0);
      for (const i of oz ? [0, 1, 2] : [0]) this.at({ tur: 'ok', y: -40 + i * 8, vx: 640 - i * 70, delme, carpan: i ? .7 : 1 });
    } else {
      this.at({ tur: 'kure', vx: 380, patla: 62 });
      if (oz) for (const d of this.yakin(1000)) { this.bildir('yildirim', { x: d.x }); this.vur(d, 1.1); }
    }
  },

  sersemlet(d, sn) { d.sersem = Math.max(d.sersem, d.T.tur ? sn * .35 : sn); },
  // sade: ikincil hasar, yeni özellik tetiklemez
  vur(d, carpan, sade) {
    if (d.can <= 0) return;
    const st = this.st, oz = st.oz, k = this.k;
    let h = st.hasar * carpan * rast(.92, 1.08);
    const krit = !sade && (k.garanti || Math.random() * 100 < st.krit);
    if (krit) { h *= 1 + st.kritH / 100; k.garanti = false; }
    if (oz.ilk && d.yeni) h *= 1 + oz.ilk / 100;
    if (oz.infaz && d.can < d.canMax * .35) h *= 1 + oz.infaz / 100;
    if (oz.dev && d.T.tur) h *= 1 + oz.dev / 100;
    if (oz.ofke && k.can < st.can / 2) h *= 1 + oz.ofke / 100;
    d.yeni = false;
    d.flash = .1;
    if (!d.T.tur && !sade) d.x += 5;
    if (oz.cancal) k.can = Math.min(st.can, k.can + h * oz.cancal / 100);
    this.bildir('hasar', { x: d.x, d, n: h, krit });
    if (!sade) {
      if (oz.yak) { d.yak = Math.max(d.yakT > 0 ? d.yak : 0, st.hasar * oz.yak / 100); d.yakT = 3; }
      if (oz.kan) { d.kan.push({ dps: h * oz.kan / 400, t: 4 }); if (d.kan.length > 5) d.kan.shift(); }
      if (oz.dondur && Math.random() * 100 < oz.dondur) d.yavas = 2;
      if (oz.sersem && Math.random() * 100 < oz.sersem) this.sersemlet(d, 1);
      if (oz.zincir && Math.random() * 100 < oz.zincir) {
        const o = this.dusman.filter(e => e !== d && e.can > 0 && Math.abs(e.x - d.x) < 200).slice(0, 2);
        o.forEach(e => { this.bildir('zincir', { x: d.x, x2: e.x }); this.vur(e, .6, true); });
      }
    }
    this.canAzalt(d, h);
    if (!sade && oz.cift && Math.random() * 100 < oz.cift) this.vur(d, 1, true);
  },
  canAzalt(d, h) {
    if (d.can <= 0) return;
    d.can -= h;
    if (d.can <= 0) this.oldur(d);
  },
  oldur(d) {
    const oz = this.st.oz, k = this.k;
    this.dusman.splice(this.dusman.indexOf(d), 1);
    this.bildir('olum', { d, x: d.x });
    if (oz.tazele) k.can = Math.min(this.st.can, k.can + this.st.can * oz.tazele / 100);
    if (Math.random() * 100 < d.v.sandik * (1 + (oz.sans || 0) / 100)) {
      const n = agirlikli(d.v.dagilim);
      if (Kayit.sandik[n].length < 500) Kayit.sandik[n].push(Kayit.g);
      this.bildir('sandik', { x: d.x, n });
    }
    const xp = Math.round(d.v.xp * (1 + (oz.bilge || 0) / 100));
    this.xpEkle(xp);

    if (oz.patlama) {
      this.bildir('patlama', { x: d.x, r: 70 });
      for (const e of [...this.dusman]) if (Math.abs(e.x - d.x) < 70) this.vur(e, oz.patlama / 100, true);
    }
  },

  xpEkle(xp) {
    const once = Kayit.sv;
    Kayit.xp += xp;
    while (Kayit.sv < 99 && Kayit.xp >= gerekenXp(Kayit.sv)) Kayit.xp -= gerekenXp(Kayit.sv++);
    if (Kayit.sv === once) return;
    this.statYenile();
    this.k.can = this.st.can;
    this.bildir('seviye', { sv: Kayit.sv });
  },
  // Oyun kapalıyken geçen süre için, bulunulan bölümün kazancının küçük bir kısmı
  yoklukOdulu(sn) {
    if (!(sn >= YOKLUK.enAz)) return null;
    const g = Kayit.g, h = havuz(g).map(id => dusmanDeger(id, g)), ort = f => h.reduce((a, v) => a + f(v), 0) / h.length;
    const oldurme = Math.min(sn, YOKLUK.enCok) / YOKLUK.bolumSn * YOKLUK.oran * (dalgaSayisi(g) * (4 + Math.floor(bolumNo(g) / 3)) - 1);
    const xp = Math.round(oldurme * ort(v => v.xp)), beklenen = Math.min(YOKLUK.sandik, oldurme * ort(v => v.sandik) / 100);
    const sandik = [0, 0, 0], once = Kayit.sv;
    for (let i = Math.floor(beklenen + Math.random()); i > 0; i--) {
      const n = agirlikli(h[0].dagilim);
      if (Kayit.sandik[n].length < 500) { Kayit.sandik[n].push(g); sandik[n]++; }
    }
    this.xpEkle(xp);
    return { sn, xp, sandik, seviye: Kayit.sv - once };
  },

  dusmanAdim(d, dt) {
    if (d.can <= 0) return;
    const T = d.T;
    d.flash = Math.max(0, d.flash - dt);
    // Zamanla işleyen hasarlar yarım saniyede bir sayı gösterir
    let sureli = 0;
    if (d.yakT > 0) { d.yakT -= dt; sureli += d.yak * dt; }
    for (const s of d.kan) { s.t -= dt; sureli += s.dps * dt; }
    d.kan = d.kan.filter(s => s.t > 0);
    if (sureli) {
      d.birik += sureli;
      if ((d.birikT += dt) > .5) { this.bildir('hasar', { x: d.x, d, n: d.birik, sureli: true }); d.birik = d.birikT = 0; }
      this.canAzalt(d, sureli);
      if (d.can <= 0) return;
    }
    if (d.sersem > 0) { d.sersem -= dt; d.yuru = false; return; }
    d.yavas = Math.max(0, d.yavas - dt);
    const z = dt * (d.yavas ? .5 : 1);
    const durak = HX + T.menzil + d.pay;
    if (d.anim > 0) {
      d.anim += z / d.animS;
      if (!d.vurdu && d.anim >= .55) { d.vurdu = true; this.dusmanVur(d); if (this.faz === 'oldu' || d.can <= 0) return; }
      if (d.anim >= 1) d.anim = 0;
    }
    if (d.alev > 0) { // ejder nefesi: 1,2 sn boyunca art arda hasar
      const once = Math.floor(d.alev / .24);
      d.alev -= z;
      if (Math.floor(d.alev / .24) !== once) { this.hasarAl(d.v.hasar * .45, d); if (this.faz === 'oldu') return; }
      return;
    }
    if (d.tel > 0) { d.tel -= z; if (d.tel <= 0) this.ozelYap(d); return; }
    d.yuru = d.x > durak;
    if (d.yuru) { d.x = Math.max(durak, d.x - T.hiz * z); return; }
    if (T.cagir && !d.cagirdi && d.can < d.canMax / 2) {
      d.cagirdi = true;
      this.dogur(T.cagir, d.x + 60); this.dogur(T.cagir, d.x + 110);
      this.bildir('yazi', { x: d.x, metin: 'Yardım çağırdı!' });
    }
    if (T.ozel && (d.ozT -= z) <= 0) { d.ozT = 6.5; d.tel = .9; d.anim = 0; this.bildir('uyari', { d, x: d.x }); return; }
    if ((d.bekle -= z) <= 0 && !d.anim) { d.bekle = T.atak; d.anim = .001; d.vurdu = false; }
  },
  dusmanVur(d) {
    if (d.T.menzil > 100 && d.T.cizim !== 'ejder') this.mermi.push({ x: d.x - 16, y: -44, vx: -260, d, hasar: d.v.hasar, renk: d.T.renk[2] });
    else this.hasarAl(d.v.hasar, d);
  },
  ozelYap(d) {
    const h = d.v.hasar, o = d.T.ozel;
    if (o === 'yagmur') for (let i = 0; i < 4; i++) this.mermi.push({ x: d.x - 16 + i * 38, y: -62 + i * 7, vx: -300, d, hasar: h * .75, renk: d.T.renk[2] });
    else if (o === 'alev') d.alev = 1.2;
    else {
      this.bildir('sarsinti', {});
      if (o === 'sersem') { this.k.sersem = 1.3; this.bildir('yazi', { x: HX, metin: 'Sersemledin!' }); }
      this.hasarAl(h * (o === 'sersem' ? 1.2 : 2), d);
    }
  },
  hasarAl(h, d) {
    const st = this.st, k = this.k;
    if (this.faz !== 'dovus') return;
    if (Math.random() * 100 < st.kacin) {
      if (st.zirhTip === 'hafif') k.garanti = true;
      return this.bildir('yazi', { x: HX, metin: 'Kaçındı' });
    }
    const ham = h;
    h *= 1 - st.zirh / (st.zirh + 45 * 1.13 ** (Kayit.g - 1));
    if (st.zirhTip === 'agir') h *= .88;
    const emilen = Math.min(k.kalkan, h);
    k.kalkan -= emilen; h -= emilen;
    k.can -= h; k.flash = .12;
    this.bildir('darbe', { n: h, emilen });
    if (k.can <= 0) {
      if (st.oz.dirilis && !k.dirildi) {
        k.dirildi = true;
        k.can = st.can * Math.min(1, st.oz.dirilis / 100);
        this.bildir('dirilis', {});
      } else {
        k.can = 0; k.anim = 0;
        this.faz = 'oldu'; this.t = 2.4; this.sonraki = Kayit.g; this.mermi = [];
        this.bildir('yenilgi', {});
        kaydet();
        return;
      }
    }
    if (st.oz.diken && d && d.can > 0) { this.bildir('hasar', { x: d.x, d, n: ham * st.oz.diken / 100, sureli: true }); this.canAzalt(d, ham * st.oz.diken / 100); }
  },
  mermiler(dt) {
    for (const m of [...this.mermi]) {
      m.x += m.vx * dt;
      if (!m.dost) {
        if (m.x <= HX + 10) { m.bitti = true; this.hasarAl(m.hasar, m.d); if (this.faz === 'oldu') return; }
        continue;
      }
      if (m.x > Math.max(this.W, 600) + 60) { m.bitti = true; continue; }
      for (const d of [...this.dusman].sort((a, b) => a.x - b.x)) {
        if (m.vurulan.has(d) || d.can <= 0 || Math.abs(d.x - m.x) > (d.T.tur ? 30 : 16)) continue;
        m.vurulan.add(d);
        if (m.patla) {
          this.bildir('patlama', { x: m.x, r: m.patla, buyu: true });
          for (const e of [...this.dusman]) if (e !== d && Math.abs(e.x - d.x) < m.patla) this.vur(e, m.carpan * .7);
        }
        this.vur(d, m.carpan);
        if (m.delme-- <= 0) { m.bitti = true; break; }
      }
    }
    this.mermi = this.mermi.filter(m => !m.bitti);
  }
};
