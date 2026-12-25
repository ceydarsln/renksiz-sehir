# Renksiz Şehir

Kelimelerini kaybetmiş bir şehre İngilizce kelimelerle renk geri getiren bir kelime öğrenme uygulaması.
Kelime bir sınav sorusu değil, bir araçtır: söylediğin kelime sahnede canlanır. Unuttuğun kelime de şehirde solar.

**Canlı sürüm:** https://ceydarsln.github.io/renksiz-sehir/ (GitHub Pages, `main` dalının kökünden yayınlanır)

## Çalıştırma

Derleme adımı ve bağımlılık yok. Herhangi bir statik sunucu yeter:

```bash
cd renksiz-sehir && python3 -m http.server 5178
```

- Uygulama: http://localhost:5178
- Zaman makinesi (solmayı görmek için): http://localhost:5178/?dev
- Testler (tarayıcıda): http://localhost:5178/tests/
- Testler (terminalde, macOS):

```bash
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -m tests/cli.js
```

Konuşma tanıma Chrome ve Safari'de çalışır; mikrofon desteği yoksa düğme görünmez ve öğrenci yazarak oynar.

### Uygulama olarak yükleme (PWA)

Renksiz Şehir ana ekrana eklenebilir ve internetsiz açılır.

- **Android ve masaüstü Chrome/Edge:** başlıkta "Uygulamayı yükle" düğmesi çıkar (tarayıcı yüklemeye izin verdiğinde).
- **iPhone/iPad:** Safari'de Paylaş → Ana Ekrana Ekle.
- **İnternetsiz:** ilk açılışta bütün dosyalar önbelleğe alınır. Sonra internet yokken de uygulama açılır, ilerleme kaydı (IndexedDB) cihazda durur. Seslendirme cihazın kendi sesleriyle çalışır. Konuşma tanıma çoğu tarayıcıda internet ister; internet yokken öğrenci yazarak oynar ve yol gösterici bunu söyler.
- **Güncelleme:** `sw.js` önce ağa bakar ve tarayıcının HTTP önbelleğini de sunucuya sordurur (`cache: 'no-cache'`). İnternet varken her açılışta en yeni dosyalar gelir; sunucu `Cache-Control` göndermese bile eski bir modül yenileriyle karışmaz. Ağ 4 saniyede cevap vermezse önbellekteki sürüm açılır.
- **Önbellek listesi elle tutulmaz:** service worker kurulurken `src/main.js`'ten başlayıp import satırlarını izler. Yeni modül eklemek için `sw.js`'e dokunmak gerekmez.
- **HTTPS gerekir:** service worker yalnızca `localhost`'ta ve HTTPS'te çalışır. Telefondan `http://192.168.x.x:5178` ile açınca uygulama çalışır ama yüklenemez ve internetsiz açılmaz. Gerçek telefonda canlı sürümü (yukarıdaki GitHub Pages adresi) aç.

### Yayına koyma

Klasör `ceydarsln/renksiz-sehir` deposudur. GitHub Pages `main` dalının kökünü yayınlar; `.nojekyll` Jekyll'ı kapatır. Güncellemek için:

```bash
git add -A && git commit -m "..." && git -c credential.helper=osxkeychain push
```

Bir iki dakika içinde canlı sürüm yenilenir. Açık sekmeler yeni dosyaları bir sonraki açılışta alır (`sw.js` önce ağa bakar).

Simgeler `icons/icon.svg`'den üretilir (Node olmadığı için macOS'un QuickLook'uyla):

```bash
qlmanage -t -s 512 -o /tmp icons/icon.svg && sips -z 192 192 /tmp/icon.svg.png --out icons/icon-192.png
```

Kırpılabilir (maskable) ve iPhone simgeleri aynı çizimin %80'e küçültülmüş ve köşesiz hâlidir.

## Deyim Tiyatrosu

