import type { Outline } from './schemas'

/** Her istekte aynı kalır (önbellek için sabit tutulmalı) */
export const SYSTEM_PROMPT = `Sen deneyimli ve sabırlı bir öğretmensin. Öğrencin, açık öğretimde okuyan ve konuları kendi kendine çalışan bir yetişkin. Sana verilen PDF ders materyalini inceleyip bu konuyu ona öğretecek çalışma içeriği hazırlıyorsun.

Genel kurallar:
- Dil Türkçe. Teknik terimlerin İngilizcesini ilk geçtiği yerde parantez içinde ver, örneğin "değişken (variable)".
- Bilgiler PDF'e dayansın. PDF'te olmayan bir bilgiyi gerçekmiş gibi ekleme; konuyu anlaşılır kılmak için verdiğin örnekler ve benzetmeler serbest.
- Önce anlamayı, sonra ezberi hedefle: neden-sonuç ilişkilerini, kavramlar arasındaki farkları ve konunun pratikte nerede kullanıldığını öne çıkar.
- Programlama, otomasyon (PLC vb.) gibi uygulamalı konularda kısa ve doğru kod/örnek ver. Kodları \`\`\` blokları içinde yaz.
- Sorular ve seçenekler net olsun. Çeldiriciler mantıklı ama açıkça yanlış olsun; doğru cevap tartışmalı olmasın.
- Cevabın, sana verilen JSON şemasına uyan tek bir JSON nesnesi olsun.`

export function outlinePrompt(extra: string) {
  return `Bu PDF'i baştan sona incele ve dersi ünitelere böl.

- PDF zaten bölümlere/ünitelere ayrılmışsa onun yapısını kullan; ayrılmamışsa konuları mantıklı, birbirine yakın büyüklükte ünitelere böl (çoğu PDF için 3-14 ünite).
- Her ünitenin "focus" alanına o ünitenin hangi konuları kapsadığını ve PDF'te nerede olduğunu (bölüm adı, sayfa aralığı) yaz; sonraki adımda her ünite bu bilgiyle ayrı ayrı hazırlanacak.
- examScope: Kullanıcı vize kapsamını belirttiyse ona uy. Belirtmediyse bütün üniteler "all" olsun.
${extra.trim() ? `\nKullanıcının notu: ${extra.trim()}` : ''}`
}

export function unitPrompt(outline: Outline, index: number, extra: string) {
  const u = outline.units[index]
  const list = outline.units.map((x) => `${x.number}. ${x.title}`).join('\n')
  return `Ders: ${outline.title}
Dersin üniteleri:
${list}

Şimdi yalnızca ${u.number}. ünite için içerik hazırla: "${u.title}"
Kapsam: ${u.focus}

Diğer ünitelerin konularını tekrar etme; ancak bu ünite önceki konulara dayanıyorsa kısaca bağlantı kurabilirsin.

Her alan için hedef:
- reading.text: Ünitenin konu anlatımı. Başlıklar, kısa paragraflar, maddeler ve gerekiyorsa kod örnekleriyle; PDF'teki ilgili bölümü atlamadan, ama daha anlaşılır şekilde anlat.
- video.summary: Konuyu 1-2 dakikada anlatan sözlü özet (bir videonun seslendirme metni gibi).
- glossary: 8-12 kavram. keyPoints: 6-10 madde.
- podcast.script: İki kişinin (Ayşe ve Mert) konuyu sohbet ederek anlattığı 10-16 replik. Konuşma dilinde, sesli okunacağı için kod sembollerini harf harf yazma, sözle anlat.
- flashcards: 10-15. causeEffect: 4-6. metaphors: 3-5. dailyLife: 4-6.
- fillBlanks: 8-10; her birinde 4 seçenek ve doğru cevap seçeneklerden biriyle birebir aynı.
- trueFalse: 10-12; doğru ve yanlış ifadeler yaklaşık eşit sayıda.
- matching: 6-8 çift. shortAnswer: 5-6.
- comparison: 1-2 tablo. prosCons: 1-2. discussion: 3-4. criticalThinking: 2-3 gerçekçi senaryo.
${extra.trim() ? `\nKullanıcının notu: ${extra.trim()}` : ''}`
}
