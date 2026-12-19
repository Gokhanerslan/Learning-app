# Öğrenme Asistanı

Açık öğretim tarzı ders çalışma uygulaması: dersler → üniteler → 17 etkinlik (konu anlatımı, kavram sözlüğü,
podcast, hafıza kartları, doğru/yanlış, eşleştirme, tartışma soruları...). React + TypeScript + Vite,
sunucu yok; ilerleme tarayıcıda (localStorage) saklanır. Arayüz ve içerik dili Türkçe.

## Dersler

- Kalıcı dersler `dersler/*.json` dosyalarıdır; derleme sırasında uygulamaya gömülür (`src/store/courses.ts`).
- Format: `docs/ICERIK_FORMATI.md`, tipler: `src/types.ts`. Okuma/temizleme: `src/content/sanitize.ts`.
- Bir PDF'ten ders hazırlama isteği gelince `.claude/skills/pdf-ders/SKILL.md` adımlarını izle (`/pdf-ders`).
- Ders PDF'leri `kaynaklar/` klasörüne konur ve commit edilmez.

## Komutlar

- `npm run dev` geliştirme sunucusu, `npm run build` web derlemesi (`dist/`)
- `npm run build:pc` → `pc/OgrenmeAsistani.html` (çift tıklayınca açılan tek dosya). Ders veya kod değişince yeniden üret ve commit et.
- Android: `android/` (Capacitor). APK'yı `.github/workflows/android.yml` derler ve Releases'e koyar (her push'ta).
  Yerel eşitleme: `npm run android:sync` (Capacitor CLI Node 24 ister). Yerel özellikler: `src/native.ts`.
- `npm run dersleri-dogrula` → `dersler/` dosyalarını kontrol eder
- `npm run lint`

## Yapı

- `src/pages/` ekranlar, `src/activities/` etkinlik bileşenleri ve soru motoru (`QuizRunner`)
- `src/content/chatPrompts.ts` herhangi bir yapay zekâ sohbeti için talimatlar (Sohbetle ders oluştur ekranı)
- `src/ai/` Claude API ile otomatik üretim (isteğe bağlı, kullanıcının kendi API anahtarıyla)
- `src/lang/` Dil Antrenmanı: aralıklı tekrar (Leitner) ve XP (`store.ts`), oturum üretimi (`session.ts`),
  alıştırma ekranları (`LessonPlayer.tsx`), seslendirme/konuşma tanıma (`speech.ts`)
