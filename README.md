# Öğrenme Asistanı

Ders içeriklerini ünite ünite, 17 farklı etkinlikle çalışmak için bir uygulama. Telefonda ve bilgisayarda çalışır.
Herhangi bir PDF'i (C++, PLC vb.) yapay zekâya hazırlatıp derse dönüştürebilirsiniz.

## Bilgisayarda açmak (kurulum yok)

`pc/OgrenmeAsistani.html` dosyasını indirip çift tıklayın; tarayıcıda açılır. İnternet gerekmez.
İlerlemeniz o bilgisayarın tarayıcısında saklanır.

## Özellikler

- **Ana Sayfa:** Hızlı Tekrar (yanlış yapılan sorular), haftalık Çalışma Özeti, dersler
- **Dersler → Üniteler:** "Tüm sınavlarda" (vize dahil) ve "Vize hariç" ünite grupları
- **Ünite etkinlikleri**
  - Genel: İçerik (konu anlatımı veya PDF)
  - Multimedya: Özet Video, Kavram Sözlüğü, Temel Noktalar, Podcast (metin sesli okunur)
  - Alıştırma: Hafıza Kartları, Sebep-Sonuç, Metaforlar, Günlük Hayat Örnekleri
  - Değerlendirme: Boşluk Doldurma, Doğru/Yanlış, Eşleştirme, Kısa Cevap
  - Yansıtıcı: Karşılaştırma, Artılar ve Eksiler, Tartışma Soruları, Eleştirel Düşünme
- **Sınavlar:** Vize ve Final/Bütünleme kapsamına göre rastgele 20 soruluk deneme
- **Profil:** İsim, koyu/açık tema, ders içe/dışa aktarma, ilerlemeyi sıfırlama

## PDF'ten ders oluşturmanın üç yolu

### 1. Claude Code ile (önerilen, kalıcı)

PDF'i Claude Code'a verin (sohbete yükleyin ya da `kaynaklar/` klasörüne koyun) ve şunu yazın:

```
/pdf-ders kaynaklar/plc.pdf vize ilk 5 ünite
```

Claude Code PDF'i okur, dersi `dersler/<ders>.json` olarak hazırlar, doğrular, `pc/OgrenmeAsistani.html`
dosyasını günceller ve commit eder. Bu klasördeki dersler uygulamaya kendiliğinden eklenir ve her cihazda görünür.
Adımlar: `.claude/skills/pdf-ders/SKILL.md`.

### 2. Herhangi bir yapay zekâ sohbetiyle (claude.ai, ChatGPT, Gemini…)

Uygulamada **Öğrenme → Sohbetle ders oluştur**:
1. Talimatı kopyalayın, PDF ile birlikte sohbete gönderin, gelen ünite planını yapıştırın.
2. Her ünite için talimatı kopyalayın, cevabı yapıştırın. Cevap yarıda kesilirse ("1. kısım / 2. kısım").

Uygulama farklı yapay zekâların cevaplarını otomatik düzeltir (kod blokları, açıklama metinleri, "Doğru/Yanlış"
yazımı vb.); kullanılamayan maddeleri atlayıp kaç tane olduğunu söyler. Bu şekilde eklenen dersler o cihazda
saklanır; Profil'den .json olarak indirip `dersler/` klasörüne koyarak kalıcı yapabilirsiniz.

### 3. Claude API ile otomatik

**Öğrenme → Claude API ile otomatik**: PDF'i yükleyin, her şey kendiliğinden hazırlansın. Kendi API anahtarınız
gerekir (console.anthropic.com; claude.ai aboneliğinden ayrı ücretlendirilir).

## Geliştirme

```bash
npm install
```

```bash
npm run dev
```

- `npm run build` → web sürümü (`dist/`), `npm run build:pc` → `pc/OgrenmeAsistani.html`
- `npm run dersleri-dogrula` → `dersler/` klasöründeki ders dosyalarını kontrol eder
- Telefondan aynı ağdaki bilgisayara bağlanmak için `npm run dev -- --host`

## Proje yapısı

```
dersler/               Kalıcı ders dosyaları (JSON) — uygulamaya otomatik eklenir
kaynaklar/             Ders PDF'leri (depoya eklenmez)
pc/                    Bilgisayar için tek dosyalık sürüm
src/types.ts           İçerik modeli
src/content/           Yapay zekâ talimatları ve gelen cevapları temizleme
src/ai/                Claude API ile otomatik üretim
src/activities/        Etkinlik bileşenleri ve soru motoru
src/pages/             Ekranlar
src/store/             localStorage tabanlı durum (dersler, ilerleme, ayarlar)
```
