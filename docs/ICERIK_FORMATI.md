# İçerik formatı

Bir ders, JSON olarak tanımlanır. `dersler/` klasöründeki dosyalar (örnek: `dersler/cpp-temelleri.json`),
uygulamada eklenen dersler ve yapay zekâ cevapları aynı yapıyı kullanır. Tam tip tanımı: `src/types.ts`.
Kontrol için: `npm run dersleri-dogrula`.

```json
{
  "id": "plc-temelleri",
  "title": "PLC Temelleri",
  "description": "İsteğe bağlı kısa açıklama",
  "units": [
    {
      "number": 1,
      "title": "PLC'ye Giriş",
      "examScope": "all",
      "focus": "Kapsadığı konular, PDF'teki sayfa aralığı (isteğe bağlı)",
      "content": { "...": "aşağıdaki alanlar" }
    }
  ]
}
```

- `examScope`: `"all"` → vize dahil tüm sınavlar (yeşil), `"final"` → vize hariç (turuncu).
- `content` içindeki her alan isteğe bağlıdır; boş olan etkinlik ünite ekranında gösterilmez.

| Alan | Etkinlik | Yapı |
|---|---|---|
| `reading` | İçerik (PDF) | `{ "url"?: "PDF bağlantısı", "text"?: "## başlık, - madde, ``` kod" }` |
| `video` | Özet Video | `{ "url"?: "YouTube veya video bağlantısı", "summary"?: "özet metni" }` |
| `glossary` | Kavram Sözlüğü | `[{ "term", "definition" }]` |
| `keyPoints` | Temel Noktalar | `["..."]` |
| `podcast` | Podcast | `{ "audioUrl"?, "script"?: [{ "speaker", "text" }] }` |
| `flashcards` | Hafıza Kartları | `[{ "front", "back" }]` |
| `causeEffect` | Sebep-Sonuç | `[{ "cause", "effect", "explanation"? }]` |
| `metaphors` | Metaforlar | `[{ "concept", "metaphor", "explanation" }]` |
| `dailyLife` | Günlük Hayat Örnekleri | `[{ "concept", "example" }]` |
| `fillBlanks` | Boşluk Doldurma | `[{ "text": "... ___ ...", "answer", "options"?, "explanation"? }]` |
| `trueFalse` | Doğru / Yanlış | `[{ "statement", "answer": true/false, "explanation"? }]` |
| `matching` | Eşleştirme | `[{ "left", "right" }]` |
| `shortAnswer` | Kısa Cevap | `[{ "question", "answer" }]` |
| `comparison` | Karşılaştırma | `[{ "title", "subjects": [..], "rows": [{ "criterion", "values": [..] }] }]` |
| `prosCons` | Artılar ve Eksiler | `[{ "topic", "pros": [..], "cons": [..] }]` |
| `discussion` | Tartışma Soruları | `[{ "question", "points"?: [..] }]` |
| `criticalThinking` | Eleştirel Düşünme | `[{ "scenario", "question", "guidance"? }]` |

Metinlerde `` `kod` `` ve `**kalın**` kullanılabilir.

Yapay zekâ talimatları: `src/content/chatPrompts.ts` (sohbet), `src/ai/` (Claude API),
`.claude/skills/pdf-ders/SKILL.md` (Claude Code). Farklı yapay zekâlardan gelen küçük biçim farkları
(`"answer": "Doğru"`, `____`, sondaki virgüller, kod blokları) `src/content/sanitize.ts` tarafından düzeltilir.

## Dil dersleri (Dil Antrenmanı modu)

Yabancı dil derslerinde derse `language`, ünitelere `lang` alanı eklenir. Örnek: `dersler/ingilizce-a1.json`.

```json
{
  "id": "ingilizce-a1",
  "title": "Yabancı Dil I – İngilizce (A1)",
  "language": { "code": "en-US", "name": "İngilizce" },
  "units": [
    {
      "number": 1,
      "title": "Hello!",
      "examScope": "all",
      "lang": {
        "vocab": [
          { "en": "hello", "tr": "merhaba", "emoji": "👋", "alt": ["hi"], "example": "Hello, I am Mert.", "exampleTr": "Merhaba, ben Mert." }
        ],
        "sentences": [{ "en": "What is your name?", "tr": "Senin adın ne?" }],
        "grammar": "## Selamlaşma\n- **Hello** → Merhaba"
      },
      "content": { "keyPoints": ["..."], "trueFalse": [] }
    }
  ]
}
```

- `language.code`: seslendirme dili (`en-US`, `de-DE`, `fr-FR`...).
- `vocab`: 12–15 kelime/kalıp. `emoji` resimden bulma alıştırmasında kullanılır; aynı emoji iki kelimede olmamalı.
  `alt`: yazma alıştırmasında kabul edilen diğer yazımlar.
- `sentences`: 8–10 kısa cümle; cümle kurma, dinleyip kurma ve konuşma alıştırmalarında kullanılır.
- `grammar`: Türkçe dilbilgisi notu.
- İçerik (konu anlatımı), kavram sözlüğü, hafıza kartları, eşleştirme ve boşluk doldurma etkinlikleri `lang`'dan
  otomatik türetilir; `content` içinde aynı alan verilirse o kullanılır.
- Kelime ilerlemesi (aralıklı tekrar) kelimenin `en` değerine göre tutulur; bir derste aynı kelime iki kez olmamalı.
