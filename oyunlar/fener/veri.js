'use strict';
// Son Fener: bütün denge sayıları bu dosyada. g = genel bölüm numarası (1-30)

const ASAMALAR = [
  { ad: 'Kızılyaprak Koru', can: 1, hasar: 1, dusman: ['sporcuk', 'kurt', 'cin', 'guve'], mini: 'kutuk', boss: 'bekci' },
  { ad: 'Batık Mahzen', can: 1.4, hasar: 1.55, dusman: ['balcik', 'bocek', 'kemik', 'balik'], mini: 'canci', boss: 'kralice' },
  { ad: 'Kor Dağı', can: 2.1, hasar: 2.3, dusman: ['tazi', 'curuf', 'sovalye', 'kulkanat'], mini: 'golem', boss: 'ejder' }
];
const SON_BOLUM = 30;
const asamaNo = g => Math.floor((g - 1) / 10);
const bolumNo = g => (g - 1) % 10 + 1;
const bolumAdi = g => (asamaNo(g) + 1) + '-' + bolumNo(g);

// can/hasar/xp çarpandır. sandik: yüzde. menzil > 100 olanlar uzaktan saldırır.
const DUSMANLAR = {
  sporcuk:  { ad: 'Sporcuk', can: 1, hasar: 1, hiz: 42, menzil: 34, atak: 1.5, xp: 1, sandik: 11, cizim: 'mantar', renk: ['#e9d3b0', '#c0392f', '#ffe9c9'] },
  kurt:     { ad: 'Çalı Kurdu', can: .85, hasar: 1.1, hiz: 90, menzil: 38, atak: 1.2, xp: 1.1, sandik: 10, cizim: 'kurt', renk: ['#6b4a3a', '#46302a', '#ffd35c'] },
  cin:      { ad: 'Yaprak Cini', can: 1.1, hasar: 1.05, hiz: 58, menzil: 36, atak: 1.3, xp: 1.3, sandik: 16, cizim: 'insan', bas: 'cin', renk: ['#7fa04a', '#5c3b2a', '#ffb13d'], olcek: .82 },
  guve:     { ad: 'Gece Güvesi', can: .65, hasar: .85, hiz: 50, menzil: 240, atak: 1.9, xp: 1.4, sandik: 13, cizim: 'ucan', renk: ['#d9c3a5', '#8a5a6b', '#ffe066'] },
  balcik:   { ad: 'Yosun Balçığı', can: 1.4, hasar: .9, hiz: 34, menzil: 34, atak: 1.6, xp: 1.1, sandik: 11, cizim: 'balcik', renk: ['#7fd68a', '#3f9c6b', '#eafff0'] },
  bocek:    { ad: 'Mahzen Böceği', can: .9, hasar: 1.05, hiz: 78, menzil: 36, atak: 1.1, xp: 1.1, sandik: 11, cizim: 'bocek', renk: ['#4d6fa8', '#2b3f66', '#bff4ff'] },
  kemik:    { ad: 'Kemik Nöbetçi', can: 1.2, hasar: 1.2, hiz: 48, menzil: 42, atak: 1.5, xp: 1.4, sandik: 15, cizim: 'insan', bas: 'kafatasi', renk: ['#e6e0c8', '#6a7f78', '#7dffe0'] },
  balik:    { ad: 'Fener Balığı Ruhu', can: .75, hasar: .95, hiz: 44, menzil: 250, atak: 2, xp: 1.5, sandik: 14, cizim: 'balik', renk: ['#3aa6a0', '#1c5f6b', '#fff3a0'] },
  tazi:     { ad: 'Kor Tazısı', can: .95, hasar: 1.15, hiz: 98, menzil: 38, atak: 1.1, xp: 1.1, sandik: 11, cizim: 'kurt', renk: ['#4a3038', '#2b1b24', '#ff8a2b'] },
  curuf:    { ad: 'Cüruf Böceği', can: 1.5, hasar: .95, hiz: 40, menzil: 36, atak: 1.5, xp: 1.2, sandik: 13, cizim: 'bocek', renk: ['#7a4038', '#3a2028', '#ffb03a'] },
  sovalye:  { ad: 'Köz Şövalyesi', can: 1.35, hasar: 1.3, hiz: 46, menzil: 44, atak: 1.6, xp: 1.6, sandik: 17, cizim: 'insan', bas: 'kask', renk: ['#8b8590', '#5a2a2a', '#ff7a2b'], olcek: 1.06 },
  kulkanat: { ad: 'Kül Kanat', can: .8, hasar: 1, hiz: 56, menzil: 250, atak: 1.8, xp: 1.5, sandik: 15, cizim: 'ucan', renk: ['#b8a9a5', '#5d4650', '#ff6a3a'] },
  // tur: 1 mini boss, 2 asıl boss. ozel: periyodik güçlü saldırı. cagir: canı yarıya inince yardım çağırır
  kutuk:    { ad: 'Yaşlı Kütük', tur: 1, can: 7, hasar: 1.9, hiz: 26, menzil: 58, atak: 2, xp: 8, sandik: 100, cizim: 'agac', ozel: 'darbe', renk: ['#6e4a38', '#46302a', '#ffcf5c'] },
  bekci:    { ad: 'Boynuzlu Bekçi', tur: 2, can: 13, hasar: 2.3, hiz: 34, menzil: 66, atak: 1.8, xp: 20, sandik: 100, cizim: 'insan', bas: 'geyik', ozel: 'darbe', cagir: 'kurt', renk: ['#efe3cc', '#5a2a35', '#ffcf5c'], olcek: 1.75 },
  canci:    { ad: 'Paslı Çancı', tur: 1, can: 8, hasar: 1.8, hiz: 30, menzil: 56, atak: 1.9, xp: 8, sandik: 100, cizim: 'insan', bas: 'can', ozel: 'sersem', renk: ['#c08a4a', '#35595c', '#ffe9a0'], olcek: 1.45 },
  kralice:  { ad: 'Boğulmuş Kraliçe', tur: 2, can: 14, hasar: 2, hiz: 30, menzil: 210, atak: 1.7, xp: 20, sandik: 100, cizim: 'kralice', ozel: 'yagmur', cagir: 'balcik', renk: ['#bfeee2', '#1f6f73', '#ffe38a'] },
  golem:    { ad: 'Cüruf Golemi', tur: 1, can: 10, hasar: 2.1, hiz: 24, menzil: 62, atak: 2.1, xp: 8, sandik: 100, cizim: 'golem', ozel: 'darbe', renk: ['#4a3a42', '#2e2229', '#ff8a2b'] },
  ejder:    { ad: 'Kül Ejderi', tur: 2, can: 17, hasar: 2.3, hiz: 26, menzil: 110, atak: 1.8, xp: 24, sandik: 100, cizim: 'ejder', ozel: 'alev', cagir: 'kulkanat', renk: ['#7d3038', '#43202c', '#ffb03a'] }
};

