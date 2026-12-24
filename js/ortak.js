'use strict';
// localStorage kapalıysa veya bozuksa site yine çalışsın
const depo = {
  al(anahtar, yoksa) {
    try { return JSON.parse(localStorage.getItem('od:' + anahtar)) ?? yoksa; } catch { return yoksa; }
  },
  yaz(anahtar, deger) {
    try { localStorage.setItem('od:' + anahtar, JSON.stringify(deger)); } catch {}
  }
};
const oyunBul = id => KATALOG.find(o => o.id === id);
const sonaEkle = id => depo.yaz('son', [id, ...[].concat(depo.al('son', [])).filter(x => x !== id)].slice(0, 5));

// Görev çubuğu tarzı oyunlar ekranın altında, oyunun boyutunda ayrı pencerede açılır
const acikPencere = {};
function pencereAc(oyun) {
  const acik = acikPencere[oyun.id];
  if (acik && !acik.closed) { acik.focus(); return true; }
  const [en, boy] = oyun.pencere, e = window.screen;
  const g = Math.min(en, e.availWidth), sol = (e.availLeft || 0) + Math.round((e.availWidth - g) / 2), ust = (e.availTop || 0) + e.availHeight - boy - 70;
  const p = window.open(oyun.sayfa, 'od-' + oyun.id, `popup,width=${g},height=${boy},left=${sol},top=${ust}`);
  if (p) { acikPencere[oyun.id] = p; p.focus(); }
  return !!p;
}

function kart(oyun, buyuk) {
  const a = document.createElement('a');
  a.className = buyuk ? 'kart buyuk' : 'kart';
  a.href = oyun.sayfa || 'oyun.html?oyun=' + oyun.id;
  if (oyun.pencere) a.addEventListener('click', olay => {
    sonaEkle(oyun.id);
    if (olay.ctrlKey || olay.metaKey || olay.shiftKey) return;
    if (pencereAc(oyun)) olay.preventDefault(); // açılır pencere engelliyse bağlantı aynı sekmede açılır
  });
  // svg yalnızca katalogdaki sabit metinden gelir
  a.innerHTML = '<svg viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + oyun.svg + '</svg>';
  const b = document.createElement('b');
  b.textContent = oyun.ad;
  a.append(b);
  return a;
}
