'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const TUMU = 'Tüm oyunlar';
  let secili = TUMU;
  const kucuk = s => s.toLocaleLowerCase('tr');

  function ciz() {
    const q = kucuk($('ara').value.trim());
    const sonuc = KATALOG.filter(o =>
      (secili === TUMU || o.tur.includes(secili)) &&
      (!q || kucuk(o.ad + ' ' + o.tur.join(' ')).includes(q)));
    const sade = secili === TUMU && !q;
    $('liste').replaceChildren(...sonuc.map((o, i) => kart(o, sade && i === 0)));
    $('baslik').textContent = q ? 'Arama sonuçları' : secili;
    $('bos').hidden = sonuc.length > 0;
    $('bos').textContent = q && KATALOG.length
      ? 'Bu aramayla eşleşen oyun yok. Başka bir kelime dene.'
      : secili === TUMU ? 'Oyunlar hazırlanıyor. Yakında burada olacaklar.' : 'Bu kategoride henüz oyun yok.';
    for (const b of $('kategoriler').children) b.setAttribute('aria-pressed', b.textContent === secili);
  }

  for (const t of [TUMU, ...KATEGORILER]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t;
    b.onclick = () => { secili = t; ciz(); };
    $('kategoriler').append(b);
  }
  $('ara').oninput = ciz;

  function sonlar() {
    const liste = [].concat(depo.al('son', [])).map(oyunBul).filter(Boolean);
    $('son-bolum').hidden = !liste.length;
    $('son').replaceChildren(...liste.map(o => kart(o)));
  }
  // Geri tuşuyla önbellekten dönünce de güncellensin
  window.addEventListener('pageshow', sonlar);
  window.addEventListener('focus', sonlar); // ayrı pencereden dönünce
  ciz();
})();