const NADIR = [
  { ad: 'Sıradan', sandik: 'Ahşap Sandık', renk: '#cdb998', k: 1 },
  { ad: 'Nadir', sandik: 'Gümüş Sandık', renk: '#7cc4ff', k: 1.3 },
  { ad: 'Kadim', sandik: 'Kadim Sandık', renk: '#ffb938', k: 1.7 }
];
// Sandıktan çıkan eşyanın nadirlik yüzdeleri
const SANDIK_ICI = [[84, 15, 1], [25, 66, 9], [0, 50, 50]];

// Bir düşmanın belirli bölümdeki kesin değerleri; harita sekmesi de bunu gösterir
function dusmanDeger(id, g) {
  const d = DUSMANLAR[id], a = asamaNo(g), A = ASAMALAR[a], b = bolumNo(g);
  return {
    can: Math.round(21 * d.can * A.can * 1.172 ** (g - 1)),
    hasar: 4.4 * d.hasar * A.hasar * 1.147 ** (g - 1),
    xp: Math.round(6 * d.xp * 1.15 ** (g - 1)),
    sandik: d.tur ? 100 : d.sandik + b * .5,
    dagilim: d.tur === 2 ? [0, 72 - a * 6, 28 + a * 6] : d.tur === 1 ? [40 - a * 10, 52 + a * 5, 8 + a * 5]
      : [80 - a * 13 - b, 18 + a * 9 + b * .8, 2 + a * 4 + b * .2]
  };
}
const dalgaSayisi = g => bolumNo(g) === 10 ? 4 : 3;
const havuz = g => { const b = bolumNo(g); return ASAMALAR[asamaNo(g)].dusman.slice(0, b < 2 ? 1 : b < 4 ? 2 : b < 7 ? 3 : 4); };
const bossu = g => { const b = bolumNo(g), A = ASAMALAR[asamaNo(g)]; return b === 5 ? A.mini : b === 10 ? A.boss : null; };
const gerekenXp = sv => Math.round(45 * 1.21 ** (sv - 1));

