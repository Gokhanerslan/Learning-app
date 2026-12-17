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

Şu an (1. aşama): Profil → **PDF'ten ders oluştur** → "Talimatı kopyala". Talimatı PDF ile birlikte
Claude'a gönderin, dönen JSON'u aynı ekrana yapıştırın. Format: [docs/ICERIK_FORMATI.md](docs/ICERIK_FORMATI.md).

Sonraki aşama: PDF'i doğrudan uygulamaya yükleyip içeriğin otomatik üretilmesi (Claude API).

## Proje yapısı

```
src/
  types.ts               İçerik modeli (tüm etkinlik türleri)
  data/sampleCourses.ts  Örnek ders (C++, 3 ünite)
  data/generatorPrompt.ts PDF → ders talimatı
  activities/            Etkinlik bileşenleri ve soru motoru
  pages/                 Ekranlar
  store/                 localStorage tabanlı durum (dersler, ilerleme, ayarlar)
```
