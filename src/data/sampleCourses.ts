import type { Course } from '../types'

/** Uygulamayla gelen örnek ders. Kendi derslerinizi Profil > "PDF'ten ders oluştur" ile ekleyebilirsiniz. */
export const sampleCourses: Course[] = [
  {
    id: 'cpp-temelleri',
    title: 'C++ Programlamaya Giriş',
    description:
      'Örnek ders: C++ dilinin temelleri. Ünite 1–2 vize dahil tüm sınavlarda, Ünite 3 yalnızca final ve bütünlemede sorulur.',
    source: 'builtin',
    units: [
      {
        id: 'u1',
        number: 1,
        title: "C++'a Giriş ve İlk Program",
        examScope: 'all',
        content: {
          reading: {
            text: `## C++ nedir?
C++, 1979'da Bjarne Stroustrup tarafından C dilinin üzerine geliştirilen, **derlenen** (compiled) ve genel amaçlı bir programlama dilidir. Hem düşük seviyeli donanım kontrolüne hem de nesne yönelimli programlama gibi yüksek seviyeli yapılara izin verir. Oyun motorları, gömülü sistemler, işletim sistemleri ve PLC/endüstriyel yazılımlar gibi performansın önemli olduğu alanlarda yaygındır.

## Kaynak koddan çalışan programa
Yazdığımız \`.cpp\` dosyası **kaynak koddur**. Bilgisayar bunu doğrudan çalıştıramaz. Süreç üç adımdan oluşur:
1. **Ön işlemci** (preprocessor): \`#include\` gibi \`#\` ile başlayan yönergeleri işler.
2. **Derleyici** (compiler): kodu makine diline çevirir ve nesne dosyası üretir.
3. **Bağlayıcı** (linker): nesne dosyalarını ve kütüphaneleri birleştirip çalıştırılabilir dosyayı oluşturur.

## İlk program
\`\`\`cpp
#include <iostream>

int main() {
    std::cout << "Merhaba Dunya!" << std::endl;
    return 0;
}
\`\`\`
- \`#include <iostream>\`: ekrana yazı yazmak için gereken giriş/çıkış kütüphanesini ekler.
- \`int main()\`: programın **başlangıç noktasıdır**. Her C++ programında tam bir tane \`main\` fonksiyonu bulunur.
- \`std::cout\`: standart çıktı akışıdır; \`<<\` operatörü veriyi bu akışa gönderir.
- \`return 0;\`: işletim sistemine programın başarıyla bittiğini bildirir.
- Her ifade **noktalı virgül** (\`;\`) ile biter; süslü parantezler \`{ }\` bir kod bloğunu sınırlar.

## Yorum satırları
Derleyicinin görmezden geldiği açıklamalardır: tek satır için \`// açıklama\`, çok satır için \`/* ... */\` kullanılır.

## Kullanıcıdan veri almak
\`\`\`cpp
int yas;
std::cin >> yas;
std::cout << "Yasiniz: " << yas << "\\n";
\`\`\`
\`std::cin\` klavyeden okur, \`>>\` operatörü okunan değeri değişkene aktarır.`,
          },
          video: {
            summary: `Bu ünitede C++'ın ne olduğunu ve bir programın nasıl çalıştığını gördük. C++ derlenen bir dildir: yazdığımız kaynak kod önce ön işlemciden, sonra derleyiciden geçer, en sonunda bağlayıcı her şeyi birleştirip çalıştırılabilir bir dosya üretir.

Her program \`main\` fonksiyonundan başlar. Ekrana yazmak için \`iostream\` kütüphanesini ekleyip \`std::cout\` ile \`<<\` operatörünü, klavyeden okumak için \`std::cin\` ile \`>>\` operatörünü kullanırız. İfadeler noktalı virgülle biter, bloklar süslü parantezle sınırlanır ve yorum satırları derleyici tarafından yok sayılır.`,
          },
          glossary: [
            { term: 'Kaynak kod (source code)', definition: 'Programcının okunabilir dilde yazdığı, `.cpp` uzantılı dosyalardaki kod.' },
            { term: 'Derleyici (compiler)', definition: 'Kaynak kodu makine diline çeviren program. Örn. g++, clang, MSVC.' },
            { term: 'Bağlayıcı (linker)', definition: 'Derlenmiş nesne dosyalarını ve kütüphaneleri birleştirerek çalıştırılabilir dosyayı oluşturan araç.' },
            { term: 'Ön işlemci (preprocessor)', definition: 'Derlemeden önce `#` ile başlayan yönergeleri (ör. `#include`) işleyen aşama.' },
            { term: 'main fonksiyonu', definition: 'Programın çalışmaya başladığı fonksiyon. Her programda bir tane bulunur.' },
            { term: 'std::cout', definition: 'Standart çıktı akışı; ekrana yazdırmak için `<<` ile birlikte kullanılır.' },
            { term: 'std::cin', definition: 'Standart giriş akışı; klavyeden veri okumak için `>>` ile birlikte kullanılır.' },
            { term: 'Ad alanı (namespace)', definition: 'İsim çakışmalarını önleyen gruplama. Standart kütüphane `std` ad alanındadır.' },
            { term: 'Yorum satırı (comment)', definition: 'Derleyicinin görmezden geldiği açıklama: `//` veya `/* */`.' },
            { term: 'Sözdizimi hatası (syntax error)', definition: 'Dilin yazım kurallarına uyulmadığında derleyicinin verdiği hata; ör. eksik noktalı virgül.' },
          ],
          keyPoints: [
            'C++ derlenen bir dildir; kaynak kod çalıştırılmadan önce makine diline çevrilir.',
            'Derleme süreci: ön işlemci → derleyici → bağlayıcı.',
            'Her C++ programı `main` fonksiyonundan çalışmaya başlar.',
            '`#include <iostream>` giriş/çıkış işlemleri için gereklidir.',
            'Ekrana yazdırmak için `std::cout <<`, klavyeden okumak için `std::cin >>` kullanılır.',
            'Her ifade `;` ile biter; `{ }` kod bloklarını belirler.',
            "`return 0;` programın başarıyla sonlandığını işletim sistemine bildirir.",
            'C++ büyük/küçük harfe duyarlıdır: `Main` ile `main` farklıdır.',
          ],
          podcast: {
            script: [
              { speaker: 'Ayşe', text: "Merhaba! Bugün C++'a ilk adımımızı atıyoruz. Mert, C++ neden hâlâ bu kadar popüler?" },
              { speaker: 'Mert', text: 'Çünkü çok hızlı. Kod doğrudan makine diline derleniyor, araya bir yorumlayıcı girmiyor. Oyunlardan PLC yazılımlarına kadar performansın kritik olduğu her yerde karşımıza çıkıyor.' },
              { speaker: 'Ayşe', text: 'Derleniyor dedin. Yazdığım kod nasıl çalışan bir programa dönüşüyor?' },
              { speaker: 'Mert', text: 'Üç adımda. Önce ön işlemci include satırlarını işliyor. Sonra derleyici kodu makine diline çeviriyor. En son bağlayıcı parçaları birleştirip çalıştırılabilir dosyayı üretiyor.' },
              { speaker: 'Ayşe', text: 'Peki program nereden başlıyor?' },
              { speaker: 'Mert', text: 'main fonksiyonundan. Bilgisayar programı çalıştırınca doğrudan main fonksiyonunun içine giriyor. Bu yüzden her programda tam bir tane main olmalı.' },
              { speaker: 'Ayşe', text: 'Ekrana Merhaba Dünya yazdırmak için ne yapıyoruz?' },
              { speaker: 'Mert', text: 'iostream kütüphanesini ekliyoruz, sonra std cout ve iki tane küçüktür işaretiyle metni ekrana gönderiyoruz. Bunu bir boru hattı gibi düşünebilirsin; veri oklar yönünde akıyor.' },
              { speaker: 'Ayşe', text: 'Klavyeden okumak da cin ile oluyor, değil mi?' },
              { speaker: 'Mert', text: 'Evet, std cin ve iki tane büyüktür işareti. Bu sefer veri klavyeden değişkene doğru akıyor.' },
              { speaker: 'Ayşe', text: 'Yeni başlayanların en sık yaptığı hata ne?' },
              { speaker: 'Mert', text: 'Noktalı virgülü unutmak! Derleyici hemen sözdizimi hatası verir. Bir de C++ büyük küçük harfe duyarlı; Main yazarsan main ile aynı şey olmaz.' },
              { speaker: 'Ayşe', text: 'Güzel bir özet oldu. Bir sonraki bölümde değişkenlerle görüşmek üzere!' },
            ],
          },
          flashcards: [
            { front: 'C++ programı hangi fonksiyondan başlar?', back: '`main` fonksiyonundan.' },
            { front: 'Derleme sürecinin üç aşaması nedir?', back: 'Ön işlemci → derleyici → bağlayıcı.' },
            { front: '`#include <iostream>` ne işe yarar?', back: 'Giriş/çıkış (cin, cout) kütüphanesini programa ekler.' },
            { front: 'Ekrana yazdırma ifadesi?', back: '`std::cout << "metin";`' },
            { front: 'Klavyeden okuma ifadesi?', back: '`std::cin >> degisken;`' },
            { front: '`return 0;` ne anlama gelir?', back: 'Programın başarıyla bittiğini işletim sistemine bildirir.' },
            { front: 'Tek satırlık yorum nasıl yazılır?', back: '`// açıklama`' },
            { front: 'Bağlayıcının (linker) görevi?', back: 'Nesne dosyalarını ve kütüphaneleri birleştirip çalıştırılabilir dosya üretmek.' },
            { front: '`std::` ön eki neyi belirtir?', back: 'Standart kütüphanenin ad alanını (namespace).' },
            { front: 'C++ ifadeleri hangi karakterle biter?', back: 'Noktalı virgül `;`' },
          ],
          causeEffect: [
            { cause: 'Bir ifadenin sonuna noktalı virgül konmadı.', effect: 'Derleyici sözdizimi hatası verir ve program derlenmez.', explanation: 'Noktalı virgül, derleyiciye bir ifadenin nerede bittiğini söyler.' },
            { cause: '`#include <iostream>` satırı unutuldu.', effect: '`std::cout` tanınmaz, "tanımlanmamış" hatası alınır.', explanation: '`cout` bu kütüphanede tanımlıdır; eklenmezse derleyici onu bilemez.' },
            { cause: 'Programda `main` fonksiyonu yok.', effect: 'Bağlayıcı hata verir, çalıştırılabilir dosya oluşmaz.', explanation: 'İşletim sistemi programın nereden başlayacağını bulamaz.' },
            { cause: 'C++ kodu doğrudan makine diline derlenir.', effect: 'Program çok hızlı çalışır ama her platform için ayrı derlenmesi gerekir.' },
            { cause: '`main` yerine `Main` yazıldı.', effect: 'Program başlangıç noktası bulunamadığı için bağlanamaz.', explanation: 'C++ büyük/küçük harfe duyarlıdır.' },
          ],
          metaphors: [
            { concept: 'Derleyici', metaphor: 'Bir kitabı başka dile çeviren tercüman', explanation: 'Okunabilir C++ metnini bilgisayarın anladığı makine diline bütünüyle önceden çevirir.' },
            { concept: 'main fonksiyonu', metaphor: 'Binanın giriş kapısı', explanation: 'Program ne kadar büyük olursa olsun herkes içeri bu kapıdan girer.' },
            { concept: 'std::cout ve <<', metaphor: 'Ekrana akan bir boru hattı', explanation: '`<<` okları verinin boruda hangi yöne aktığını gösterir: koddan ekrana.' },
            { concept: 'Bağlayıcı (linker)', metaphor: 'Yapboz parçalarını birleştiren kişi', explanation: 'Ayrı ayrı derlenmiş parçaları ve kütüphaneleri tek bir resim, yani çalışan program hâline getirir.' },
          ],
          dailyLife: [
            { concept: 'Derleme', example: 'Bir yemek tarifini (kaynak kod) okuyup yemeği hazırlamak (çalıştırılabilir program). Tarif tek başına doyurmaz; önce pişirilmesi gerekir.' },
            { concept: 'Kütüphane ekleme (#include)', example: 'Yemek yapmadan önce gerekli mutfak aletlerini dolaptan çıkarmak. Mikser çıkarılmadan kek çırpılamaz.' },
            { concept: 'Sözdizimi kuralları', example: 'Trafik işaretleri gibi: herkesin aynı kurallara uyması gerekir, yoksa sistem (derleyici) ne demek istediğinizi anlayamaz.' },
            { concept: 'Yorum satırları', example: 'Ders kitabının kenarına aldığınız notlar: içeriği değiştirmez ama sonradan okuyanın işini kolaylaştırır.' },
          ],
          fillBlanks: [
            { text: 'Her C++ programı ___ fonksiyonundan çalışmaya başlar.', answer: 'main', options: ['main', 'start', 'begin', 'init'] },
            { text: 'Ekrana yazdırmak için `std::___` kullanılır.', answer: 'cout', options: ['cout', 'cin', 'print', 'echo'] },
            { text: 'Kaynak kodu makine diline çeviren programa ___ denir.', answer: 'derleyici', options: ['derleyici', 'bağlayıcı', 'editör', 'ön işlemci'] },
            { text: 'C++ ifadeleri ___ ile sonlanır.', answer: 'noktalı virgül', options: ['noktalı virgül', 'nokta', 'iki nokta', 'virgül'] },
            { text: '`#include` yönergelerini derlemeden önce ___ işler.', answer: 'ön işlemci', options: ['ön işlemci', 'bağlayıcı', 'işletim sistemi', 'derleyici'] },
            { text: 'Klavyeden veri okumak için `std::cin` ile birlikte ___ operatörü kullanılır.', answer: '>>', options: ['>>', '<<', '==', '->'] },
            { text: 'Programın başarıyla bittiğini bildirmek için `return ___;` yazılır.', answer: '0', options: ['0', '1', '-1', 'true'] },
            { text: "C++ dilini ___ geliştirmiştir.", answer: 'Bjarne Stroustrup', options: ['Bjarne Stroustrup', 'Dennis Ritchie', 'James Gosling', 'Guido van Rossum'], explanation: 'Dennis Ritchie C dilini, Gosling Java\'yı, van Rossum Python\'u geliştirmiştir.' },
          ],
          trueFalse: [
            { statement: 'C++ yorumlanan (interpreted) bir dildir.', answer: false, explanation: 'C++ derlenen bir dildir; kod çalıştırılmadan önce makine diline çevrilir.' },
            { statement: 'Bir C++ programında birden fazla `main` fonksiyonu olabilir.', answer: false, explanation: 'Tam olarak bir tane `main` olmalıdır, aksi hâlde bağlayıcı hata verir.' },
            { statement: '`std::cout` ile `<<` operatörü birlikte kullanılır.', answer: true },
            { statement: 'C++ büyük/küçük harfe duyarlıdır.', answer: true, explanation: '`Main` ile `main` farklı isimlerdir.' },
            { statement: 'Yorum satırları programın çalışma hızını düşürür.', answer: false, explanation: 'Yorumlar derleme sırasında atılır, çalışan programda yer almaz.' },
            { statement: 'Bağlayıcı, nesne dosyalarını birleştirerek çalıştırılabilir dosya üretir.', answer: true },
            { statement: '`#include` satırları noktalı virgülle bitmelidir.', answer: false, explanation: 'Ön işlemci yönergeleri C++ ifadesi değildir; `;` almazlar.' },
            { statement: '`std::cin >> x;` ifadesi x değişkeninin değerini ekrana yazar.', answer: false, explanation: 'Bu ifade klavyeden okuyup x\'e aktarır. Yazdırmak için `cout` kullanılır.' },
            { statement: 'Süslü parantezler `{ }` bir kod bloğunun başını ve sonunu belirtir.', answer: true },
            { statement: 'C++ gömülü sistemlerde ve oyun motorlarında yaygın olarak kullanılır.', answer: true },
          ],
          matching: [
            { left: '#include', right: 'Kütüphane ekler' },
            { left: 'main()', right: 'Programın başlangıç noktası' },
            { left: 'std::cout', right: 'Ekrana yazar' },
            { left: 'std::cin', right: 'Klavyeden okur' },
            { left: '//', right: 'Tek satır yorum' },
            { left: 'return 0;', right: 'Başarılı bitiş bildirir' },
            { left: 'Linker', right: 'Parçaları birleştirir' },
          ],
          shortAnswer: [
            { question: 'Derlenen dil ile yorumlanan dil arasındaki temel fark nedir?', answer: 'Derlenen dilde kod çalıştırılmadan önce bütünüyle makine diline çevrilir; yorumlanan dilde ise kod çalışma sırasında satır satır yorumlanır. Derlenen diller genelde daha hızlıdır.' },
            { question: '`main` fonksiyonu neden zorunludur?', answer: 'İşletim sistemi programı çalıştırırken nereden başlayacağını bilmek zorundadır; bu başlangıç noktası `main` fonksiyonudur.' },
            { question: 'Bir C++ dosyasının çalıştırılabilir programa dönüşme adımlarını sırayla yazınız.', answer: 'Ön işlemci `#include` gibi yönergeleri işler, derleyici kodu makine diline çevirip nesne dosyası üretir, bağlayıcı nesne dosyalarını ve kütüphaneleri birleştirip çalıştırılabilir dosyayı oluşturur.' },
            { question: '`std::` ön eki ne anlama gelir?', answer: 'Kullanılan ismin standart kütüphanenin `std` ad alanına (namespace) ait olduğunu belirtir.' },
          ],
          comparison: [
            {
              title: 'std::cout ve std::cin',
              subjects: ['std::cout', 'std::cin'],
              rows: [
                { criterion: 'Görevi', values: ['Ekrana veri yazar', 'Klavyeden veri okur'] },
                { criterion: 'Operatör', values: ['`<<` (ekleme)', '`>>` (çıkarma)'] },
                { criterion: 'Veri akışı', values: ['Programdan ekrana', 'Klavyeden programa'] },
                { criterion: 'Örnek', values: ['`std::cout << x;`', '`std::cin >> x;`'] },
              ],
            },
          ],
          prosCons: [
            {
              topic: 'Derlenen bir dil olarak C++',
              pros: ['Çok yüksek çalışma hızı', 'Donanıma yakın, bellek üzerinde tam kontrol', 'Hatalar daha çalıştırmadan derleme aşamasında yakalanır'],
              cons: ['Her değişiklikten sonra yeniden derleme gerekir', 'Farklı işletim sistemleri için ayrı derleme gerekir', 'Öğrenme eğrisi yüksektir'],
            },
          ],
          discussion: [
            { question: 'Sizce C++ neden 40 yılı aşkın süredir yaygın olarak kullanılıyor?', points: ['Performans ve donanım kontrolü', 'Geriye dönük uyumluluk ve büyük kod tabanları', 'Sürekli güncellenen standart (C++11, 17, 20...)'] },
            { question: 'Endüstriyel otomasyon (PLC, gömülü sistem) alanında hız mı, geliştirme kolaylığı mı daha önemlidir?', points: ['Gerçek zamanlı sistemlerde gecikme kabul edilemez', 'Bakım ve hata ayıklama maliyeti', 'Güvenlik ve kararlılık'] },
          ],
          criticalThinking: [
            {
              scenario: 'Bir arkadaşınız programını derlediğinde "undefined reference to main" hatası alıyor. Kodunda `int Main() { ... }` yazıyor.',
              question: 'Sorun nedir ve hata neden derleyiciden değil de bağlayıcıdan geliyor olabilir?',
              guidance: 'C++ büyük/küçük harfe duyarlıdır; `Main` geçerli bir fonksiyon olarak derlenir ama programın başlangıç noktası olan `main` bulunamaz. Başlangıç noktasını arayan ve tüm parçaları birleştiren bağlayıcı olduğu için hata bu aşamada ortaya çıkar.',
            },
            {
              scenario: 'Bir ekip, yalnızca Windows\'ta çalışan bir C++ programını Linux\'ta da çalıştırmak istiyor ve .exe dosyasını Linux\'a kopyalıyor.',
              question: 'Bu yaklaşım neden çalışmaz, doğru yol nedir?',
              guidance: 'Derlenmiş dosya belirli bir işletim sistemi ve işlemci mimarisine özgüdür. Kaynak kodun Linux üzerinde (veya çapraz derleyiciyle) yeniden derlenmesi gerekir.',
            },
          ],
        },
      },
      {
        id: 'u2',
        number: 2,
        title: 'Değişkenler, Veri Tipleri ve Operatörler',
        examScope: 'all',
        content: {
          reading: {
            text: `## Değişken nedir?
**Değişken**, bellekte bir değeri saklamak için ayrılan ve bir isimle erişilen alandır. C++'ta bir değişken kullanılmadan önce **tipiyle birlikte tanımlanmalıdır**:
\`\`\`cpp
int sayi = 10;        // tam sayı
double fiyat = 19.90; // ondalıklı sayı
char harf = 'A';      // tek karakter
bool aktif = true;    // mantıksal değer
std::string ad = "Ali"; // metin (#include <string>)
\`\`\`

## Temel veri tipleri
- \`int\`: tam sayılar (genellikle 4 bayt).
- \`double\` / \`float\`: ondalıklı sayılar; \`double\` daha hassastır.
- \`char\`: tek bir karakter, tek tırnakla yazılır: \`'A'\`.
- \`bool\`: yalnızca \`true\` veya \`false\`.
- \`std::string\`: metin, çift tırnakla yazılır: \`"Merhaba"\`.

## Sabitler
Değeri değişmemesi gereken veriler için \`const\` kullanılır: \`const double PI = 3.14159;\`. Sonradan değiştirmeye çalışmak derleme hatasıdır.

## Operatörler
- Aritmetik: \`+ - * / %\`. \`%\` bölümden kalanı verir: \`7 % 3\` sonucu \`1\`.
- **Tam sayı bölmesi**: iki \`int\` bölündüğünde ondalık kısım atılır: \`7 / 2\` sonucu \`3\`.
- Karşılaştırma: \`== != < > <= >=\` → sonuç \`bool\`.
- Mantıksal: \`&&\` (ve), \`||\` (veya), \`!\` (değil).
- Atama: \`=\`, \`+=\`, \`-=\`, \`++\`, \`--\`.

## Tip dönüşümü
\`double ort = static_cast<double>(toplam) / adet;\` ifadesi tam sayı bölmesini önler. Ondalıklı bir değeri \`int\`'e atamak ondalık kısmı keser.

## Dikkat: = ile ==
\`=\` atama, \`==\` karşılaştırmadır. \`if (x = 5)\` yazmak x'e 5 atar ve koşul her zaman doğru olur; bu çok yaygın bir hatadır.`,
          },
          video: {
            summary: `Değişkenler bellekte isimlendirilmiş kutulardır ve C++'ta her kutunun bir tipi vardır: tam sayılar için int, ondalıklı sayılar için double, tek karakter için char, doğru/yanlış için bool, metin için string.

Operatörlerde iki tuzağa dikkat: iki tam sayıyı böldüğünüzde sonuç da tam sayı olur, yani 7 bölü 2 eşittir 3. Ondalıklı sonuç istiyorsanız static_cast ile dönüştürün. İkincisi, tek eşittir atama, çift eşittir karşılaştırmadır. Değişmemesi gereken değerler için const kullanın.`,
          },
          glossary: [
            { term: 'Değişken (variable)', definition: 'Bellekte bir değeri tutan, adı ve tipi olan alan.' },
            { term: 'Veri tipi (data type)', definition: 'Değişkenin ne tür veri tuttuğunu ve bellekte ne kadar yer kapladığını belirler.' },
            { term: 'int', definition: 'Tam sayı tipi. Örn. `int a = 5;`' },
            { term: 'double', definition: 'Çift hassasiyetli ondalıklı sayı tipi.' },
            { term: 'char', definition: 'Tek bir karakter tutan tip; tek tırnakla yazılır: `\'x\'`.' },
            { term: 'bool', definition: 'Yalnızca `true` ya da `false` değerini alan mantıksal tip.' },
            { term: 'const', definition: 'Değişkenin değerinin sonradan değiştirilemeyeceğini belirten anahtar kelime.' },
            { term: 'Mod operatörü (%)', definition: 'Tam sayı bölmesinden kalanı verir. `10 % 3 == 1`' },
            { term: 'static_cast', definition: 'Bir değeri açıkça başka bir tipe dönüştürür: `static_cast<double>(x)`.' },
            { term: 'İlk değer atama (initialization)', definition: 'Değişkene tanımlandığı anda değer verilmesi. Değer verilmeyen yerel değişkenler belirsiz (çöp) değer taşır.' },
          ],
          keyPoints: [
            'C++\'ta her değişken kullanılmadan önce tipiyle tanımlanır.',
            'Temel tipler: `int`, `double`, `char`, `bool`; metin için `std::string`.',
            '`char` tek tırnak (`\'A\'`), `string` çift tırnak (`"A"`) kullanır.',
            'İki `int` bölünürse sonuç da `int` olur: `7 / 2 == 3`.',
            '`%` operatörü bölümden kalanı verir; tek/çift kontrolünde kullanılır.',
            '`=` atamadır, `==` karşılaştırmadır.',
            'Değişmemesi gereken değerler `const` ile tanımlanır.',
            'Yerel değişkenlere her zaman ilk değer verin; aksi hâlde içerikleri belirsizdir.',
          ],
          podcast: {
            script: [
              { speaker: 'Ayşe', text: 'Bugünün konusu değişkenler. Mert, değişkeni en basit nasıl anlatırsın?' },
              { speaker: 'Mert', text: 'Üzerinde etiket olan bir saklama kutusu. Etiket değişkenin adı, içindeki şey değeri. C++\'ta bir de kutunun tipi var: tam sayı kutusuna metin koyamazsın.' },
              { speaker: 'Ayşe', text: 'Hangi tipleri en çok kullanacağız?' },
              { speaker: 'Mert', text: 'Tam sayılar için int, ondalıklılar için double, tek karakter için char, doğru yanlış için bool. Metin için de string.' },
              { speaker: 'Ayşe', text: 'Öğrencilerin en çok şaşırdığı şey ne?' },
              { speaker: 'Mert', text: 'Tam sayı bölmesi! Yedi bölü iki yazıyorsun, üç buçuk beklerken üç çıkıyor. Çünkü iki int bölünürse sonuç da int olur, ondalık kısım atılır.' },
              { speaker: 'Ayşe', text: 'Bunu nasıl düzeltiriz?' },
              { speaker: 'Mert', text: 'Sayılardan birini double yaparak. Mesela static_cast ile dönüştürebilir ya da yedi nokta sıfır yazabilirsin.' },
              { speaker: 'Ayşe', text: 'Bir de eşittir işaretleriyle ilgili bir tuzak vardı.' },
              { speaker: 'Mert', text: 'Evet. Tek eşittir atama yapar, çift eşittir karşılaştırır. if içinde yanlışlıkla tek eşittir yazarsan koşul neredeyse her zaman doğru olur ve hatayı bulmak saatler sürebilir.' },
              { speaker: 'Ayşe', text: 'Son olarak const ne işe yarıyor?' },
              { speaker: 'Mert', text: 'Pi sayısı gibi hiç değişmemesi gereken değerleri kilitliyor. Yanlışlıkla değiştirmeye çalışırsan derleyici seni durduruyor. Yani hatayı program çalışmadan yakalıyorsun.' },
            ],
          },
          flashcards: [
            { front: 'Tam sayı tipi hangisidir?', back: '`int`' },
            { front: '`7 / 2` işleminin C++\'taki sonucu?', back: '`3` (iki int bölündüğü için ondalık atılır).' },
            { front: '`7 % 3` sonucu?', back: '`1` (bölümden kalan).' },
            { front: '`char` ile `string` yazımındaki fark?', back: '`char` tek tırnak `\'A\'`, `string` çift tırnak `"A"`.' },
            { front: '`bool` hangi değerleri alır?', back: '`true` ve `false`.' },
            { front: '`const` ne işe yarar?', back: 'Değişkenin değerinin değiştirilmesini engeller.' },
            { front: '`=` ve `==` farkı?', back: '`=` atama, `==` eşitlik karşılaştırması.' },
            { front: '`x += 5;` neye eşittir?', back: '`x = x + 5;`' },
            { front: 'Ondalıklı bölme için tip dönüşümü nasıl yapılır?', back: '`static_cast<double>(a) / b`' },
            { front: '`&&` operatörü ne zaman true döner?', back: 'Her iki koşul da true olduğunda.' },
            { front: 'İlk değer verilmeyen yerel `int` neyi içerir?', back: 'Belirsiz (çöp) bir değer.' },
          ],
          causeEffect: [
            { cause: 'İki `int` değişken bölündü: `int ort = 7 / 2;`', effect: 'Sonuç 3 olur, ondalık kısım kaybolur.', explanation: 'Tam sayı bölmesinde sonuç da tam sayıdır.' },
            { cause: '`if (x = 5)` yazıldı.', effect: 'x\'e 5 atanır ve koşul her zaman doğru kabul edilir.', explanation: 'Atamanın sonucu 5\'tir; sıfır olmayan değer true sayılır.' },
            { cause: 'Yerel değişkene ilk değer verilmedi.', effect: 'Program her çalıştırmada farklı, öngörülemeyen sonuçlar üretebilir.' },
            { cause: '`const` bir değişkene yeni değer atanmaya çalışıldı.', effect: 'Derleyici hata verir, program derlenmez.', explanation: 'Hata çalışma anında değil, derleme anında yakalanır.' },
            { cause: '`double` bir değer `int` değişkene atandı: `int a = 9.99;`', effect: 'a değeri 9 olur.', explanation: 'Ondalık kısım yuvarlanmaz, kesilir.' },
          ],
          metaphors: [
            { concept: 'Değişken', metaphor: 'Üzerinde etiket olan saklama kutusu', explanation: 'Etiket adı, içerik değeri temsil eder; kutunun boyutu ve türü ise veri tipidir.' },
            { concept: 'Veri tipi', metaphor: 'Farklı şekilli kaplar', explanation: 'Sıvı şişeye, şeker kavanoza konur. Her veri kendine uygun tipe yerleşir.' },
            { concept: 'const', metaphor: 'Kilitli kasa', explanation: 'İçine bir kez değer konur, sonra açılıp değiştirilemez.' },
            { concept: 'Tam sayı bölmesi', metaphor: 'Pizzayı yalnızca tam dilimlerle paylaştırmak', explanation: '7 dilim 2 kişiye bölününce herkes 3 dilim alır; artan yarım dilim hesaba katılmaz.' },
          ],
          dailyLife: [
            { concept: 'Değişken tipleri', example: 'Bir formda yaş için sayı, isim için metin, "evli mi?" için evet/hayır alanı bulunur; her alan farklı tipte veri bekler.' },
            { concept: 'Mod (%) operatörü', example: 'Saat 22\'den 5 saat sonrası: (22 + 5) % 24 = 3, yani gece 3.' },
            { concept: 'const', example: 'Doğum tarihiniz: bir kez belirlenir ve hiç değişmez.' },
            { concept: 'Mantıksal VE (&&)', example: 'Sinemaya girmek için hem biletiniz olmalı hem de saat uygun olmalı; biri eksikse giremezsiniz.' },
            { concept: 'Tip dönüşümü', example: 'Market fişinde 3 ürünün toplam fiyatını bölüp ortalama hesaplarken kuruşları kaybetmemek için ondalıklı hesap yaparız.' },
          ],
          fillBlanks: [
            { text: 'Ondalıklı sayılar için en yaygın kullanılan tip ___ tipidir.', answer: 'double', options: ['double', 'int', 'char', 'bool'] },
            { text: '`10 % 4` işleminin sonucu ___ olur.', answer: '2', options: ['2', '2.5', '4', '0'] },
            { text: 'Değeri değiştirilemeyen değişken tanımlamak için ___ anahtar kelimesi kullanılır.', answer: 'const', options: ['const', 'static', 'final', 'fixed'] },
            { text: 'Tek karakter tutan veri tipi ___ tipidir.', answer: 'char', options: ['char', 'string', 'int', 'letter'] },
            { text: 'Eşitlik karşılaştırması ___ operatörüyle yapılır.', answer: '==', options: ['==', '=', '===', '!='] },
            { text: '`int a = 7 / 2;` ifadesinden sonra a değişkeninin değeri ___ olur.', answer: '3', options: ['3', '3.5', '4', '2'] },
            { text: 'Mantıksal VE operatörü ___ şeklinde yazılır.', answer: '&&', options: ['&&', '||', '!', '&'] },
            { text: '`bool` tipi yalnızca true ve ___ değerlerini alabilir.', answer: 'false', options: ['false', '0.5', 'null', 'none'] },
          ],
          trueFalse: [
            { statement: '`int` tipi ondalıklı sayıları tam olarak saklayabilir.', answer: false, explanation: '`int` yalnızca tam sayı tutar; ondalık kısım kesilir.' },
            { statement: '`char c = "A";` geçerli bir tanımlamadır.', answer: false, explanation: '`char` tek tırnak ister: `\'A\'`. Çift tırnak bir metin (dizi) belirtir.' },
            { statement: '`7 % 2` işleminin sonucu 1\'dir.', answer: true },
            { statement: '`const` ile tanımlanmış bir değişkenin değeri sonradan değiştirilebilir.', answer: false },
            { statement: '`a += 3;` ifadesi `a = a + 3;` ile aynı anlama gelir.', answer: true },
            { statement: '`static_cast<double>(7) / 2` işleminin sonucu 3.5\'tir.', answer: true },
            { statement: '`||` operatörü, iki koşuldan en az biri doğruysa true döner.', answer: true },
            { statement: 'C++\'ta değişkenler tip belirtmeden tanımlanabilir: `x = 5;`', answer: false, explanation: 'Önce tip ile tanımlanmalıdır: `int x = 5;` (auto ile tip çıkarımı ayrı bir konudur).' },
            { statement: '`double` değer `int` değişkene atanınca sayı en yakın tam sayıya yuvarlanır.', answer: false, explanation: 'Yuvarlanmaz, ondalık kısım kesilir: 9.99 → 9.' },
            { statement: 'İlk değeri verilmemiş yerel değişkenler otomatik olarak 0 olur.', answer: false, explanation: 'Yerel değişkenlerin değeri belirsizdir; her zaman ilk değer verin.' },
          ],
          matching: [
            { left: 'int', right: 'Tam sayı' },
            { left: 'double', right: 'Ondalıklı sayı' },
            { left: 'char', right: 'Tek karakter' },
            { left: 'bool', right: 'true / false' },
            { left: 'std::string', right: 'Metin' },
            { left: '%', right: 'Bölümden kalan' },
            { left: '==', right: 'Eşit mi?' },
            { left: 'const', right: 'Değiştirilemez' },
          ],
          shortAnswer: [
            { question: '`7 / 2` neden 3.5 değil de 3 sonucunu verir? Nasıl düzeltilir?', answer: 'İki işlenen de `int` olduğu için tam sayı bölmesi yapılır ve ondalık kısım atılır. İşlenenlerden biri `double` yapılarak düzeltilir: `7.0 / 2` veya `static_cast<double>(7) / 2`.' },
            { question: '`=` ve `==` operatörlerinin farkını bir örnekle açıklayınız.', answer: '`=` sağdaki değeri soldaki değişkene atar (`x = 5;`). `==` iki değeri karşılaştırır ve bool döndürür (`if (x == 5)`).' },
            { question: 'Bir sayının çift olup olmadığını hangi operatörle nasıl kontrol edersiniz?', answer: 'Mod operatörüyle: `sayi % 2 == 0` ise sayı çifttir.' },
            { question: '`const` kullanmanın programcıya faydası nedir?', answer: 'Değişmemesi gereken değerin yanlışlıkla değiştirilmesini derleme aşamasında engeller ve kodun niyetini okuyana açıkça gösterir.' },
          ],
          comparison: [
            {
              title: 'int, double ve char',
              subjects: ['int', 'double', 'char'],
              rows: [
                { criterion: 'Tuttuğu veri', values: ['Tam sayı', 'Ondalıklı sayı', 'Tek karakter'] },
                { criterion: 'Örnek', values: ['`42`', '`3.14`', '`\'A\'`'] },
                { criterion: 'Tipik boyut', values: ['4 bayt', '8 bayt', '1 bayt'] },
                { criterion: 'Kullanım', values: ['Sayaç, adet', 'Fiyat, ölçüm', 'Harf, sembol'] },
              ],
            },
            {
              title: '= ile ==',
              subjects: ['=', '=='],
              rows: [
                { criterion: 'Görevi', values: ['Atama', 'Karşılaştırma'] },
                { criterion: 'Sonuç', values: ['Atanan değer', '`true` / `false`'] },
                { criterion: 'Tipik yer', values: ['Değişken tanımı/güncelleme', '`if`, `while` koşulları'] },
              ],
            },
          ],
          prosCons: [
            {
              topic: 'C++\'ın statik (derleme anında belirlenen) tip sistemi',
              pros: ['Tip hataları derleme sırasında yakalanır', 'Bellek kullanımı önceden bilinir, program hızlı çalışır', 'Kod okunurken her değişkenin ne tuttuğu bellidir'],
              cons: ['Daha fazla kod yazmak gerekir', 'Tip dönüşümlerinde dikkat ister (tam sayı bölmesi gibi)', 'Yeni başlayanlar için katı gelebilir'],
            },
          ],
          discussion: [
            { question: 'Bir sıcaklık sensöründen gelen değeri saklamak için `int` mi `double` mı seçerdiniz? Neden?', points: ['Ölçüm hassasiyeti', 'Bellek kısıtları (gömülü sistem)', 'Sensörün çözünürlüğü'] },
            { question: 'Değişkenlere anlamlı isim vermek neden önemlidir? `x` ile `ortalamaSicaklik` adlarını karşılaştırın.', points: ['Okunabilirlik', 'Ekip çalışması ve bakım', 'Hata ayıklama kolaylığı'] },
          ],
          criticalThinking: [
            {
              scenario: 'Bir öğrenci not ortalamasını hesaplıyor: `int toplam = 255; int adet = 3; double ort = toplam / adet;` Sonuç 85 çıkıyor ama başka bir örnekte 256 / 3 için de 85 çıkıyor.',
              question: 'Hata nerede? `ort` değişkeni `double` olduğu hâlde neden ondalık sonuç çıkmıyor?',
              guidance: 'Bölme işlemi atamadan önce iki `int` arasında yapılır, sonuç tam sayıdır (85). Ancak sonra `double`a atanır. Çözüm: `static_cast<double>(toplam) / adet`.',
            },
            {
              scenario: 'Bir makine kontrol programında `if (motorDurumu = 1)` satırı var ve motor sürekli çalışır görünüyor.',
              question: 'Bu hatanın sebebi nedir ve bu tür hataları önlemek için hangi alışkanlıklar edinilebilir?',
              guidance: 'Tek `=` atama yapar; koşul her zaman doğrudur. Derleyici uyarılarını açmak (-Wall), `==` kullanmak ve sabitleri `const` ile adlandırmak bu hatayı önler.',
            },
          ],
        },
      },
      {
        id: 'u3',
        number: 3,
        title: 'Karar Yapıları ve Döngüler',
        examScope: 'final',
        content: {
          reading: {
            text: `## Karar yapıları
Program akışını bir koşula göre yönlendirir.
\`\`\`cpp
if (not >= 50) {
    std::cout << "Gecti";
} else if (not >= 40) {
    std::cout << "Butunleme";
} else {
    std::cout << "Kaldi";
}
\`\`\`
Koşullar yukarıdan aşağıya kontrol edilir; **ilk doğru olan** blok çalışır, diğerleri atlanır.

## switch
Bir değişkenin belirli sabit değerlerine göre dallanmak için kullanılır. Her \`case\` sonunda \`break\` yazılmazsa çalışma bir sonraki \`case\`e **düşer** (fall-through).
\`\`\`cpp
switch (secim) {
    case 1: std::cout << "Baslat"; break;
    case 2: std::cout << "Durdur"; break;
    default: std::cout << "Gecersiz";
}
\`\`\`

## Döngüler
- \`for\`: tekrar sayısı belli olduğunda. \`for (int i = 0; i < 5; i++)\` döngüsü 5 kez çalışır (i = 0..4).
- \`while\`: koşul doğru olduğu sürece çalışır; koşul baştan yanlışsa **hiç** çalışmaz.
- \`do-while\`: önce çalışır sonra koşula bakar; **en az bir kez** çalışır.

## break ve continue
- \`break\`: döngüden tamamen çıkar.
- \`continue\`: o turun geri kalanını atlayıp bir sonraki tura geçer.

## Sonsuz döngü
Koşulu hiçbir zaman yanlış olmayan döngüdür. Genellikle sayacın güncellenmesinin unutulmasından kaynaklanır. Bazı sistemlerde (ör. sürekli çalışan kontrol yazılımları) bilerek kullanılır: \`while (true) { ... }\`.`,
          },
          video: {
            summary: `Karar yapıları programa "eğer şöyleyse şunu yap" demeyi sağlar. if-else zincirinde koşullar sırayla kontrol edilir ve ilk doğru olan çalışır. Sabit değerlere göre dallanmada switch daha okunaklıdır, ama her case'in sonuna break yazmayı unutmayın.

Döngüler tekrarı sağlar: sayısı belli tekrarlar için for, koşula bağlı tekrarlar için while, en az bir kez çalışması gereken işler için do-while. break döngüyü bitirir, continue sadece o turu atlar. Sayacı güncellemeyi unutursanız sonsuz döngüye girersiniz.`,
          },
          glossary: [
            { term: 'if / else', definition: 'Koşul doğruysa bir bloğu, değilse diğerini çalıştıran karar yapısı.' },
            { term: 'switch', definition: 'Bir ifadenin değerini sabit `case` değerleriyle karşılaştırıp ilgili dala atlayan yapı.' },
            { term: 'Düşme (fall-through)', definition: '`break` yazılmadığında çalışmanın bir sonraki `case`e devam etmesi.' },
            { term: 'for döngüsü', definition: 'Başlangıç, koşul ve güncelleme kısımlarından oluşan, tekrar sayısı belli döngü.' },
            { term: 'while döngüsü', definition: 'Koşul başta kontrol edilir; doğru olduğu sürece tekrar eder.' },
            { term: 'do-while döngüsü', definition: 'Koşul sonda kontrol edilir; gövde en az bir kez çalışır.' },
            { term: 'break', definition: 'İçinde bulunduğu döngüden veya switch\'ten hemen çıkar.' },
            { term: 'continue', definition: 'Döngünün o turunun kalanını atlar, sonraki tura geçer.' },
            { term: 'Sonsuz döngü (infinite loop)', definition: 'Koşulu hiçbir zaman yanlış olmayan, sürekli tekrar eden döngü.' },
          ],
          keyPoints: [
            'if-else zincirinde yalnızca ilk doğru koşulun bloğu çalışır.',
            '`switch` içinde her `case` sonunda `break` unutulursa sonraki case de çalışır.',
            '`for` tekrar sayısı belli olduğunda tercih edilir.',
            '`while` koşul baştan yanlışsa hiç çalışmaz; `do-while` en az bir kez çalışır.',
            '`break` döngüyü bitirir, `continue` yalnızca o turu atlar.',
            '`for (int i = 0; i < n; i++)` döngüsü tam n kez çalışır.',
            'Sayacı güncellemeyi unutmak sonsuz döngüye yol açar.',
          ],
          podcast: {
            script: [
              { speaker: 'Ayşe', text: 'Programlar artık karar verecek! Mert, if yapısını nasıl anlatırsın?' },
              { speaker: 'Mert', text: 'Yol ayrımı gibi. Koşul doğruysa bir yola, değilse diğerine sapıyorsun. else if ile daha fazla yol ekleyebilirsin ama sadece ilk doğru olan yola girilir.' },
              { speaker: 'Ayşe', text: 'Peki switch ne zaman daha iyi?' },
              { speaker: 'Mert', text: 'Bir menü düşün: 1 başlat, 2 durdur, 3 sıfırla. Bir değişkenin sabit değerlerine göre dallanıyorsan switch daha okunaklı. Ama her case sonuna break yazmazsan bir alttaki case de çalışır.' },
              { speaker: 'Ayşe', text: 'Döngülere geçelim. Üç tür var, değil mi?' },
              { speaker: 'Mert', text: 'Evet. for, kaç kez tekrar edeceğini bildiğinde. while, bir koşul sağlandığı sürece. do while ise önce yapıp sonra soruyor, yani en az bir kez çalışıyor.' },
              { speaker: 'Ayşe', text: 'do while için iyi bir örnek?' },
              { speaker: 'Mert', text: 'Kullanıcıdan şifre istemek. Şifreyi en az bir kez sorman gerekir, doğru girilene kadar da sormaya devam edersin.' },
              { speaker: 'Ayşe', text: 'break ve continue karışıyor bazen.' },
              { speaker: 'Mert', text: 'break döngüden tamamen çıkar, continue sadece o turu atlar. Kuyrukta beklerken break eve gitmek, continue ise birine sıranı verip bir sonraki tura kalmak gibi.' },
              { speaker: 'Ayşe', text: 'Ve meşhur sonsuz döngü.' },
              { speaker: 'Mert', text: 'Genelde sayacı artırmayı unutunca oluyor. Ama ilginç olan şu: PLC gibi sürekli çalışan kontrol sistemleri aslında bilerek sonsuz bir döngü içinde girişleri okuyup çıkışları güncelliyor.' },
            ],
          },
          flashcards: [
            { front: 'if-else zincirinde kaç blok çalışır?', back: 'Yalnızca ilk doğru koşulun bloğu (hiçbiri doğru değilse else).' },
            { front: '`switch`te `break` unutulursa ne olur?', back: 'Çalışma sonraki case\'e düşer (fall-through).' },
            { front: '`for (int i = 0; i < 5; i++)` kaç kez çalışır?', back: '5 kez (i = 0, 1, 2, 3, 4).' },
            { front: 'En az bir kez çalışması garanti olan döngü?', back: '`do-while`' },
            { front: '`break` ne yapar?', back: 'Döngüden (veya switch\'ten) tamamen çıkar.' },
            { front: '`continue` ne yapar?', back: 'O turun kalanını atlayıp sonraki tura geçer.' },
            { front: 'Sonsuz döngünün yaygın nedeni?', back: 'Döngü değişkeninin/sayacın güncellenmemesi.' },
            { front: '`default` ne zaman çalışır?', back: 'switch\'te hiçbir case eşleşmediğinde.' },
            { front: 'Koşul baştan yanlışsa `while` kaç kez çalışır?', back: 'Hiç (0 kez).' },
          ],
          causeEffect: [
            { cause: 'switch içindeki bir case\'in sonuna `break` yazılmadı.', effect: 'Eşleşen case\'den sonraki case\'lerin kodları da çalışır.' },
            { cause: 'while döngüsünde sayaç artırılmadı.', effect: 'Koşul hep doğru kalır; program sonsuz döngüye girer ve donmuş görünür.' },
            { cause: 'Döngü koşulu `i <= 5` yerine `i < 5` yazıldı.', effect: 'Döngü bir eksik çalışır (5 değeri işlenmez).', explanation: 'Sınır değerlerinde "bir eksik/bir fazla" (off-by-one) hatası çok yaygındır.' },
            { cause: 'if-else if zincirinde en genel koşul en başa yazıldı (örn. `not >= 0`).', effect: 'Daha özel koşullara hiç ulaşılmaz.', explanation: 'İlk doğru koşul çalıştığı için diğerleri atlanır.' },
            { cause: 'Döngü içinde aranan eleman bulununca `break` kullanıldı.', effect: 'Gereksiz turlar yapılmaz, program hızlanır.' },
          ],
          metaphors: [
            { concept: 'if-else', metaphor: 'Yol ayrımındaki tabelalar', explanation: 'Koşula bakıp tek bir yola saparsınız; aynı anda iki yoldan gidemezsiniz.' },
            { concept: 'switch', metaphor: 'Asansör düğmeleri', explanation: 'Basılan numaraya göre doğrudan ilgili kata gidilir.' },
            { concept: 'for döngüsü', metaphor: 'Spor salonunda "3 set 10 tekrar"', explanation: 'Kaç kez yapılacağı baştan bellidir ve sayarak ilerlersiniz.' },
            { concept: 'do-while', metaphor: 'Yemeği tadıp tuz eklemek', explanation: 'Önce bir kez tadarsınız, sonra yeterli mi diye bakar, gerekirse tekrar edersiniz.' },
          ],
          dailyLife: [
            { concept: 'if-else', example: 'Yağmur yağıyorsa şemsiye al, yağmıyorsa güneş gözlüğü al.' },
            { concept: 'while', example: 'Su kaynayana kadar ocağın başında beklemek: koşul (kaynamadı) sağlandıkça beklemeye devam edersiniz.' },
            { concept: 'do-while', example: 'ATM\'nin şifre sorması: en az bir kez sorar, doğru girilene kadar (ya da hak bitene kadar) tekrar sorar.' },
            { concept: 'break', example: 'Kayıp anahtarınızı çekmecelerde ararken bulduğunuz anda aramayı bırakmak.' },
            { concept: 'Sonsuz döngü (bilinçli)', example: 'Trafik ışığı kontrolcüsü gün boyu durmadan aynı döngüyü tekrarlar: kırmızı, sarı, yeşil...' },
          ],
          fillBlanks: [
            { text: 'Gövdesi en az bir kez çalışan döngü ___ döngüsüdür.', answer: 'do-while', options: ['do-while', 'while', 'for', 'switch'] },
            { text: 'Döngüden tamamen çıkmak için ___ kullanılır.', answer: 'break', options: ['break', 'continue', 'return 0', 'exit loop'] },
            { text: 'switch\'te hiçbir case eşleşmezse ___ bloğu çalışır.', answer: 'default', options: ['default', 'else', 'otherwise', 'case 0'] },
            { text: '`for (int i = 0; i < 10; i++)` döngüsü ___ kez çalışır.', answer: '10', options: ['10', '9', '11', '0'] },
            { text: 'O turun kalanını atlayıp sonraki tura geçmek için ___ kullanılır.', answer: 'continue', options: ['continue', 'break', 'skip', 'next'] },
            { text: 'Koşulu hiçbir zaman yanlış olmayan döngüye ___ döngü denir.', answer: 'sonsuz', options: ['sonsuz', 'iç içe', 'boş', 'sabit'] },
            { text: 'switch\'te break yazılmadığında oluşan duruma ___ denir.', answer: 'fall-through', options: ['fall-through', 'overflow', 'deadlock', 'recursion'] },
          ],
          trueFalse: [
            { statement: 'if-else if zincirinde birden fazla koşul doğruysa hepsinin bloğu çalışır.', answer: false, explanation: 'Yalnızca ilk doğru koşulun bloğu çalışır.' },
            { statement: '`while` döngüsünün koşulu baştan yanlışsa gövde bir kez çalışır.', answer: false, explanation: 'Hiç çalışmaz. En az bir kez çalışan `do-while`dır.' },
            { statement: '`break`, `continue` ile aynı işi yapar.', answer: false },
            { statement: 'switch ifadesinde her case\'in sonuna break yazılması genellikle gereklidir.', answer: true },
            { statement: '`for (int i = 1; i <= 3; i++)` döngüsü 3 kez çalışır.', answer: true },
            { statement: 'Sonsuz döngüler her zaman hatalıdır.', answer: false, explanation: 'Sürekli çalışan kontrol sistemleri ve sunucular bilinçli olarak sonsuz döngü kullanır.' },
            { statement: '`do-while` döngüsünde koşul, gövde çalıştıktan sonra kontrol edilir.', answer: true },
            { statement: '`continue` komutu döngüyü tamamen sonlandırır.', answer: false, explanation: 'Sadece o turun kalanını atlar.' },
            { statement: 'switch yapısında `default` bloğu zorunludur.', answer: false, explanation: 'İsteğe bağlıdır ama beklenmeyen değerleri yakalamak için iyi bir alışkanlıktır.' },
          ],
          matching: [
            { left: 'for', right: 'Tekrar sayısı belli' },
            { left: 'while', right: 'Koşul başta kontrol edilir' },
            { left: 'do-while', right: 'En az bir kez çalışır' },
            { left: 'break', right: 'Döngüden çıkar' },
            { left: 'continue', right: 'Turu atlar' },
            { left: 'default', right: 'Eşleşme yoksa çalışır' },
          ],
          shortAnswer: [
            { question: '`while` ile `do-while` arasındaki farkı bir örnekle açıklayınız.', answer: '`while` koşulu önce kontrol eder; koşul baştan yanlışsa hiç çalışmaz. `do-while` önce gövdeyi çalıştırır sonra koşula bakar; en az bir kez çalışır. Örn. kullanıcıdan geçerli bir değer girilene kadar giriş istemek için do-while uygundur.' },
            { question: 'Sonsuz döngüye neden olan yaygın bir hatayı ve çözümünü yazınız.', answer: 'Döngü değişkeninin güncellenmemesi (ör. while içinde `i++` unutmak). Çözüm: döngü koşulunu etkileyen değişkenin her turda güncellendiğinden emin olmak.' },
            { question: 'switch yapısında `break` neden önemlidir?', answer: '`break` yazılmazsa eşleşen case çalıştıktan sonra alttaki case\'ler de çalışır (fall-through), bu da istenmeyen davranışa yol açar.' },
            { question: 'Not aralıklarını kontrol eden bir if-else zincirinde koşulların sırası neden önemlidir?', answer: 'İlk doğru koşul çalışıp diğerleri atlandığı için en kısıtlayıcı (ör. `not >= 85`) koşul önce, genel koşullar sonra yazılmalıdır.' },
          ],
          comparison: [
            {
              title: 'Döngü türleri',
              subjects: ['for', 'while', 'do-while'],
              rows: [
                { criterion: 'Koşul kontrolü', values: ['Başta', 'Başta', 'Sonda'] },
                { criterion: 'En az çalışma', values: ['0 kez', '0 kez', '1 kez'] },
                { criterion: 'Tipik kullanım', values: ['Belli sayıda tekrar', 'Koşul sağlandıkça', 'Önce yap, sonra kontrol et'] },
                { criterion: 'Örnek', values: ['Dizinin elemanlarını gezmek', 'Sensör eşik değerini bekleme', 'Menü/giriş doğrulama'] },
              ],
            },
            {
              title: 'break ve continue',
              subjects: ['break', 'continue'],
              rows: [
                { criterion: 'Etkisi', values: ['Döngüyü bitirir', 'Sadece o turu atlar'] },
                { criterion: 'switch içinde', values: ['Kullanılır', 'Kullanılmaz (döngü dışında anlamsız)'] },
              ],
            },
          ],
          prosCons: [
            {
              topic: 'Uzun if-else zinciri yerine switch kullanmak',
              pros: ['Daha okunaklı ve düzenli', 'Derleyici bazen daha verimli kod üretir', 'Menü gibi yapılar için doğal'],
              cons: ['Yalnızca tam sayı/karakter gibi sabit değerlerle çalışır, aralık (`x > 10`) kontrol edemez', '`break` unutma riski', 'Karmaşık koşullar için uygun değil'],
            },
          ],
          discussion: [
            { question: 'Bir PLC programı neden sürekli bir döngü (tarama döngüsü) içinde çalışır? Bu yaklaşımın avantajları nelerdir?', points: ['Girişlerin sürekli okunması', 'Öngörülebilir tepki süresi', 'Basit ve güvenilir yapı'] },
            { question: 'Aynı problemi hem `for` hem `while` ile çözmek mümkünse hangisini seçmek gerekir? Seçim kriterleriniz neler?', points: ['Tekrar sayısının bilinip bilinmemesi', 'Okunabilirlik', 'Değişkenin kapsamı (scope)'] },
          ],
          criticalThinking: [
            {
              scenario: 'Bir öğrencinin not hesaplama kodu: `if (not >= 50) cout << "C"; else if (not >= 70) cout << "B"; else if (not >= 85) cout << "A";` 90 alan öğrenci "C" görüyor.',
              question: 'Sorun nedir, kodu nasıl düzeltirsiniz?',
              guidance: 'İlk doğru koşul çalışır; 90 ≥ 50 olduğu için hemen "C" yazılır. Koşullar en yüksekten en düşüğe sıralanmalıdır: önce `>= 85`, sonra `>= 70`, sonra `>= 50`.',
            },
            {
              scenario: 'Bir konveyör bandı programı, bant üzerinde ürün kalmayana kadar motoru çalıştırmak için `while (urunVar) { motorCalistir(); }` kullanıyor ama sistem hiç durmuyor.',
              question: 'Olası sebep nedir? Güvenli bir döngü tasarlamak için neler eklenmeli?',
              guidance: '`urunVar` döngü içinde hiç güncellenmiyor (sensör tekrar okunmuyor). Döngü içinde sensör okunmalı; ayrıca zaman aşımı ve acil durdurma kontrolü gibi güvenlik çıkışları eklenmelidir.',
            },
          ],
        },
      },
    ],
  },
]