/* ---------- Eşyalar ---------- */
const YUVALAR = { silah: 'Silah', migfer: 'Miğfer', zirh: 'Zırh', cizme: 'Çizme', tilsim: 'Tılsım' };

const SILAH_TIP = {
  kilic:  { ad: 'Kılıç', hasar: 1, hiz: 1.25, menzil: 74, ozelS: 4, grup: 1.4, acik: 'Öndeki iki düşmanı biçer. Her 4. vuruş bütün sırayı delen bir rüzgâr kesiği yollar.' },
  gurz:   { ad: 'Gürz', hasar: 1.75, hiz: .72, menzil: 80, ozelS: 3, grup: 1.6, acik: 'Yavaş ama yakındaki herkesi ezer. Her 3. vuruş yeri sarsıp sersemletir.' },
  hancer: { ad: 'Çift Hançer', hasar: .66, hiz: 2.5, menzil: 60, ozelS: 6, grup: 1.15, acik: 'Tek hedefe çok hızlı saldırır, kritiği yüksektir. Her 6. vuruşta üç bıçak fırlatır.' },
  yay:    { ad: 'Yay', hasar: .76, hiz: 1.3, menzil: 330, ozelS: 4, grup: 1.35, acik: 'Düşman yaklaşmadan vurur, ok bir düşmanı deler. Her 4. atış üçlü yaylımdır.' },
  asa:    { ad: 'Asa', hasar: .98, hiz: .95, menzil: 280, ozelS: 5, grup: 1.5, acik: 'Patlayan ışık küreleri atar. Her 5. büyü bütün düşmanlara yıldırım indirir.' }
};
const ZIRH_TIP = {
  agir:  { ad: 'Ağır zırh', acik: 'Alınan hasar %12 azalır, saldırı hızı %10 düşer.' },
  hafif: { ad: 'Hafif zırh', acik: 'Saldırı hızı %10 artar. Kaçınınca sıradaki vuruş kesin kritik olur.' },
  cuppe: { ad: 'Cüppe', acik: 'Silahın özel saldırısı bir vuruş erken gelir.' }
};
const STATLAR = {
  hasar: 'Hasar', can: 'Can', zirh: 'Zırh', yenileme: 'Can yenileme/sn',
  hasarY: 'Hasar %', canY: 'Can %', hiz: 'Saldırı hızı %', krit: 'Kritik şansı %', kritH: 'Kritik hasarı %', kacin: 'Kaçınma %'
};
const SABIT_STAT = ['hasar', 'can', 'zirh', 'yenileme']; // bölümle birlikte büyüyenler

