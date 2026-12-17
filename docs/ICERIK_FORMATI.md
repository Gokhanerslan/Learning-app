# İçerik formatı

Bir ders, JSON olarak tanımlanır. Uygulamadaki örnek ders (`src/data/sampleCourses.ts`) ve
Profil ekranından eklenen dersler aynı yapıyı kullanır. Tam tip tanımı: `src/types.ts`.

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

Bir PDF'ten bu formatta içerik üretmek için kullanılan yapay zekâ talimatı
`src/data/generatorPrompt.ts` dosyasındadır (uygulamada Profil → "Talimatı kopyala").