Üst şeritten **Deyim Tiyatrosu**’nu seç veya [tiyatroyu aç](http://localhost:5178/#tiyatro). **Kelimeler** düğmesi son mahalleye döner.

1. **Kelime kelime** perdesinde deyimi dinle ve sözcüklerin birebir karşılığını izle.
2. **Anlamını gör** ile gerçek kullanımı, Türkçe anlamı ve İngilizce örnek cümleyi keşfet.
3. **Sıra sende** perdesinde verilen duruma uygun deyimi yaz veya söyle. İpucu önce baş harfleri, sonra repliği gösterir. Başka bir oyunun deyimini söylersen o sahne kısa bir karşılık verir.

Altı oyunda toplam 12 durum var. İlk oyunda “It's raining cats and dogs!” ile sağanağı anlatırsın. Diğer oyunlar “A piece of cake”, “When pigs fly”, “Hold your horses”, “Let the cat out of the bag” ve “The elephant in the room” deyimlerini işler.

Bildiğin kelimelerle ilişkili afişler yıldızla işaretlenir. Bütün oyunlar baştan açıktır. Öğrenilen deyimler tekrar ziyaret edildiğinde doğrudan alıştırma açılır. “Baştan izle” ile iki perdeyi yeniden görebilirsin. Zamanla solan afişler öncelik kazanır. Her deyim aynı ilerleme kaydında bağımsız bir FSRS kartı tutar. Sözcükler ayrı ayrı puanlanmaz. İlk izleme öğrenme sayılmaz.

## Sinema

[Sinema’yı aç](http://localhost:5178/#sinema). Uygulamayla gelen **Yağmurda Sürpriz**, 26 saniyelik özgün bir çizgi film. Dokuz İngilizce replikte dört deyim geçer. İki karakterin replikleri macOS’un Samantha ve Daniel sesleriyle üretildi.

- Bir repliği seçince oynatıcı o satırın başına gider ve sonunda durur. **Repliği dinle** aynı satırı tekrar oynatır. Hız menüsünden oynatma hızını değiştirebilirsin.
- Öğrendiğin kelimeler altyazıda yeşil görünür. Tanınan bir deyim için **Deyimi çalış** ilgili tiyatro oyununu açar. **Sinema** sekmesine dönünce filmin kaldığı yer korunur.
- **Video seç** ile tarayıcının desteklediği bir dosya aç. Ardından **Altyazı seç** ile o videonun İngilizce SRT veya WebVTT dosyasını seç. Dosyalar cihazdan çıkmaz. Sayfa yenilenince kendi dosyalarını tekrar seçmen gerekir.
- Deyim bulma, tiyatrodaki altı kalıbı tek bir altyazı satırı veya zaman aralığı içinde arar. Otomatik ses dökümü yapılmaz. Örnek film ve altyazısı ilk başarılı kurulumdan sonra çevrimdışı da çalışır.

## Sahneler

17 sahnenin her birinde 24 kelime var. Sözlük 107 isim, 44 fiil ve 4 edat olmak üzere 155 farklı kelime içeriyor. **Dokun, sonra söyle.** Üstteki yer seçiciyle sahneler arasında geçilir. Her yerin kendi renk çubuğu ve kaç solan şey beklediğini gösteren bir rozeti var. Yerler sığmazsa seçici yana kayar, kenarı solarak devamı olduğunu söyler ve bulunulan yer hep görünür kalır.

- **Park:** 13 isim, 7 fiil, 4 edat (on, in, under, behind).
- **Sahil:** parkla 15 kelimeyi paylaşır (sun, cloud, bird, fish, ball, dog, shine, rain, fly, jump, swim ve dört edat) ve 9 yeni kelime ekler (sea, boat, hat, umbrella, shell, crab, open, walk, dig).
- **Mutfak:** parkla 12, sahille 11 kelimeyi paylaşır (sun, cat, apple, ball, fish, shine, jump, swim, open ve dört edat) ve 11 yeni kelime ekler (window, table, chair, box, bowl, pot, cup, egg, drink, eat, cook).
- **Çiftlik:** barn, fence, horse, cow, sheep, pig, chicken, carrot, run. At ahırın kapısından bakar, tavuk çitin üstünde, koyun çitin arkasında uyur, domuz çamur kazar.
- **Hayvanat bahçesi:** giraffe, pool, elephant, lion, zebra, monkey, banana, snake, climb. Maymun ve muz ağaçta; fil havuzdan su içer, sırtı da bir yer: "monkey on elephant".
- **Sokak:** house, shop, bus, car, bike, girl, go, stop. "go" otobüsü, arabayı ve bisikleti birlikte götürür; "stop" yalnızca fren yapabilenleri durdurur. Uygulamanın ilk insanı: bankta otobüs bekleyen kız.
- **Okul:** board, clock, door, teacher, desk, bag, book, pen, ring, write, read, sing, draw. Öğretmen tahtaya yazar, kitap okur, şarkı söyler; kalem kendi kendine çizer.
- **Oda (gece):** moon, star, lamp, bed, baby, bear, fall, cry. Parkta "shine" öğrenildiyse lamba odaya ilk girişte yanıktır. Bebek yatağın içinde, ayıcık üstünde.
- **Karlı tepe:** snowman, boy, snow, smile. Neredeyse her şey tanıdık: en çok tekrar eden sahne. Güneş parlayınca kardan adam terler.
- **Orman kampı:** tent, fire, river, fox, rabbit, log, burn. Çadır açılır, kamp ateşi yanar, tavşan zıplar ve balık nehirde yüzer.
- **Mahalle marketi:** bread, milk, cheese, orange, basket, carry, pay. Alışveriş ürünleri sepete, kutuya ya da çantaya konabilir. Kız çanta taşır ve ödeme yapar.
- **Doğum günü** sahnesinde “candle burn” ile mumu yak, “girl blow” ile üfle.
- **Banyo** sahnesinde “cat in bath” ile kediyi küvete koy ve “wash” ile yıka.
- **Deniz altı** sahnesinde “whale sing” ile balinanın şarkı söylemesini izle, “treasure open” ile sandığı aç.
- **Oyun parkı** sahnesinde “cat play” ile kediyi kaydıraktan kaydır.
- **Tren istasyonu** sahnesinde “woman in train” ile yolcuyu vagona bindir ve “go” ile treni hareket ettir.
- **Uzay** sahnesinde “astronaut in rocket” ile astronotu rokete yerleştir, “fly” ile uçur ve “land” ile indir.

Sahne sırası `core/scenes.js`'teki `SCENE_ORDER`. Her sahne en az dört kelimeyi önceki sahnelerden alır ve en az dört yeni kelime getirir (testi var).

### Yeni bağlamda tazeleme

Hafıza kelime başınadır, sahneler arasında paylaşılır. Parkta öğrenilen "dog" sahile renkli gelir; solarsa iki sahnede de solar. Ama aynı kelime her sahnede başka bir iş yapar:

| Kelime | Parkta | Sahilde | Mutfakta |
| --- | --- | --- | --- |
| dog | zıplar (`jump`) | yüzer ve kazar (`swim`, `dig`) | yok |
| cat | uyur (`sleep`) | yok | zıplar ve süt içer (`jump`, `drink`) |
| fish | gölde yüzer (`swim`) | sudan zıplar (`jump`) | kavanozda yüzer ve yem yer (`swim`, `eat`) |
| jump | köpek | balık | kedi |
| open | yok | şemsiye | pencere |
| fly | kuş ve uçurtma | martı ve rüzgârda uçan şapka | yok |
| sun | sağ üstte | sol üstte | pencereden bakar |

Bilinen bir kelime ilk kez yeni bir sahnede kullanılınca nesnenin etrafında altın halkalar çıkar (`transfer` olayı). Bu, kelimenin bir yere bağlı kalmadığını görünür kılar. Hafıza kartı yalnızca kelime soluyorsa güncellenir; yeni sahnede ilk kullanım tek başına tekrar sayılmaz.

Bazı fiiller dünyayı kalıcı olarak değiştirir: "open" öğrenilince sahildeki şemsiye ve mutfaktaki pencere açık kalır, "open" solunca yeniden kapanır.

### Cümle tezgâhı

Edatlar boşluk doldurma sorusuyla öğretilmez. Öğrenci sahneyi cümleyle değiştirir; sahne de cümleyi oynar.

| Öğrenci ne yapar | Ne olur |
| --- | --- |
| Canlı bir banka (ağaca, şemsiyeye...) dokunur | Dünya kendini bir cümleyle anlatır: "The cat is on the bench." Orada kimse yoksa canlı birini oraya yürütüp anlatır (ben yaparım) |
| Yol gösterici bir cümle önerir: "dog on bench" | Öğrenci söyler ya da yazar, köpek yürüyüp bankın üstüne çıkar (birlikte) |
| Kendi cümlesini kurar: "the cat and the dog are behind the tree" | İkisi birden ağacın arkasına geçer, yan yana dizilir (sen yaparsın) |
| Olmayan bir yer söyler: "cat in bench" | Kedi bankın içine atılır, sığamaz ve geri seker. Edat öğrenilmiş sayılmaz |
| Taşınamayan bir şeyi taşımak ister: "tree under bench" | Ağaç yerinde kıpırdar |
| Zaten doğru olanı söyler: "the fish is in the sea" | Cümle seslendirilir, edat öğrenilir; balık zaten denizde |

Cümledeki isimler gri olsa bile aynı cümlede canlanıp yer değiştirir. Arada fiil olabilir ("dog jumps on bench"), virgülle birden çok cümle kurulabilir ("dog on bench, ball under bench"). Kedinin evi bankın üstüdür: "cat on bench" onu evine döndürür.

Edat da diğer kelimeler gibi solar. Solan edatın yer işareti hafifçe sallanır; dokununca "dinle" düğmesi çıkar ve oradaki cümleyi duyurur.

**Kart tezgâhı:** söyleme çubuğunun üstünde öğrencinin canlı kelimeleri kart olarak durur (isim mavi, edat sarı, fiil yeşil). Karta dokunmak kelimeyi cümleye ekler; yazması zor olan çocuk da cümle kurabilir. Duyulmuş ama henüz söylenmemiş ya da solan kelimelerin kartı yoktur; onları öğrenci kendisi hatırlar, böylece FSRS puanı bozulmaz.

| Sahne | Yer işareti | Edatlar | Taşınabilenler |
| --- | --- | --- | --- |
| Park | bench | on, under, behind | cat, dog, ball, bird, duck |
| Park | tree | under, in, behind | |
| Sahil | umbrella | under | crab, dog, ball, shell |
| Sahil | boat | in, behind | |
| Sahil | sea | in | |
| Sahil | hat | on, under | |
| Mutfak | table | on, under | cat, apple, ball, cup, egg |
| Mutfak | chair | on, under, behind | |
| Mutfak | box | in, on | |
| Mutfak | bowl | in | |
| Mutfak | pot | in | |
| Çiftlik | barn | in, behind | dog, pig, sheep, chicken, egg |
| Çiftlik | fence | on, behind | |
| Çiftlik | tree | under | |
| Hayvanat bahçesi | tree | in, under, behind | monkey, banana, apple, ball, snake |
| Hayvanat bahçesi | pool | in | |
| Hayvanat bahçesi | elephant | on | |
| Sokak | house | in, behind | girl, dog, ball, bike |
| Sokak | bench | on, under | |
| Sokak | tree | under | |
| Okul | desk | on, under | book, pen, apple, ball |
| Okul | chair | on | |
| Okul | bag | in | |
| Okul | door | behind | |
| Oda | bed | in, on, under | cat, ball, book, bear |
| Oda | box | in, on | |
| Oda | door | behind | |
| Karlı tepe | snowman | on, behind | hat, carrot, ball, dog, cat, boy |
| Karlı tepe | house | in, behind | |
| Karlı tepe | tree | under | |
| Orman kampı | tent | in, behind | fox, rabbit, cup, bag |
| Orman kampı | tree | under | |
| Orman kampı | log | on, behind | |
| Mahalle marketi | table | on, under | bread, milk, cheese, orange, apple, banana |
| Mahalle marketi | basket | in | |
| Mahalle marketi | box | in, behind | |
| Mahalle marketi | bag | in | |
| Doğum günü | table, chair, box, cake | on/under, on/under/behind, in, on | cat, dog, balloon, present, hat, bear |
| Banyo | bath, cup, door | in/on/under, in, behind | duck, soap, ball, toothbrush, cat |
| Deniz altı | rock, treasure, boat | on/under/behind, in, in | fish, octopus, crab, star, turtle, shell |
| Oyun parkı | slide, swing, seesaw, sandbox, puddle | on/under, on/behind, on/under, in, in | girl, boy, dog, cat, ball |
| Tren istasyonu | bench, clock, train | on/under/behind, under/behind, in | girl, ticket, man, suitcase, woman, dog |
| Uzay | rocket, planet, moon, box | in/under, on, on, in/behind | cat, dog, ball, robot, alien, astronaut |

Sahilde denize giren yarı batık görünür. Köpek denizdeyken "swim" denirse kıyıya gitmez, yerinde kulaç atar.

Mutfakta her şeyin bir evi var: kedi sandalyede, elma ve fincan masada, top masanın altında, yumurta kutuda, balık kavanozda. Masaya dokununca dünya iki şeyi birden anlatır: "The apple and the cup are on the table." Saçma ama mantıklı sonuçlar: "egg in pot" yumurtayı tencereye koyar ve kenarından görünür; "cat in bowl" kediyi küçültüp balığın kavanozuna sokar; "fish in pot" denirse balık kavanozdan çıkmaz, yerinde kıpırdar.

Aynı yeri evi bilen birden çok nesne varsa (masadaki elma ve fincan) her birinin sırası sabittir. Biri giderse yerine yeni gelen oturur; evine dönen kendi yerini geri alır, oradaki yana kayar.

### Park akışı

| Öğrenci ne yapar | Ne olur |
| --- | --- |
| Gri bir şeye dokunur | Adını duyar ve yazılışını görür (ben yaparım) |
| Kelimeyi söyler ya da yazar | Nesne renklenip canlanır (sen yaparsın) |
| Canlı bir şeye dokunur | Ne yaptığını görür ve fiilini duyar (`jump`, `fly`...) |
| Fiili söyler | O hareketi yapabilen bütün canlılar yapar ("fly" → kuş ve uçurtma) |
| Zaman geçer | Hafıza zayıfladıkça nesne solar ve hafifçe sallanır |
| Solan şeye dokunur | Nesne kıpırdar, bir "dinle" düğmesi çıkar; hatırlarsa söyler |

Kırmızı çarpı, puan ya da yıldız yok. Tanınmayan söz sahnede yankılanıp söner. Tek harf yanlış yazılan kelimede ("flwer") nesne kıpırdar ve doğru yazılışı gösterir.

### Telefonda

Sahne yatay (1000×600). Dikey telefonda ekrana sığdırılırsa 375×225 piksellik bir şerit kalır: top 19 piksel, kelime balonu 12 piksel olur. Bu yüzden sahne kutusu yeterince geniş değilse (en/boy < 1,25) sahne yüksekliği doldurur ve parmakla yana kaydırılır. Telefonda sahnenin yaklaşık yarısı görünür. Nesneler ve yazılar 2,5 kat büyür; dokunmak kolaylaşır.

- **Kamera kendiliğinden gider:** ekran dışındaki bir şey söylenince, canlanınca, taşınınca ya da ipucu açılınca sahne oraya kayar. Zaten görünüyorsa kıpırdamaz, kenardan taşıyorsa en az kadar kayar.
- **Kenar düğmeleri:** alt köşelerdeki ‹ › düğmeleri sahneyi kaydırır. O yönde ekran dışında solan şey varsa düğmenin üstünde sayısı yazar.
- **Uzun cümle:** balon ekrana sığmazsa iki satıra bölünür.
- **Açılış:** solan bir şey varsa kamera oradan başlar.
- **Tablet ve masaüstü:** geniş ekranda sahne eskisi gibi bütün görünür. Dikey tablette de kaydırma açılır (yaklaşık %55'i görünür).

Kural `world/engine/scene.js`'teki `panSize` ve `scrollTarget` fonksiyonlarında, testleriyle birlikte.

### Gizli değerlendirme

Öğrenci hiç "kolay/zor" butonuna basmaz; FSRS puanı yaptığı şeyden çıkarılır (`src/core/memory/policy.js`):

- Duymadan söyledi → zaten biliyordu → **Easy**
- Duyup tekrarladı → yeni öğreniyor → **Hard**
- Solmuş kelimeyi kendisi hatırladı → **Good**
- Ancak "dinle"ye basınca söyleyebildi → **Again**

Nesnenin rengi doğrudan hatırlama olasılığıdır: %90'ın üstü tam renk, %50'nin altı neredeyse gri.

## Yapı

```
src/
  core/                 saf mantık; DOM yok, testler doğrudan çalıştırır
    lexicon/words.js    kelimeler ve biçimleri
    lexicon/matcher.js  söylenen/yazılan metin → kelime (çoğul, -ing, Türkçe klavye, tek harf hata)
    scenes.js           sahne kuralları: hangi nesne var, ne yapabiliyor, kim nereye gidebilir
    memory/fsrs.js      FSRS-5 aralıklı tekrar
    memory/policy.js    hatırlama → renk, davranış → FSRS puanı
    lexicon/subtitles.js  SRT ve VTT zaman kodları, sözcük ve deyim eşleştirmesi
    lexicon/idioms.js   altı deyim, örnek replikler ve iki farklı durum
    learner/theatre.js  afişler, ipuçları ve deyimlerin aralıklı tekrarı
    slots/              yeni sahnelerin sözlükleri, kuralları ve yayımlanma durumu
    learner/state.js    dokun/söyle/ipucu → yeni durum + olay listesi; cümle çözümleme ve yer değiştirme
  world/
    cinema/             yerel video, replik tekrarı ve tiyatro bağlantıları
    theatre/            kuklalar, dekorlar, sahne geçişleri ve konuşma
    scenes/build.js     sahne SVG'sini kurar; her nesnenin kendi renk filtresi
    scenes/park.js      park çizimi + LAYOUT (cümle tezgâhı: ayak noktaları ve yerler)
    scenes/beach.js     sahil çizimi (ortak nesnelerin bir kısmı parktan yeniden kullanılır) + LAYOUT
    scenes/kitchen.js   mutfak çizimi (güneş, kedi, elma, top, balık parktan) + LAYOUT
    scenes/farm.js, zoo.js, street.js, school.js, bedroom.js, snow.js, camp.js, market.js
    scenes/index.js     sahne id → çizim ve yerleşim
    engine/scene.js     olayları oynatır: balon, ipucu, kıvılcım, altın halka, yankı, renk dökülmesi, yer değiştirme;
                        dikey ekranda kaydırmalı sahne ve kamera
  input/voice.js        Web Speech API: konuşma tanıma + seslendirme
  storage/db.js         IndexedDB, çevrimdışı kayıt
  main.js               hepsini bağlar; service worker kaydı ve yükleme düğmesi
sw.js                   service worker: önce ağ, internetsizken önbellek; modülleri import'lardan bulur
manifest.webmanifest    uygulama adı, simgeler, tam ekran açılış
icons/                  simge (icon.svg) ve ondan üretilen PNG'ler
styles.css              genel görünüş ve fiil hareketleri; park, sahil, mutfak hareketleri .scene-park / .scene-beach / .scene-kitchen altında
styles/<sahne>.css      sonraki sahnelerin kendi hareketleri; her kural .scene-<sahne> ile başlar
tools/preview.sh        sahne önizlemesi: tarayıcısız, tam renkli PNG (yerleşim işaretleri, yer değiştirme, donmuş hareket)
media/                  Yağmurda Sürpriz, İngilizce altyazı ve kapak görseli
tests/                  Sahne tanımları ve akışları, FSRS, renk politikası, eşleştirme, cümle tezgâhı, kayıt, dikey ekran
```

Mantık (`core/`) sahneye hiç dokunmaz. Yalnızca olay üretir (`revive`, `act`, `hint`, `transfer`, `place`, `bump`...), sahne de bu olayları oynatır.

Her nesne SVG'de `obj > pose > mood > actor` katmanlarından oluşur: renk filtresi, cümleyle taşındığı yer, solma salınımı ve fiil hareketi. Bu yüzden bankın altına taşınan köpek orada da zıplayabilir. Yer değiştirirken çizim sırası da değişir: "behind" ve bankın altı yer işaretinden önce, "on" ve "under the tree" sonra çizilir.

Yeni sahneler için [sahne kılavuzuna](docs/yeni-sahne.md) bak.

**Yeni sahne eklemek:** `core/scenes.js`'e nesneleri ve fiillerini yaz, yeni kelimeleri `words.js`'e ekle, `world/scenes/` altına çizimi koy ve `index.js`'e kaydet. Sahneye özel hareketleri `styles/<id>.css`'e yaz (`index.html`'e ve `sw.js`'in `SHELL` listesine de ekle). Yeni fiilin süresini `engine/scene.js`'teki `DURATIONS`'a yaz. Testler, sahnede sözlükte olmayan bir kelime kullanılırsa uyarır.

**Çizerken önizleme:** `tools/preview.sh <sahne>` sahneyi tarayıcı açmadan tam renkli PNG olarak çizer (macOS QuickLook ile). `--marks` ayak noktalarını ve yerleri işaretler, `--place dog:barn:in` bir nesneyi bir yere koyar, `--act horse:run@1.2` hareketi 1,2. saniyede dondurur, `--hold lamp:shine` kalıcı durumu gösterir, `--crop x,y,g,y` bir bölgeye yakınlaşır. Ayrıntılar `tools/preview.js`'in başında.

**Yeni yer eklemek:** `core/scenes.js`'te `spots`'a yer işaretini ve edatlarını, `movers`'a taşınabilen nesneyi yaz. Sonra çizim dosyasının `LAYOUT`'una nesnenin ayak noktasını ve boyunu (`movers`), yerin ayak noktasını, önde mi arkada mı çizileceğini ve gerekirse küçültmeyi (`spots`) ekle. Testler, çizimde karşılığı olmayan bir yer ya da nesne kalırsa uyarır.

Kayıt IndexedDB'de `progress` anahtarında tutulur. Tek sahneli ilk sürümün kaydı (`park`) açılışta otomatik olarak yükseltilir. Taşınan nesnelerin yeri de kayıtta (`positions`) durur; evinde duranlar yazılmaz.

## Bilinçli kararlar

- **Node yok, derleme yok.** Makinede Node kurulu olmadığı için modüller tarayıcıda doğrudan çalışıyor. Tipler JSDoc + `// @ts-check` ile yazıldı. Node kurulunca Vite + TypeScript'e geçmek dosya uzantısını değiştirmek kadar kolay; FSRS için `ts-fsrs` paketine aynı arayüzle geçilebilir.
- **PixiJS yerine SVG.** 13 nesneli bir sahne için SVG yeterince hızlı ve erişilebilir. Renk her nesnenin kendi `feColorMatrix` filtresiyle kontrol ediliyor.
- **Canlı kelimeyi tekrar söylemek hafızayı değiştirmez.** Aşırı tekrarı ödüllendirmez; tekrar yalnızca solmaya başlamış kelimede sayılır.
- **Cümlede bir tek yeni kelime.** Dünya kendini anlatırken yalnızca canlı (öğrenilmiş, solmamış) isimleri kullanır. Böylece model cümlede tek yeni şey edat olur ve solan bir ismin adı cümleyle ele verilmez.
- **Boşluk doldurma yok.** Edat, sahneyi değiştirmenin aracıdır. Yanlış edat bir hata işareti değil, mantıklı bir sonuç doğurur: kedi bankın içine giremez.

## Sıradaki adımlar

1. **Gerçek telefonda denemek:** canlı sürümde ana ekrana ekleme, internetsiz açılış ve gerçek mikrofonla konuşma tanıma.
2. **Yatay telefon:** başlık, yol gösterici ve söyleme çubuğu dikeyde ~200 piksel bırakıyor; yatayda bunları sahnenin üstüne bindirmek gerekir.
3. **Akşam hikâyesi:** bilinen kelimeler + 1–2 yeni kelimeyle üretilen mikro hikâye (sunucu tarafı).
4. **Cümle tezgâhında sıfatlar:** "big", "small", "red"; nesne cümleye göre büyür ya da boyanır.
5. **Sinema** için yeni kısa filmler ve farklı zaman aralıklarına bölünen deyimleri eşleştirme.