// w: güç puanına katkı katsayısı
const OZELLIK = {
  yak:      { ad: 'Yakma', w: .5, yaz: v => `Vuruşlar 3 sn yakar, saniyede hasarın %${v} kadarı.` },
  kan:      { ad: 'Kanama', w: .7, yaz: v => `Her vuruş 4 sn kanatır: hasarın %${v} kadarı. 5 kez birikir.` },
  dondur:   { ad: 'Ayaz', w: .5, yaz: v => `Vuruşlar %${v} olasılıkla düşmanı 2 sn yavaşlatır.` },
  zincir:   { ad: 'Zincir şimşek', w: .6, yaz: v => `Vuruşlar %${v} olasılıkla iki düşmana daha sıçrar.` },
  sersem:   { ad: 'Sersemletme', w: .8, yaz: v => `Vuruşlar %${v} olasılıkla 1 sn sersemletir.` },
  infaz:    { ad: 'İnfaz', w: .3, yaz: v => `Canı %35'in altındaki düşmana %${v} fazla hasar.` },
  patlama:  { ad: 'Patlama', w: .25, yaz: v => `Ölen düşman patlar, çevresine hasarın %${v} kadarını verir.` },
  ilk:      { ad: 'İlk darbe', w: .15, yaz: v => `Her düşmana ilk vuruş %${v} fazla hasar verir.` },
  dev:      { ad: 'Dev avcısı', w: .3, yaz: v => `Mini boss ve bosslara %${v} fazla hasar.` },
  ofke:     { ad: 'Öfke', w: .35, yaz: v => `Can yarının altındayken %${v} fazla hasar.` },
  cift:     { ad: 'Çift vuruş', w: .8, yaz: v => `Vuruşlar %${v} olasılıkla iki kez isabet eder.` },
  cancal:   { ad: 'Can çalma', w: 2.5, yaz: v => `Verilen hasarın %${v} kadarı can olarak döner.` },
  tazele:   { ad: 'Tazelenme', w: 3, yaz: v => `Öldürülen her düşman canın %${v} kadarını yeniler.` },
  kalkan:   { ad: 'Fener kalkanı', w: .9, yaz: v => `Her dalga başında canın %${v} kadarı kalkan verir.` },
  diken:    { ad: 'Diken', w: .2, yaz: v => `Alınan darbenin %${v} kadarı saldırana döner.` },
  dirilis:  { ad: 'Diriliş', w: .4, yaz: v => `Bölümde bir kez ölünce %${v} canla ayağa kalkarsın.` },
  sans:     { ad: 'Talih', w: .1, yaz: v => `Sandık düşme olasılığı %${v} artar.` },
  bilge:    { ad: 'Bilgelik', w: .1, yaz: v => `Kazanılan XP %${v} artar.` },
  delme:    { ad: 'Delici', w: 8, yaz: v => `Oklar ${v} düşmanı daha deler.` }
};

