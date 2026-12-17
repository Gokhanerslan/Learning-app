# Öğrenme Asistanı

Ders içeriklerini ünite ünite, 17 farklı etkinlikle çalışmak için mobil uyumlu bir web uygulaması.
Açık öğretimdeki ders uygulamalarından esinlenildi; amaç, ileride **herhangi bir PDF'i (C++, PLC vb.)
yapay zekâya analiz ettirip** aynı etkinliklere dönüştürmek.

## Özellikler

- **Ana Sayfa:** Hızlı Tekrar (yanlış yapılan sorular), haftalık Çalışma Özeti, dersler
- **Dersler → Üniteler:** "Tüm sınavlarda" (vize dahil) ve "Vize hariç" ünite grupları
- **Ünite etkinlikleri**
  - Genel: İçerik (PDF veya konu anlatımı)
  - Multimedya: Özet Video, Kavram Sözlüğü, Temel Noktalar, Podcast (metin sesli okunur)
  - Alıştırma: Hafıza Kartları, Sebep-Sonuç, Metaforlar, Günlük Hayat Örnekleri
  - Değerlendirme: Boşluk Doldurma, Doğru/Yanlış, Eşleştirme, Kısa Cevap
  - Yansıtıcı: Karşılaştırma, Artılar ve Eksiler, Tartışma Soruları, Eleştirel Düşünme
- **Sınavlar:** Vize ve Final/Bütünleme kapsamına göre rastgele 20 soruluk deneme
- **PDF'ten ders:** PDF yükle, Claude ünite ünite tüm etkinlikleri hazırlasın
- **Profil:** İsim, koyu/açık tema, ders ekleme (JSON), dışa aktarma, ilerlemeyi sıfırlama
- İlerleme, notlar ve eklenen dersler tarayıcıda (localStorage) saklanır; sunucu gerekmez.

## Çalıştırma

```bash
npm install
```

```bash
npm run dev
```

Telefondan aynı ağdaki bilgisayara bağlanmak için `npm run dev -- --host` kullanın.
Derlemek için `npm run build`; çıktı `dist/` klasörüne yazılır ve herhangi bir statik sunucuda çalışır.

## PDF'ten ders oluşturma

**Öğrenme → PDF'ten ders oluştur** (veya Profil → Ders ekle):

1. Claude API anahtarınızı girin (console.anthropic.com → API Keys). Anahtar yalnızca cihazınızda
   saklanır ve yalnızca `api.anthropic.com`'a gönderilir.
2. PDF'i seçin (en fazla 23 MB). İsterseniz not ekleyin: "Vize ilk 7 üniteyi kapsıyor" gibi.
3. Claude (Opus 5.5) önce PDF'i inceleyip üniteleri ve sınav kapsamını belirler, sonra her üniteyi
   ayrı bir istekle hazırlar. Biten her ünite hemen derse eklenir; tahmini maliyet anlık gösterilir.

Teknik notlar:
- Çıktı, yapılandırılmış çıktı (JSON şeması, `src/ai/schemas.ts`) ile uygulamanın formatına zorlanır.
- PDF istek ön ekinde önbelleğe alınır; ünite istekleri PDF'i tekrar tam fiyattan okumaz.
- Hata veya iptalde "Kaldığı yerden devam et" yalnızca bitmemiş üniteleri yeniden ister
  (sayfa yenilenirse PDF bellekten silinir; o durumda yeniden yüklemek gerekir).

API anahtarı olmadan: Profil → "Elle ekleme" bölümündeki talimatı kopyalayıp PDF ile birlikte Claude
sohbetine verin, dönen JSON'u yapıştırın. Format: [docs/ICERIK_FORMATI.md](docs/ICERIK_FORMATI.md).

## Proje yapısı

```
src/
  types.ts               İçerik modeli (tüm etkinlik türleri)
  data/sampleCourses.ts  Örnek ders (C++, 3 ünite)
  data/generatorPrompt.ts PDF → ders talimatı (elle ekleme)
  ai/                    Claude API ile PDF'ten ders üretimi (istemler, şemalar, akış)
  activities/            Etkinlik bileşenleri ve soru motoru
  pages/                 Ekranlar
  store/                 localStorage tabanlı durum (dersler, ilerleme, ayarlar)
```
