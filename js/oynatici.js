'use strict';
// Oyun kabuğu. Her oyun dosyası window.OYUN = (sahne, api) => {} tanımlar.
// api üzerinden eklenen olaylar, döngüler ve zamanlayıcılar oyun bitince kendiliğinden temizlenir.
(() => {
  const $ = id => document.getElementById(id);
  const oyun = oyunBul(new URLSearchParams(location.search).get('oyun'));
  if (!oyun || oyun.sayfa) { location.replace(oyun ? oyun.sayfa : 'index.html'); return; }

  document.title = oyun.ad + ' oyna | Wispcade';
  $('ad').textContent = oyun.ad;
  $('nasil').textContent = oyun.nasil;
  $('skorlar').hidden = !oyun.puan;
  $('puan-ad').textContent = oyun.puan || '';
  $('diger').append(...KATALOG.filter(o => o !== oyun).map(o => kart(o)));
  sonaEkle(oyun.id);

  const rekorAnahtar = 'rekor:' + oyun.id;
  const rekorGoster = () => { $('rekor').textContent = depo.al(rekorAnahtar, '-'); };
  rekorGoster();

  let iptal = null;

  function perde(yazi, dugme) {
    $('perde-yazi').textContent = yazi;
    $('perde-dugme').textContent = dugme;
    $('perde').hidden = false;
  }

  function basla() {
    iptal?.abort();
    const denetim = iptal = new AbortController();
    const signal = denetim.signal;
    $('perde').hidden = true;
    $('sahne').replaceChildren();
    $('puan').textContent = 0;
    let puan = 0;

    const api = {
      puan(n) { puan = n; $('puan').textContent = n; },
      // rekorSay: false ise skor kaydedilmez (ör. kaybedilen mayın tarlası)
      bitir(yazi, rekorSay = true, bekle = 0) {
        if (signal.aborted) return;
        denetim.abort();
        const eski = depo.al(rekorAnahtar, null);
        const rekor = oyun.puan && rekorSay && (eski === null ? (oyun.azIyi || puan > 0) : oyun.azIyi ? puan < eski : puan > eski);
        if (rekor) { depo.yaz(rekorAnahtar, puan); rekorGoster(); }
        setTimeout(() => {
          if (iptal !== denetim) return; // bu arada yeniden başlatıldı
          perde(yazi + (rekor ? '\nYeni rekor!' : ''), 'Tekrar oyna');
          // Basılı kalan tuş yanlışlıkla yeniden başlatmasın
          setTimeout(() => { if (iptal === denetim) $('perde-dugme').focus({ preventScroll: true }); }, 400);
        }, bekle);
      },
      dinle(hedef, olay, fn, secenek) { hedef.addEventListener(olay, fn, { ...secenek, signal }); },
      // fn tuşu kullandıysa true döndürür, böylece sayfa kaymaz
      tus(fn) {
        api.dinle(window, 'keydown', e => {
          if (e.ctrlKey || e.metaKey || e.altKey) return;
          if (fn(e.code, e)) e.preventDefault();
        });
      },
      yon(hedef, fn) {
        const T = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
        api.tus(k => { if (!T[k]) return false; fn(...T[k]); return true; });
        let b = null;
        api.dinle(hedef, 'pointerdown', e => { b = [e.clientX, e.clientY]; hedef.setPointerCapture(e.pointerId); });
        api.dinle(hedef, 'pointermove', e => {
          if (!b) return;
          const dx = e.clientX - b[0], dy = e.clientY - b[1];
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          b = null;
          if (Math.abs(dx) > Math.abs(dy)) fn(Math.sign(dx), 0); else fn(0, Math.sign(dy));
        });
        api.dinle(hedef, 'pointerup', () => { b = null; });
      },
      dongu(fn) {
        let once = 0;
        const adim = t => {
          if (signal.aborted) return;
          // Sekme arkadayken geçen süre oyuna yansımaz
          fn(once ? Math.min((t - once) / 1000, 0.05) : 0);
          once = t;
          requestAnimationFrame(adim);
        };
        requestAnimationFrame(adim);
      },
      sonra(fn, ms) { const z = setTimeout(fn, ms); signal.addEventListener('abort', () => clearTimeout(z)); },
      herSaniye(fn) { const z = setInterval(fn, 1000); signal.addEventListener('abort', () => clearInterval(z)); },
      tuval(w, h) {
        const c = document.createElement('canvas');
        const oran = Math.min(window.devicePixelRatio || 1, 2);
        c.width = w * oran; c.height = h * oran;
        c.style.width = `min(100%, ${w * 1.25}px, ${(72 * w / h).toFixed(1)}vh)`;
        $('sahne').append(c);
        const ctx = c.getContext('2d');
        ctx.scale(oran, oran);
        return { c, ctx, x: e => { const r = c.getBoundingClientRect(); return (e.clientX - r.left) * w / r.width; } };
      }
    };
    window.OYUN($('sahne'), api);
  }

  $('perde-dugme').onclick = basla;
  $('yeniden').onclick = e => { if (window.OYUN) { e.currentTarget.blur(); basla(); } };
  if (document.fullscreenEnabled) {
    $('tam').onclick = e => {
      e.currentTarget.blur();
      if (document.fullscreenElement) document.exitFullscreen(); else $('oyun-kutu').requestFullscreen().catch(() => {});
    };
    document.addEventListener('fullscreenchange', () => {
      $('tam').textContent = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran';
    });
  } else $('tam').hidden = true;

  const s = document.createElement('script');
  s.src = 'js/oyunlar/' + oyun.id + '.js';
  s.onload = () => { if (oyun.aksiyon) { perde(oyun.ad, 'Başla'); $('perde-dugme').focus({ preventScroll: true }); } else basla(); };
  s.onerror = () => { $('sahne').textContent = 'Oyun yüklenemedi. Sayfayı yenileyip tekrar dene.'; };
  document.head.append(s);
})();