// [ad, yuva, tip, aşama, statlar, özellik, değer, renk]
const E = (ad, yuva, tip, asama, stat, oz, deger, renk) => ({ ad, yuva, tip, asama, stat, oz, deger, renk });
const ESYALAR = {
  kilic1: E('Yol Bekçisi Kılıcı', 'silah', 'kilic', 1, { hasar: 9, krit: 4 }, 'ilk', 40, '#d5dbe0'),
  kilic2: E('Tuz Yemiş Pala', 'silah', 'kilic', 2, { hasar: 9.2, hiz: 5 }, 'kan', 12, '#8fd6c8'),
  kilic3: E('Kor Dili', 'silah', 'kilic', 3, { hasar: 9.6, kritH: 15 }, 'yak', 22, '#ff9a3d'),
  gurz1: E('Meşe Tokmak', 'silah', 'gurz', 1, { hasar: 9, can: 14 }, 'sersem', 14, '#a87546'),
  gurz2: E('Çan Kıran', 'silah', 'gurz', 2, { hasar: 9.4, zirh: 5 }, 'infaz', 35, '#c9a24f'),
  gurz3: E('Magma Çekici', 'silah', 'gurz', 3, { hasar: 9.8, can: 18 }, 'patlama', 45, '#ff6a3a'),
  hancer1: E('Diken Çifti', 'silah', 'hancer', 1, { hasar: 8.8, krit: 12 }, 'kan', 9, '#b7d08a'),
  hancer2: E('Balıkçı Bıçakları', 'silah', 'hancer', 2, { hasar: 9, krit: 12 }, 'cancal', 4, '#a8d8e8'),
  hancer3: E('Obsidyen Dişler', 'silah', 'hancer', 3, { hasar: 9.4, krit: 14 }, 'infaz', 40, '#8a6bb5'),
  yay1: E('Geyik Boynuzu Yay', 'silah', 'yay', 1, { hasar: 8.8, krit: 5 }, 'delme', 1, '#d8bd8f'),
  yay2: E('Sisli Yay', 'silah', 'yay', 2, { hasar: 9, kacin: 4 }, 'dondur', 22, '#9fe0e6'),
  yay3: E('Anka Yayı', 'silah', 'yay', 3, { hasar: 9.4, hiz: 6 }, 'cift', 14, '#ffb03a'),
  asa1: E('Ateşböceği Asası', 'silah', 'asa', 1, { hasar: 9, yenileme: .5 }, 'yak', 16, '#ffe066'),
  asa2: E('Boğuk İnci Asası', 'silah', 'asa', 2, { hasar: 9.2, can: 14 }, 'dondur', 26, '#c9f5ea'),
  asa3: E('Fırtına Çatalı', 'silah', 'asa', 3, { hasar: 9.6, krit: 6 }, 'zincir', 24, '#8fb8ff'),

  agir1: E('Kabuk Zırh', 'zirh', 'agir', 1, { zirh: 14, can: 26 }, 'diken', 30, '#8a5a3c'),
  agir2: E('Dalgıç Zırhı', 'zirh', 'agir', 2, { zirh: 15, can: 30 }, 'kalkan', 10, '#b98a4a'),
  agir3: E('Cüruf Levha', 'zirh', 'agir', 3, { zirh: 17, can: 32 }, 'diken', 55, '#6b5560'),
  hafif1: E('Gezgin Yeleği', 'zirh', 'hafif', 1, { zirh: 7, can: 24, kacin: 6 }, 'tazele', 2, '#5f7f4a'),
  hafif2: E('Yılanbalığı Derisi', 'zirh', 'hafif', 2, { zirh: 8, can: 25, kacin: 8 }, 'ofke', 25, '#2f7f86'),
  hafif3: E('Kül Pelerini', 'zirh', 'hafif', 3, { zirh: 9, can: 27, kacin: 9 }, 'cift', 10, '#8f8088'),
  cuppe1: E('Yosun Cüppe', 'zirh', 'cuppe', 1, { zirh: 5, can: 24, yenileme: 1 }, 'kalkan', 9, '#4f8a6a'),
  cuppe2: E('Mürekkep Cüppe', 'zirh', 'cuppe', 2, { zirh: 5, can: 26, hasarY: 8 }, 'dondur', 15, '#3d4f9a'),
  cuppe3: E('Köz Dokuması', 'zirh', 'cuppe', 3, { zirh: 6, can: 28, hasarY: 10 }, 'patlama', 35, '#b8432f'),

  kukuleta: E('Deri Kukuleta', 'migfer', 'kukuleta', 1, { can: 14, zirh: 4 }, 'bilge', 10, '#7a5236'),
  boynuz: E('Boynuzlu Miğfer', 'migfer', 'boynuz', 1, { can: 12, zirh: 6 }, 'ofke', 18, '#9aa3a8'),
  sedef: E('Sedef Taç', 'migfer', 'tac', 2, { can: 16, yenileme: .8 }, 'kalkan', 7, '#d9f5ee'),
  zindanci: E('Zindancı Maskesi', 'migfer', 'maske', 2, { can: 13, krit: 5 }, 'infaz', 25, '#5a6b70'),
  kozgoz: E('Közgöz Miğferi', 'migfer', 'maske', 3, { can: 15, zirh: 7 }, 'yak', 12, '#a5482f'),
  pullu: E('Ejder Pulu Başlık', 'migfer', 'boynuz', 3, { can: 18, zirh: 8 }, 'dev', 20, '#8f2f3a'),

  yol: E('Yol Çizmesi', 'cizme', 'cizme', 1, { can: 10, kacin: 4 }, 'tazele', 1.5, '#6b4630'),
  tavsan: E('Tavşan Derisi Çizme', 'cizme', 'cizme', 1, { hiz: 8, kacin: 5 }, 'cift', 6, '#d8c4a8'),
  kursun: E('Kurşun Çizme', 'cizme', 'cizme', 2, { zirh: 9, can: 14 }, 'diken', 25, '#6f7a80'),
  suyuruyen: E('Suda Yürüyen', 'cizme', 'cizme', 2, { hiz: 7, can: 10 }, 'dondur', 12, '#4fb0b8'),
  korbasan: E('Kor Basan', 'cizme', 'cizme', 3, { hiz: 7, zirh: 6 }, 'patlama', 25, '#d9582f'),
  kanatli: E('Kanatlı Sandalet', 'cizme', 'cizme', 3, { hiz: 10, kacin: 7 }, 'ilk', 35, '#f0d58a'),

  yonca: E('Yonca Tılsımı', 'tilsim', 'tilsim', 1, { krit: 4, can: 8 }, 'sans', 20, '#6fc06a'),
  kavanoz: E('Ateşböceği Kavanozu', 'tilsim', 'tilsim', 1, { yenileme: .8, hasarY: 5 }, 'bilge', 15, '#ffe066'),
  kurtdisi: E('Kurt Dişi', 'tilsim', 'tilsim', 1, { krit: 6, kritH: 12 }, 'kan', 6, '#f0ead8'),
  incigoz: E('İnci Göz', 'tilsim', 'tilsim', 2, { can: 14, hasarY: 6 }, 'cancal', 3, '#c9f5ea'),
  can: E('Boğuk Çan', 'tilsim', 'tilsim', 2, { zirh: 6, hasarY: 7 }, 'sersem', 7, '#c9a24f'),
  kumsaati: E('Kırık Kum Saati', 'tilsim', 'tilsim', 2, { hiz: 8, can: 10 }, 'dirilis', 30, '#e0b98a'),
  yurek: E('Ejder Yüreği', 'tilsim', 'tilsim', 3, { can: 18, hasarY: 9 }, 'dev', 25, '#e0453a'),
  kozkalp: E('Köz Kalbi', 'tilsim', 'tilsim', 3, { kritH: 20, krit: 6 }, 'yak', 14, '#ff8a2b')
};
// Nadir eşyalarda 1, kadimlerde 2 ek stat: [en az, en çok]
const EK_STAT = { hasarY: [4, 8], canY: [4, 8], hiz: [3, 6], krit: [2, 5], kritH: [8, 16], kacin: [2, 4] };
const ENVANTER_SINIR = 40;

