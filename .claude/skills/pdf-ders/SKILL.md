---
name: pdf-ders
description: Bir PDF ders materyalini (C++, PLC vb.) bu uygulamanın ders formatına dönüştürür ve dersler/ klasörüne kaydeder. Kullanıcı bir PDF verip ondan ders, ünite, soru veya çalışma içeriği hazırlanmasını istediğinde kullan. Argüman: PDF yolu ve isteğe bağlı not (örn. "kaynaklar/plc.pdf vize ilk 5 ünite").
---

# PDF'ten ders oluşturma

Amaç: Kullanıcının verdiği PDF'i bir öğretmen gibi inceleyip `dersler/<id>.json` dosyasını üretmek.
Uygulama bu klasördeki her .json dosyasını derleme sırasında kendiliğinden ders olarak ekler.

## Adımlar

1. **PDF'i bul.** Kullanıcı bir yol verdiyse onu, sohbete dosya yüklediyse yüklenen dosyayı kullan; ikisi de
   yoksa `kaynaklar/` klasörüne bak. PDF'i depoya kopyalama ve commit etme (telif; `.gitignore` zaten engelliyor).
2. **PDF'in tamamını oku.** Read aracıyla `pages` parametresini kullanarak en fazla 20'şer sayfalık parçalar hâlinde
   baştan sona oku. Okumadığın bir bölüm hakkında içerik yazma. Taranmış (metni seçilemeyen) sayfalar varsa
   görüntü olarak oku; okunamıyorsa kullanıcıya hangi sayfalar olduğunu söyle.
3. **Ünite planı çıkar.** PDF bölümlüyse onun yapısını kullan; değilse konuları birbirine yakın büyüklükte
   ünitelere böl. Kullanıcı vize kapsamını söylediyse o üniteler `"examScope": "all"`, diğerleri `"final"`;
   söylemediyse hepsi `"all"`. Her ünitenin `focus` alanına kapsadığı konuları ve sayfa aralığını yaz.
4. **İçeriği yaz.** Format: `docs/ICERIK_FORMATI.md` ve `src/types.ts` (`Course`, `Unit`, `UnitContent`).
   Ders kimliği (`id`) küçük harf, Türkçe karaktersiz ve tireli olsun; dosya adı `<id>.json`.
   Büyük derslerde dosyayı önce plan + boş `content` ile oluştur, sonra üniteleri tek tek doldur (her ünite
   için PDF'in ilgili sayfalarını yeniden oku). Bu sayede uzun işlerde içerik yarıda kalmaz.
5. **Doğrula.** `npm run dersleri-dogrula` çalıştır. "eksik etkinlik" veya "atlanacak madde" uyarısı varsa düzelt
   ve tekrar çalıştır; uyarı kalmayana kadar devam et.
6. **PC sürümünü güncelle.** `npm run build:pc` → `pc/OgrenmeAsistani.html` yeni dersi içerir.
7. **Kaydet.** `dersler/<id>.json` ve `pc/OgrenmeAsistani.html` dosyalarını commit edip gönder (kullanıcı aksini
   söylemedikçe). Kullanıcıya ünite listesini, vize kapsamını ve varsa okunamayan sayfaları bildir.

## İçerik kuralları

- Dil Türkçe; teknik terimlerin İngilizcesi ilk geçtiği yerde parantez içinde: "değişken (variable)".
- Bilgiler PDF'e dayansın; PDF'te olmayan bilgiyi gerçekmiş gibi ekleme. Anlatımı kolaylaştıran örnek ve
  benzetmeler serbest. PDF'te bir hata görürsen içeriğe doğrusunu yaz ve kullanıcıya ayrıca belirt.
- Ezber yerine anlamayı hedefle: neden-sonuç, kavram farkları, pratikte nerede kullanıldığı.
- Programlama/PLC gibi konularda kısa ve doğru kod örnekleri (`reading.text` içinde ``` blokları).
- Sorularda doğru cevap tartışmasız, çeldiriciler mantıklı olsun. `fillBlanks` cümlesinde tam bir `___`,
  4 seçenek ve `answer` seçeneklerden biriyle birebir aynı. `trueFalse` cevapları gerçek `true`/`false`;
  doğru ve yanlış ifadeler yaklaşık eşit sayıda.
- `podcast.script` sesli okunur: kod sembollerini harf harf yazma, sözle anlat.

## Her ünite için hedef sayılar

| Alan | Hedef |
|---|---|
| reading.text | Ünitenin konu anlatımı; PDF'teki bölümü atlamadan, daha anlaşılır |
| video.summary | 1-2 dakikalık sözlü özet |
| glossary | 8-12 |
| keyPoints | 6-10 |
| podcast.script | Ayşe ve Mert arasında 10-16 replik |
| flashcards | 10-15 |
| causeEffect | 4-6 |
| metaphors | 3-5 |
| dailyLife | 4-6 |
| fillBlanks | 8-10 |
| trueFalse | 10-12 |
| matching | 6-8 |
| shortAnswer | 5-6 |
| comparison | 1-2 |
| prosCons | 1-2 |
| discussion | 3-4 |
| criticalThinking | 2-3 |

Örnek tam ders: `dersler/cpp-temelleri.json` (14 üniteli örnek: `dersler/csharp-programlama.json`).

## Yabancı dil PDF'leri (İngilizce vb.)

Ders bir yabancı dil dersiyse derse `"language": { "code": "en-US", "name": "İngilizce" }` ekle ve her ünitede
`lang` alanını doldur (format: `docs/ICERIK_FORMATI.md` → "Dil dersleri", örnek: `dersler/ingilizce-a1.json`):

- `vocab`: ünitenin 12–15 temel kelimesi/kalıbı; somut kelimelere anlamı net gösteren, derste tekrar etmeyen bir emoji;
  her kelimeye kısa örnek cümle ve Türkçesi. Aynı kelime (`en`) derste iki kez geçmesin.
- `sentences`: ünitenin dilbilgisini kullanan 8–10 kısa cümle (3–8 kelime).
- `grammar`: Türkçe dilbilgisi notu; Türklerin sık yaptığı hataları belirt.
- `content` içine en az `keyPoints` ve dilbilgisini ölçen 6 `trueFalse` ekle. Sözlük, kartlar, eşleştirme, boşluk
  doldurma ve konu anlatımı `lang`'dan otomatik türetilir.

## PDF yoksa: ders programından üretim

`dersler/` klasöründeki resmî program dersleri (alanında `code` ve `term` olanlar) 14 ünite başlığıyla hazırdır;
boş ünitelerin `content` alanı `{}`'dir. Kullanıcı PDF vermeden bir ünite/ders isterse:

- Ünite başlığını (`title`) ve `focus` alanını kapsam kabul et; Türkiye'deki ön lisans (açık öğretim) ders kitapları
  düzeyinde, yerleşik bilgilere dayanarak yaz. Emin olmadığın tarih, sayı ve isimleri yazma.
- Ünite numarasını, başlığını ve `examScope` değerini değiştirme; yalnızca `content` (dil derslerinde `lang`) doldur.
- PDF'ten hazırlanmış bir ünitenin üzerine yazma. Kullanıcıya içeriğin PDF'ten değil genel kaynaklardan hazırlandığını
  ve kitabıyla karşılaştırması gerektiğini söyle.
