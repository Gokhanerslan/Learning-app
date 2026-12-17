/**
 * Bir PDF'ten bu uygulamanın ders formatında içerik üretmek için yapay zekâya verilecek talimat.
 * Şimdilik kullanıcı bunu kopyalayıp PDF ile birlikte Claude'a veriyor; ileride uygulama
 * aynı talimatı PDF ile birlikte doğrudan API'ye gönderecek.
 */
export const GENERATOR_PROMPT = `Ekteki PDF'i bir öğretmen gibi incele ve bu dersi bana öğretecek çalışma içeriği hazırla.
Cevabın SADECE aşağıdaki yapıda geçerli bir JSON olsun (açıklama, markdown çiti yok).

Kurallar:
- Dil: Türkçe. Teknik terimlerin İngilizcesini parantez içinde ver (örn. "değişken (variable)").
- PDF'i mantıklı ünitelere böl (PDF zaten bölümlüyse onun bölümlerini kullan).
- Her ünitede bütün etkinlik türlerini doldur. Bilgiler yalnızca PDF'e dayansın; PDF'te olmayan bilgi uydurma.
- Sorular ezber değil anlamayı ölçsün; yanlış seçenekler (çeldiriciler) mantıklı olsun.
- Kod içeren konularda kısa kod örnekleri kullan ("reading.text" içinde \`\`\` ile).
- Vizeye girmeyecek üniteler varsa "examScope": "final", diğerleri "all".

Yapı:
{
  "id": "kisa-ders-kimligi",
  "title": "Ders adı",
  "description": "Dersin 1-2 cümlelik tanımı",
  "units": [
    {
      "number": 1,
      "title": "Ünite başlığı",
      "examScope": "all",
      "content": {
        "reading": { "text": "## Başlık\\nKonu anlatımı. Paragraflar, - maddeler, \`satır içi kod\`, **kalın** ve \`\`\` kod blokları kullanılabilir." },
        "video": { "summary": "Bir özet videonun anlatacağı şekilde konunun 1-2 dakikalık sözlü özeti" },
        "glossary": [{ "term": "Kavram", "definition": "Tanım" }],
        "keyPoints": ["Unutulmaması gereken temel nokta"],
        "podcast": { "script": [{ "speaker": "Ayşe", "text": "..." }, { "speaker": "Mert", "text": "..." }] },
        "flashcards": [{ "front": "Soru / kavram", "back": "Cevap / açıklama" }],
        "causeEffect": [{ "cause": "Sebep", "effect": "Sonuç", "explanation": "Neden böyle?" }],
        "metaphors": [{ "concept": "Kavram", "metaphor": "Benzetme", "explanation": "Benzetmenin açıklaması" }],
        "dailyLife": [{ "concept": "Kavram", "example": "Günlük hayattan örnek" }],
        "fillBlanks": [{ "text": "Cümlede boşluk ___ ile gösterilir.", "answer": "doğru cevap", "options": ["doğru cevap", "çeldirici 1", "çeldirici 2", "çeldirici 3"], "explanation": "Kısa açıklama" }],
        "trueFalse": [{ "statement": "İfade", "answer": true, "explanation": "Neden doğru/yanlış" }],
        "matching": [{ "left": "Kavram", "right": "Karşılığı" }],
        "shortAnswer": [{ "question": "Soru", "answer": "Örnek cevap" }],
        "comparison": [{ "title": "X ve Y", "subjects": ["X", "Y"], "rows": [{ "criterion": "Ölçüt", "values": ["X için", "Y için"] }] }],
        "prosCons": [{ "topic": "Konu", "pros": ["Artı"], "cons": ["Eksi"] }],
        "discussion": [{ "question": "Tartışma sorusu", "points": ["Değinilebilecek nokta"] }],
        "criticalThinking": [{ "scenario": "Gerçekçi bir durum", "question": "Ne yapardınız, neden?", "guidance": "İyi bir cevapta olması gerekenler" }]
      }
    }
  ]
}

Her ünite için hedef sayılar: glossary 8-12, keyPoints 6-10, podcast 10-16 replik, flashcards 10-15,
causeEffect 4-6, metaphors 3-5, dailyLife 4-6, fillBlanks 8-10, trueFalse 10-12, matching 6-8,
shortAnswer 5-6, comparison 1-2, prosCons 1-2, discussion 3-4, criticalThinking 2-3.`