/* ---------- Stat puanları: her seviye 1 puan ---------- */
const PUANLAR = {
  kuvvet:   { ad: 'Kuvvet', acik: 'Hasar +%2' },
  dayanim:  { ad: 'Dayanıklılık', acik: 'Can +%3, zırh +%1' },
  ceviklik: { ad: 'Çeviklik', acik: 'Saldırı hızı +%1, kritik +%0,5' }
};
const SEVIYE_ARTIS = .04;

/* ---------- Güçlendirme: eşya parçalanınca ışık tozu verir ---------- */
const EN_ARTI = 10, ARTI_ORAN = .05;
const artiBedel = p => 4 + 2 * p; // +p seviyesinden bir sonrakine
const tozDegeri = e => {
  let harcanan = 0;
  for (let i = 0; i < (e.p || 0); i++) harcanan += artiBedel(i);
  return [1, 3, 8][e.n] + Math.floor(harcanan / 2); // harcanan tozun yarısı geri döner
};

/* ---------- Oyun kapalıyken kazanç ---------- */
const YOKLUK = { enAz: 300, enCok: 8 * 3600, bolumSn: 80, oran: .015, sandik: 8 };

const rast = (a, b) => a + Math.random() * (b - a);
const sec = d => d[Math.floor(Math.random() * d.length)];
function agirlikli(agirlik) {
  let r = Math.random() * agirlik.reduce((a, b) => a + b, 0);
  for (let i = 0; i < agirlik.length; i++) if ((r -= agirlik[i]) < 0) return i;
  return agirlik.length - 1;
}
const yuvarla = v => v >= 100 ? Math.round(v) : Math.round(v * 10) / 10;

