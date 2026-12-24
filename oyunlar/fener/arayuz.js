'use strict';
(() => {
  let belge = document, pip = null; // oyun hep üstte duran pencereye taşınınca belge değişir
  const $ = id => belge.getElementById(id);
  const kisa = Cizim.kisa;
  // h('div.sinif', {özellikler}, ...çocuklar)
  function h(ad, oz, ...cocuk) {
    const [etiket, ...sinif] = ad.split('.');
    const e = document.createElement(etiket);
    if (sinif.length) e.className = sinif.join(' ');
    for (const k in oz) {
      if (k === 'n') e.style.setProperty('--n', NADIR[oz.n].renk);
      else if (k.startsWith('on')) e[k] = oz[k];
      else if (k.startsWith('aria') || k.startsWith('data')) e.setAttribute(k, oz[k]);
      else e[k] = oz[k];
    }
    e.append(...cocuk.flat().filter(x => x !== null && x !== undefined && x !== false));
    return e;
  }
  const tuval = (g, y) => h('canvas', { width: g, height: y, 'aria-hidden': true });
  const ikon = e => { const t = tuval(88, 88); Cizim.ikonCiz(t, e); return t; };
  const bin = n => Math.round(n).toLocaleString('tr-TR');
  const ondalik = n => (Math.round(n * 100) / 100).toLocaleString('tr-TR');

  /* ---------- Pencere boyutu ---------- */
  const KAPALI = 244, ACIK = 564;
  const acilir = window.name.startsWith('od-'); // siteden ayrı pencere olarak açıldı
  function pencere(icYuk, ilk) {
    if (pip) { try { pip.resizeTo(pip.outerWidth, icYuk + pip.outerHeight - pip.innerHeight); } catch {} return; }
    if (!acilir) return;
    const cerceve = outerHeight - innerHeight, yeni = icYuk + cerceve, ust = screen.availTop || 0;
    const alt = ilk ? ust + screen.availHeight : screenY + outerHeight; // alt kenar yerinde kalsın
    try { resizeTo(outerWidth, yeni); moveTo(screenX, Math.max(ust, alt - yeni)); } catch {}
  }

  /* ---------- Sekmeler ---------- */
  let acikSekme = null, secili = null, haritaG = Kayit.g, cikanlar = [], atOnay = false, sandikT = [0, 0, 0];
  const SEKME = { envanter: 'Envanter', karakter: 'Karakter', sandik: 'Sandıklar', harita: 'Harita', ayar: 'Ayarlar' };
  for (const k in SEKME) $('sekmeler').append(h('button', { type: 'button', id: 's-' + k, 'aria-pressed': false, onclick: () => sekme(k) }, SEKME[k]));
  function sekme(k) {
    const once = acikSekme;
    acikSekme = acikSekme === k ? null : k;
    if (k === 'harita') haritaG = Kayit.g;
    atOnay = false;
    $('oyun').classList.toggle('acik', !!acikSekme);
    $('panel').hidden = !acikSekme;
    $('panel').scrollTop = 0;
    if (!!once !== !!acikSekme) pencere(acikSekme ? ACIK : KAPALI);
    for (const s in SEKME) $('s-' + s).setAttribute('aria-pressed', s === acikSekme);
    ciz();
  }
  function ciz() {
    if (!acikSekme) return;
    // Yeniden çizimde klavye odağı ve kaydırma korunur
    const odak = belge.activeElement?.dataset?.k, kay = belge.querySelector('.canta')?.scrollTop;
    $('panel').replaceChildren(PANEL[acikSekme]());
    if (odak) belge.querySelector(`[data-k="${CSS.escape(odak)}"]`)?.focus({ preventScroll: true });
    if (kay) { const c = belge.querySelector('.canta'); if (c) c.scrollTop = kay; }
  }

  const gucle = e => karakterStat(Kayit.sv, { ...Kayit.giyili, [ESYALAR[e.id].yuva]: e }, Kayit.puan).guc;
  const ad = e => ESYALAR[e.id].ad + (e.p ? ' +' + e.p : '');
  function kare(e, ek = {}) {
    const T = ESYALAR[e.id];
    return h('button.kare', {
      type: 'button', n: e.n, title: ad(e), 'aria-label': `${ad(e)}, ${NADIR[e.n].ad} ${YUVALAR[T.yuva]}`, 'aria-pressed': secili === e,
      onclick: () => { secili = e; ciz(); }, ...ek
    }, ikon(e), e.p > 0 && h('span.arti', {}, '+' + e.p), !ek.takili && gucle(e) > Savas.st.guc && h('span.iyi', { title: 'Gücünü artırır' }));
  }

  function kusan(e) {
    const y = ESYALAR[e.id].yuva, i = Kayit.envanter.indexOf(e), eski = Kayit.giyili[y];
    if (i < 0) return;
    if (eski) Kayit.envanter[i] = eski; else Kayit.envanter.splice(i, 1);
    Kayit.giyili[y] = e;
    if (y === 'silah') { Savas.k.sayac = 0; Savas.k.anim = 0; Savas.mermi = Savas.mermi.filter(m => !m.dost); }
    Savas.statYenile();
    Ses.cal('kusan');
    kaydet(); ciz();
  }
  const tozu = liste => liste.reduce((a, e) => a + tozDegeri(e), 0);
  function parcala(liste) {
    Kayit.toz += tozu(liste);
    Ses.cal('parcala');
    Kayit.envanter = Kayit.envanter.filter(e => !liste.includes(e));
    if (liste.includes(secili)) secili = null;
    atOnay = false;
    kaydet(); ciz();
  }

  function guclendir(e) {
    const p = e.p || 0, bedel = artiBedel(p);
    if (p >= EN_ARTI || Kayit.toz < bedel) return;
    Kayit.toz -= bedel;
    e.p = p + 1;
    Savas.statYenile();
    Ses.cal('guclendir');
    kaydet(); ciz();
  }
  function puanVer(k) {
    if (bosPuan() < 1) return;
    Kayit.puan[k]++;
    Savas.statYenile();
    Ses.cal('puan');
    kaydet(); ciz();
  }

  function puanSifirla() {
    for (const k in Kayit.puan) Kayit.puan[k] = 0;
    Savas.statYenile();
    Ses.cal('parcala');
    kaydet(); ciz();
  }

  function detay() {
    const e = secili;
    if (!e) return h('div.detay', {}, h('p.soluk', {}, 'Bir eşya seç. Yeşil ok, eşyanın gücünü artıracağını gösterir.'));
    const T = ESYALAR[e.id], takili = Kayit.giyili[T.yuva], bu = takili === e, s = esyaStat(e), o = !bu && takili ? esyaStat(takili) : {};
    const satir = Object.keys({ ...s, ...(bu ? {} : o) }).flatMap(k => {
      const f = (s[k] || 0) - (o[k] || 0);
      return [h('span', {}, STATLAR[k]), h('span', {}, ondalik(s[k] || 0)),
        bu || !f ? h('span') : h('span' + (f > 0 ? '.artti' : '.azaldi'), {}, (f > 0 ? '+' : '') + ondalik(f))];
    });
    const fark = gucle(e) - Savas.st.guc;
    return h('div.detay', { n: e.n },
      h('h3', {}, ad(e)),
      h('p.soluk', {}, `${NADIR[e.n].ad} ${(SILAH_TIP[T.tip] || ZIRH_TIP[T.tip] || { ad: YUVALAR[T.yuva] }).ad}, bölüm ${bolumAdi(e.g)}`),
      h('div.satirlar', {}, satir),
      h('p.oz', {}, h('b', {}, OZELLIK[T.oz].ad + ': '), OZELLIK[T.oz].yaz(ondalik(esyaOz(e)))),
      (SILAH_TIP[T.tip] || ZIRH_TIP[T.tip]) && h('p.soluk', {}, (SILAH_TIP[T.tip] || ZIRH_TIP[T.tip]).acik),
      bu ? h('div.dugmeler', {}, (e.p || 0) >= EN_ARTI ? h('p.soluk', {}, 'En yüksek güçlendirmede.')
        : h('button.dugme.ana', { type: 'button', 'data-k': 'guclendir', disabled: Kayit.toz < artiBedel(e.p || 0), title: 'Eşyanın ana statlarını %5 artırır', onclick: () => guclendir(e) },
          `+${(e.p || 0) + 1} yap (${artiBedel(e.p || 0)} ışık tozu)`)) : [
        h('p', {}, 'Güç farkı: ', h('b' + (fark >= 0 ? '.artti' : '.azaldi'), {}, (fark > 0 ? '+' : '') + bin(fark))),
        h('div.dugmeler', {},
          h('button.dugme.ana', { type: 'button', 'data-k': 'kusan', onclick: () => kusan(e) }, 'Kuşan'),
          h('button.dugme', { type: 'button', 'data-k': 'at', onclick: () => parcala([e]) }, `Parçala (+${tozDegeri(e)} toz)`))]);
  }

  const PANEL = {
    envanter() {
      const siradan = Kayit.envanter.filter(e => e.n === 0);
      return h('div.envanter', {},
        h('div.yuvalar', {}, Object.keys(YUVALAR).map(y => Kayit.giyili[y]
          ? kare(Kayit.giyili[y], { takili: true, 'data-k': 'y-' + y }) : h('div.kare.bos', { title: YUVALAR[y] + ' yuvası boş' }, YUVALAR[y]))),
        h('div.canta', {},
          h('div.canta-ust', {}, h('h2', {}, `Çanta ${Kayit.envanter.length}/${ENVANTER_SINIR}`), h('span.oz', {}, `Işık tozu: ${bin(Kayit.toz)}`),
            siradan.length > 0 && h('button.dugme', { type: 'button', 'data-k': 'siradan', onclick: () => { if (atOnay) parcala(siradan); else { atOnay = true; ciz(); } } },
              atOnay ? `Emin misin? ${siradan.length} eşya (+${tozu(siradan)} toz)` : 'Sıradanları parçala')),
          Kayit.envanter.length ? h('div.canta-ic', {}, Kayit.envanter.map((e, i) => kare(e, { 'data-k': 'e-' + i })))
            : h('p.soluk', {}, 'Çantan boş. Düşen sandıkları Sandıklar sekmesinden aç.')),
        detay());
    },
    karakter() {
      const s = Savas.st, T = SILAH_TIP[s.tip], tv = tuval(300, 500), bos = bosPuan();
      tv.id = 'portre';
      const satir = [['Hasar', bin(s.hasar)], ['Can', bin(s.can)], ['Zırh', bin(s.zirh)], ['Saldırı hızı', ondalik(s.hiz) + '/sn'], ['Kritik şansı', '%' + ondalik(s.krit)],
        ['Kritik hasarı', '+%' + ondalik(s.kritH)], ['Kaçınma', '%' + ondalik(s.kacin)], ['Can yenileme', ondalik(s.yenileme) + '/sn']];
      const oz = Object.keys(s.oz);
      return h('div.karakter', {}, tv,
        h('section', {}, h('h2', {}, 'Fenerci, seviye ' + Kayit.sv), h('p', {}, 'Güç ', h('b', {}, bin(s.guc))),
          h('div.cift', {}, satir.flatMap(([a, b]) => [h('span.soluk', {}, a), h('b', {}, b)])),
          h('p.soluk', {}, 'Her seviye hasarı ve canı %4 artırır.')),
        h('section', {}, h('h2', {}, 'Stat puanları'), h('p' + (bos ? '.oz' : '.soluk'), {}, bos ? `Dağıtılacak ${bos} puanın var.` : 'Seviye atladıkça puan kazanırsın.'),
          Object.keys(PUANLAR).map(k => h('div.puan', {}, h('b', {}, `${PUANLAR[k].ad} ${Kayit.puan[k]}`),
            h('button.dugme' + (bos ? '.ana' : ''), { type: 'button', disabled: !bos, 'data-k': 'p-' + k, 'aria-label': PUANLAR[k].ad + ' artır', onclick: () => puanVer(k) }, '+'),
            h('span.soluk', {}, PUANLAR[k].acik))),
          h('button.dugme', { type: 'button', disabled: bos === Kayit.sv - 1, 'data-k': 'p-sifir', title: 'Ücretsiz. Bütün puanlar geri gelir.', onclick: puanSifirla }, 'Puanları sıfırla')),
        h('section', {}, h('h3', {}, T.ad), h('p', {}, T.acik),
          s.zirhTip && [h('h3', {}, ZIRH_TIP[s.zirhTip].ad), h('p', {}, ZIRH_TIP[s.zirhTip].acik)],
          h('h3', {}, 'Eşya özellikleri'),
          h('ul', {}, oz.map(k => h('li', {}, h('b.oz', {}, OZELLIK[k].ad + ': '), OZELLIK[k].yaz(ondalik(s.oz[k])))))));
    },
    sandik() {
      const dolu = Kayit.envanter.length >= ENVANTER_SINIR;
      return h('div.sandiklar', {},
        [0, 1, 2].map(n => {
          const tv = tuval(280, 216), adet = Kayit.sandik[n].length;
          tv.dataset.sandik = n;
          return h('div.sandik', { n }, tv, h('h3', {}, `${NADIR[n].sandik} (${adet})`),
            h('p.soluk', {}, SANDIK_ICI[n].map((y, i) => y ? `%${y} ${NADIR[i].ad}` : '').filter(Boolean).join(', ')),
            h('div.dugmeler', {},
              h('button.dugme.ana', { type: 'button', disabled: !adet || dolu, 'data-k': 'ac' + n, onclick: () => sandikAc(n, 1) }, 'Aç'),
              h('button.dugme', { type: 'button', disabled: adet < 2 || dolu, 'data-k': 'hep' + n, onclick: () => sandikAc(n, adet) }, 'Hepsini aç')));
        }),
        h('div', {}, h('h2.cikan-ust', {}, 'Son çıkanlar'),
          dolu && h('p.azaldi', {}, 'Çantan dolu. Yer açmak için Envanter sekmesinden eşya parçala.'),
          cikanlar.length ? h('div.cikan', {}, cikanlar.map((e, i) => h('div', { n: e.n }, kare(e, { 'data-k': 'c-' + i, 'aria-pressed': false, onclick: () => { secili = e; sekme('envanter'); } }), ESYALAR[e.id].ad)))
            : h('p.soluk', {}, 'Düşmanlar yenilince sandık düşürebilir. Bosslar her zaman düşürür.')));
    },
    ayar() {
      const satir = (k, isim) => {
        const deger = h('span', {}, '%' + Math.round(Kayit.ayar[k] * 100));
        return h('label', {}, isim, h('input', { type: 'range', min: 0, max: 100, value: Math.round(Kayit.ayar[k] * 100), 'data-k': 'a-' + k,
          oninput: e => { Kayit.ayar[k] = e.target.value / 100; deger.textContent = '%' + e.target.value; Ses.duzey(); },
          onchange: () => { if (k === 'efekt') Ses.cal('ac'); kaydet(); } }), deger);
      };
      return h('div.ayar', {}, h('h2', {}, 'Ses'), satir('efekt', 'Ses efektleri'), satir('muzik', 'Müzik'));
    },
    harita() {
      const g = haritaG, liste = [...havuz(g), bossu(g)].filter(Boolean);
      return h('div.harita', {},
        h('div', {}, ASAMALAR.map((A, a) => h('div.asama', {}, h('h3', {}, `${a + 1}. ${A.ad}`),
          h('div.bolumler', {}, Array.from({ length: 10 }, (_, i) => {
            const n = a * 10 + i + 1;
            const b = h('button' + (i === 4 ? '.mini' : i === 9 ? '.boss' : ''), { type: 'button', disabled: n > Kayit.enUst, 'data-k': 'b' + n, 'aria-pressed': n === g,
              title: i === 4 ? 'Mini boss: ' + DUSMANLAR[A.mini].ad : i === 9 ? 'Boss: ' + DUSMANLAR[A.boss].ad : 'Bölüm ' + bolumAdi(n), onclick: () => { haritaG = n; ciz(); } }, i + 1);
            if (n === Kayit.g) b.classList.add('simdi');
            return b;
          })))),
          h('label', {}, h('input', { type: 'checkbox', checked: Kayit.tekrar, 'data-k': 'tekrar', onchange: e => { Kayit.tekrar = e.target.checked; kaydet(); } }), 'Bölümü bitirince ilerleme, aynı bölümü tekrarla')),
        h('div', {},
          h('div.sagust', {}, h('h2', {}, `Bölüm ${bolumAdi(g)}, ${dalgaSayisi(g)} dalga`),
            g === Kayit.g ? h('span.soluk', {}, 'Şu an buradasın') : h('button.dugme.ana', { type: 'button', 'data-k': 'git', onclick: () => { Savas.basla(g); kaydet(); ciz(); } }, 'Bu bölüme git')),
          h('div.tablo', {}, h('table', {}, h('thead', {}, h('tr', {}, ['Düşman', 'Can', 'Hasar', 'XP', 'Sandık', 'Ahşap / Gümüş / Kadim'].map(x => h('th', {}, x)))),
            h('tbody', {}, liste.map(id => {
              const v = dusmanDeger(id, g), tv = tuval(80, 68);
              Cizim.dusman(tv, id, 1);
              return h('tr', {}, h('td', {}, tv, DUSMANLAR[id].ad), h('td', {}, bin(v.can)), h('td', {}, bin(v.hasar)), h('td', {}, bin(v.xp)), h('td', {}, '%' + ondalik(v.sandik)), h('td', {}, v.dagilim.map(x => '%' + ondalik(x)).join(' / ')));
            }))))));
    }
  };

  function sandikAc(n, adet) {
    const yeni = [];
    while (adet-- > 0 && Kayit.sandik[n].length && Kayit.envanter.length < ENVANTER_SINIR) {
      const e = esyaUret(Kayit.sandik[n].shift(), n);
      Kayit.envanter.push(e); yeni.push(e);
    }
    cikanlar = [...yeni.reverse(), ...cikanlar].slice(0, 12);
    sandikT[n] = 1;
    Ses.cal('ac');
    kaydet(); ciz();
  }

  /* ---------- Döngü ---------- */
  const tv = $('tuval'), ctx = tv.getContext('2d');
  let gen = 0, yuk = 0, oran = 0, once = 0, dongu = 0, t = 0, imza = '', kayitT = 0;
  function boyut() {
    const s = $('sahne'), o = Math.min(belge.defaultView?.devicePixelRatio || 1, 2);
    if (gen === s.clientWidth && yuk === s.clientHeight && oran === o) return;
    gen = s.clientWidth; yuk = s.clientHeight; oran = o;
    const w = Math.round(gen * o), y = Math.round(yuk * o);
    if (tv.width !== w || tv.height !== y) { tv.width = w; tv.height = y; }
    ctx.setTransform(o, 0, 0, o, 0, 0);
  }

  function durum() {
    const s = Savas.st, k = Savas.k, xg = gerekenXp(Kayit.sv);
    $('sv').textContent = 'Sv ' + Kayit.sv;
    $('can-dolu').style.transform = `scaleX(${k.can / s.can})`;
    $('can-yazi').textContent = kisa(k.can) + ' / ' + kisa(s.can);
    $('xp-dolu').style.transform = `scaleX(${Math.min(1, Kayit.xp / xg)})`;
    $('xp-yazi').textContent = kisa(Kayit.xp) + ' / ' + kisa(xg) + ' XP';
    $('bolum').textContent = `Bölüm ${bolumAdi(Kayit.g)}, dalga ${Math.max(1, Savas.dalga)}/${dalgaSayisi(Kayit.g)}`;
    // Panel yalnızca gösterdiği bilgi değişince yeniden çizilir
    const adet = Kayit.sandik.reduce((a, l) => a + l.length, 0), yeni = [Kayit.sv, Kayit.g, Kayit.enUst, adet, bosPuan()].join();
    if (yeni !== imza) {
      imza = yeni;
      $('s-sandik').replaceChildren('Sandıklar', ...(adet ? [h('span.rozet', {}, adet)] : []));
      const bos = bosPuan();
      $('s-karakter').replaceChildren('Karakter', ...(bos ? [h('span.rozet', {}, bos)] : []));
      if (acikSekme !== 'ayar') ciz(); // ayar sürgüsü sürüklenirken bozulmasın
    }
  }
  // Oyun hangi penceredeyse onun kare saatini kullanır; arkadaki pencere duraklasa da oyun sürer
  function donguBaslat() { const no = ++dongu; once = performance.now(); (pip || window).requestAnimationFrame(() => kareDongusu(no)); }
  function kareDongusu(no) {
    if (no !== dongu) return;
    const z = performance.now();
    boyut();
    const dt = Math.min((z - once) / 1000, .1);
    once = z; t += dt;
    for (let k = dt; k > 0; k -= 1 / 60) Savas.adim(Math.min(k, 1 / 60));
    for (const o of Savas.olay) Ses.cal(o.tip, o);
    Ses.muzikAdim(asamaNo(Kayit.g), Savas.dusman.some(d => d.T.tur));
    if (gen && yuk) Cizim.sahne(ctx, gen, yuk, dt, t); else Savas.olay.length = 0;
    durum();
    if (acikSekme === 'karakter') Cizim.portre($('portre'), t);
    if (acikSekme === 'sandik') for (const c of belge.querySelectorAll('[data-sandik]')) {
      const n = +c.dataset.sandik;
      sandikT[n] = Math.max(0, sandikT[n] - dt * .9);
      Cizim.sandik(c, n, Math.min(1, sandikT[n] * 2.5));
    }
    if ((kayitT += dt) > 5) { kayitT = 0; kaydet(); }
    (pip || window).requestAnimationFrame(() => kareDongusu(no));
  }

  addEventListener('pagehide', kaydet);
  function girdiler(w) {
    w.addEventListener('keydown', e => { Ses.baslat(); if (e.key === 'Escape' && acikSekme) sekme(acikSekme); });
    w.addEventListener('pointerdown', Ses.baslat);
  }
  girdiler(window);

  /* ---------- Hep üstte duran pencere (Chrome ve Edge) ---------- */
  const oyun = $('oyun'), ustteNot = $('ustte-not');
  if ('documentPictureInPicture' in window) {
    const dugme = h('button', { type: 'button', id: 's-ust', title: 'Oyunu diğer pencerelerin üstünde tut', 'aria-pressed': false, onclick: ustteTut }, 'Üstte tut');
    $('sekmeler').append(dugme);
    $('geri-al').onclick = () => pip?.close();
    async function ustteTut() {
      if (pip) return pip.close();
      let p;
      try { p = await documentPictureInPicture.requestWindow({ width: Math.min(innerWidth, 920), height: acikSekme ? ACIK : KAPALI }); }
      catch { return bildir('Tarayıcı üstte duran pencereye izin vermedi.'); }
      const stil = p.document.createElement('link');
      stil.rel = 'stylesheet';
      stil.href = new URL('stil.css', location.href).href;
      p.document.head.append(stil);
      p.document.documentElement.lang = 'tr';
      p.document.title = document.title;
      pencere(KAPALI);
      p.document.body.append(oyun);
      belge = p.document; pip = p;
      ustteNot.hidden = false;
      dugme.setAttribute('aria-pressed', true);
      girdiler(p);
      p.addEventListener('pagehide', () => {
        document.body.prepend(oyun);
        belge = document; pip = null;
        ustteNot.hidden = true;
        dugme.setAttribute('aria-pressed', false);
        // Tarayıcı üstteki pencereyi kapatırken boyut isteğini yutabiliyor; kapanış bitince iste
        for (const ms of [120, 500]) setTimeout(() => { if (!pip) pencere(acikSekme ? ACIK : KAPALI); }, ms);
        donguBaslat();
      });
      donguBaslat();
    }
  }

  function bildir(...icerik) {
    $('bildirim').replaceChildren(...icerik, h('button.dugme.ana', { type: 'button', onclick: () => { $('bildirim').hidden = true; } }, 'Tamam'));
    $('bildirim').hidden = false;
  }
  function yoklukGoster(o) {
    if (!o) return;
    const dk = Math.round(o.sn / 60), sure = dk < 60 ? `${dk} dakika` : `${Math.floor(dk / 60)} saat${dk % 60 ? ` ${dk % 60} dakika` : ''}`;
    const sandik = o.sandik.map((a, n) => a ? `${a} ${NADIR[n].sandik}` : '').filter(Boolean).join(', ');
    bildir(h('h2', {}, 'Fener sen yokken de yandı'),
      h('p', {}, `${sure} uzaktaydın. Kazancın: ${bin(o.xp)} XP${sandik ? ', ' + sandik : ''}.`, o.seviye ? ` ${o.seviye} seviye atladın.` : ''));
  }
  const uzakta = Kayit.zaman ? (Date.now() - Kayit.zaman) / 1000 : 0;
  Savas.basla(Kayit.g);
  yoklukGoster(Savas.yoklukOdulu(uzakta));
  kaydet();
  pencere(KAPALI, true);
  donguBaslat();
})();
