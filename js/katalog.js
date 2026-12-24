'use strict';
const KATEGORILER = ['Aksiyon', 'Klasik', 'Beceri', 'Zekâ', '2 Kişilik', 'Çocuk'];

// Yeni oyun eklemek için buraya bir kayıt ekle. İlk kayıt ana sayfada büyük görünür.
// Site içinde açılan oyun: js/oyunlar/<id>.js dosyası ister.
// Ayrı pencerede açılan oyun: sayfa + pencere [genişlik, yükseklik] ister.
// {
//   id: 'ornek',            dosya adı ve adres
//   ad: 'Örnek Oyun',
//   tur: ['Klasik'],        KATEGORILER içinden
//   nasil: 'Nasıl oynandığı.',
//   svg: '<rect .../>',     kapak çizimi, 160x120 alan
//   puan: 'Puan',           skor etiketi; yazılmazsa skor gizlenir
//   azIyi: true,            düşük skor daha iyiyse
//   aksiyon: true           "Başla" düğmesiyle açılsın
// }
const KATALOG = [
  {
    id: 'fener', ad: 'Son Fener', tur: ['Aksiyon'],
    sayfa: 'oyunlar/fener/index.html', pencere: [920, 244],
    svg: '<rect width="160" height="120" fill="#f08a4b"/><rect width="160" height="44" fill="#d2583f"/><circle cx="112" cy="58" r="17" fill="#ffeab0"/><ellipse cx="30" cy="104" rx="70" ry="34" fill="#d4694c"/><ellipse cx="130" cy="106" rx="60" ry="28" fill="#c85f47"/><path d="M8 100l4-100h10l5 100zM140 100l3-100h9l6 100z" fill="#4a2030"/><ellipse cx="16" cy="8" rx="38" ry="15" fill="#8f2f3a"/><ellipse cx="148" cy="6" rx="34" ry="14" fill="#a83c3a"/><rect y="97" width="160" height="23" fill="#3a1b2a"/><circle cx="84" cy="43" r="20" fill="#ffd35c" opacity=".45"/><path d="M60 72q-3-42 24-36" fill="none" stroke="#5a3a28" stroke-width="3" stroke-linecap="round"/><rect x="79" y="37" width="10" height="12" rx="2" fill="#fff0b0"/><path d="M66 60l-20 30 16 4 12-30z" fill="#a8322f"/><path d="M64 60h16l4 37H60z" fill="#5f7f4a"/><circle cx="73" cy="53" r="8" fill="#e8b48c"/><path d="M62 58q-2-17 12-16 8 1 7 8l-9 1-3 9z" fill="#7a5236"/><path d="M80 71l6-3 24-15 3 3-25 18z" fill="#e6ecf0"/><path d="M118 97q-3-12 5-15-14-1-9-12 14-12 30 1 5 11-9 11 8 3 5 15z" fill="#e9d3b0"/><path d="M111 77q4-19 20-19t20 19q-20 6-40 0z" fill="#c0392f"/><circle cx="124" cy="68" r="3" fill="#ffe9c9"/><circle cx="137" cy="66" r="3.500" fill="#ffe9c9"/><circle cx="125" cy="84" r="1.800" fill="#2b1820"/><circle cx="133" cy="84" r="1.800" fill="#2b1820"/>'
  }
];