function esyaUret(g, sandik) {
  const n = agirlikli(SANDIK_ICI[sandik]), a = asamaNo(g) + 1;
  const yuva = sec(['silah', 'silah', 'migfer', 'zirh', 'cizme', 'tilsim']);
  const aday = Object.keys(ESYALAR).filter(id => ESYALAR[id].yuva === yuva && ESYALAR[id].asama <= a);
  const id = aday[agirlikli(aday.map(i => ESYALAR[i].asama === a ? 3 : 1))];
  const havuz = Object.keys(EK_STAT), ek = [];
  for (let i = 0; i < n; i++) {
    const s = havuz.splice(Math.floor(Math.random() * havuz.length), 1)[0];
    ek.push([s, yuvarla(rast(...EK_STAT[s]))]);
  }
  return { id, g, n, k: Math.round(rast(.92, 1.08) * 100) / 100, p: 0, ek };
}
function esyaStat(e) {
  const s = {}, T = ESYALAR[e.id], nk = NADIR[e.n].k;
  for (const k in T.stat) s[k] = T.stat[k] * nk * (1 + ARTI_ORAN * (e.p || 0)) * (SABIT_STAT.includes(k) ? 1.13 ** (e.g - 1) * e.k : 1);
  for (const [k, v] of e.ek) s[k] = (s[k] || 0) + v;
  for (const k in s) s[k] = yuvarla(s[k]);
  return s;
}
const esyaOz = e => { const T = ESYALAR[e.id], v = T.deger * [1, 1.25, 1.6][e.n]; return T.oz === 'delme' ? Math.round(v) : yuvarla(v); };

function karakterStat(sv, giyili, puan) {
  const t = { hasar: 0, can: 0, zirh: 0, yenileme: 0, hasarY: 0, canY: 0, hiz: 0, krit: 0, kritH: 0, kacin: 0 }, oz = {};
  for (const y in giyili) {
    const e = giyili[y];
    if (!e) continue;
    const s = esyaStat(e);
    for (const k in s) t[k] += s[k];
    const id = ESYALAR[e.id].oz;
    oz[id] = yuvarla((oz[id] || 0) + esyaOz(e));
  }
  const tip = ESYALAR[giyili.silah.id].tip, zt = giyili.zirh ? ESYALAR[giyili.zirh.id].tip : null, T = SILAH_TIP[tip];
  const sk = 1 + SEVIYE_ARTIS * (sv - 1);
  const st = {
    tip, zirhTip: zt, oz,
    hasar: t.hasar * T.hasar * sk * (1 + t.hasarY / 100) * (1 + .02 * puan.kuvvet),
    can: Math.round((90 + t.can) * sk * (1 + t.canY / 100) * (1 + .03 * puan.dayanim)),
    zirh: t.zirh * (1 + .01 * puan.dayanim), yenileme: .5 + t.yenileme,
    hiz: T.hiz * (1 + (t.hiz + puan.ceviklik) / 100) * (zt === 'agir' ? .9 : zt === 'hafif' ? 1.1 : 1),
    krit: Math.min(5 + t.krit + puan.ceviklik * .5, 75), kritH: 60 + t.kritH, kacin: Math.min(t.kacin, 50),
    menzil: T.menzil, ozelS: T.ozelS - (zt === 'cuppe' ? 1 : 0)
  };
  let ozPuan = 0;
  for (const k in oz) ozPuan += oz[k] * OZELLIK[k].w;
  const dps = st.hasar * st.hiz * (1 + st.krit * st.kritH / 1e4) * T.grup;
  const dayanma = (st.can + st.yenileme * 15) * (1 + st.zirh / 90) / (1 - st.kacin / 100) * (zt === 'agir' ? 1.13 : 1);
  st.guc = Math.round(Math.sqrt(dps * dayanma) * (1 + ozPuan / 100));
  return st;
}
