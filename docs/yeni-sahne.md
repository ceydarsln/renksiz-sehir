# Yeni sahne yazmak (yuva rehberi)

Bu rehber, aynı anda birden fazla kişinin (ya da Claude oturumunun) birbirinin işini silmeden yeni sahne eklemesi için yazıldı. Her yeni sahnenin önceden açılmış bir **yuvası** var. Bir yuvanın dosyaları yalnızca o sahneye aittir; ortak dosyalara (sözlük, sahne listesi, motor, testlerin geri kalanı, index.html, sw.js, README) **dokunulmaz**.

Proje: `renksiz-sehir/`. Derleme yok, Node yok: tarayıcıda çalışan ES modülleri.

## Uygulama ne yapıyor (kısa)

Şehir gri. Öğrenci bir nesnenin İngilizce adını söyleyince (ya da yazınca) nesne renklenir ve canlanır. Bir fiil söylenince o fiili yapabilenler hareket eder. **Cümle tezgâhı** nesneleri taşır: "the cat is under the table" kediyi masanın altına yürütür. Hatırlama olasılığı (FSRS) nesnenin renk doygunluğudur; unutulan kelime solar.

**Gizli öğrenme ilkesi:** test, şık, kırmızı çarpı yok. Yanlış söylenen şeyin mantıklı ve komik bir sonucu olur (olmayan yer "cat in bench" kediyi geri sektirir). Sahne bir oyun alanıdır, sınav değil.

## Yuvanın dosyaları

`<id>` senin sahnenin kimliği (ör. `party`).

| Dosya | Ne |
|---|---|
| `src/core/slots/<id>.js` | `READY`, yeni kelimeler (`WORDS`) ve sahne kuralları (`SCENE`) |
| `src/world/scenes/<id>.js` | Çizim (`SVG`) ve cümle tezgâhı koordinatları (`LAYOUT`) |
| `styles/<id>.css` | Sahneye özel görünüş ve fiil hareketleri; her seçici `.scene-<id>` ile başlar, anahtar kare adları `<id>-` ile |
| `tests/slots/<id>.js` | Sahnenin testleri |

Bunların dışında hiçbir dosyayı değiştirme. Bir şey ortak dosyada değişiklik gerektiriyorsa yapma, raporunda söyle.

## 1. Kurallar ve kelimeler: `src/core/slots/<id>.js`

`src/core/scenes.js`'teki sahneleri örnek al (mutfak, çiftlik, okul, oda...). `SceneDef` alanları:

- `id`, `name` (Türkçe ad, yer seçicide görünür)
- `objects`: isim → bu sahnede yapabildiği fiiller. Anahtar sırası önemli değil.
- `holds`: kalıcı durumlar, ör. `{ lamp: 'shine' }` (fiil hatırlandıkça lamba yanık kalır)
- `movers`: cümleyle taşınabilen nesneler
- `spots`: yer işareti → kabul ettiği edatlar (`on`, `in`, `under`, `behind`)
- `home`: nesnenin çizildiği yerin cümlesi, ör. `{ cat: { prep: 'on', target: 'chair' } }`. Taşınamayan nesnenin de evi olabilir (atın ahırda durması gibi).
- `prepHint`: edatlar henüz duyulmamışken yol göstericinin cümlesi, ör. `'Masaya, sepete ya da çantaya dokun: kim nerede, dinle.'`

Kurallar (testler denetler):

- Her sahnede **tam 24 kelime**: isimler + fiiller = 20, artı dört edatın dördü (on, in, under, behind; her biri en az bir yerde).
- Sahne en az 4 kelimeyi önceki sahnelerden alır, en az 4 yeni kelime getirir. Tanıdık nesneler (kedi, köpek, top, elma, güneş...) yeni bağlamda farklı iş yapsın: kelime bağlamından kopar.
- Yeni kelimeler **yalnızca aşağıdaki tablodaki senin listenden** gelir (hepsini kullanmak zorunda değilsin). Başka bir kelime gerekiyorsa sözlükte zaten var olanları kullan (`src/core/lexicon/words.js`). Listende olmayan yeni bir kelime gerçekten gerekirse ekleme, raporunda öner: iki oturum aynı kelimeyi eklerse sözlük bozulur.
- Yeni kelime `make.js` yardımcılarıyla: `noun('cake', '/keɪk/', ['cakes'])`, `verb('dance', '/dɑːns/', ['dances', 'dancing', 'danced'])`. Kabul edilen bütün biçimleri (çoğul, -s, -ing, geçmiş) yaz.
- Fiillerin animasyonu olmalı; bir fiili yapabilen en az bir nesne olmalı.
- `home`'daki yer `spots`'ta olmalı; yer işaretleri taşınamaz.

### Kelime ayırma tablosu (çakışmasın diye)

| Yuva | Sahne | Yalnızca bu yuvanın ekleyebileceği yeni kelimeler |
|---|---|---|
| `party` | Doğum günü | cake, candle, balloon, present, dance, clap, blow |
| `bathroom` | Banyo | bath, soap, towel, toothbrush, mirror, bubble, wash, brush |
| `underwater` | Deniz altı | octopus, turtle, shark, whale, treasure, rock, hide |
| `playground` | Oyun parkı | slide, swing, seesaw, sandbox, puddle, play, push, throw, catch |
| `station` | Tren istasyonu | train, ticket, suitcase, man, woman, wait, wave, sit |
| `space` | Uzay | rocket, planet, astronaut, robot, alien, float, land |

Sözlükte zaten olanlar (herkes kullanabilir): `words.js`'e bak. Ör. duck, shell, crab, star, moon, kite, hat, umbrella, girl, boy, baby, teacher, cat, dog, fish, ball, apple, box, cup, table, chair, door, window, lamp, clock, book, bag, bed... Fiiller: shine, rain, grow, fly, sleep, jump, swim, dig, walk, open, drink, eat, cook, run, climb, go, stop, write, read, draw, ring, sing, cry, fall, snow, smile, burn, carry, pay.

## 2. Çizim: `src/world/scenes/<id>.js`

Örnek: `kitchen.js`, `farm.js`, `zoo.js`, `bedroom.js`. Kısaca:

```js
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';   // güneş, bulut, ağaç, kedi, köpek, kuş, top, elma, balık...
const BACKGROUND = `...`;
const ART = { sun: `...`, cat: `<g transform="...">${PARK.cat}</g>`, ... };   // anahtar sırası = çizim sırası (alttan üste)
export const SVG = buildSceneSvg({ id: '<id>', label: '<Türkçe ad>', background: BACKGROUND, art: ART });
export const LAYOUT = { movers: { ... }, spots: { ... }, durations: { 'act-dance': 2400 } };
```

- 1000×600 görünüm kutusu; düz renkli, yuvarlak hatlı, çocuklara uygun çizim. Tam renkli çiz; motor her nesneyi kendi filtresiyle grileştirir ve renklendirir.
- Park sanatını yeniden kullan: aynı kedi/köpek yeni yerde görünsün, öğrenci tanısın.
- Sözcük olan İngilizce harf/yazı çizme (soyut işaretler olur).
- Her nesne kolay dokunulsun: en az ~50×50 birim; ince/küçük şeylere saydam `<circle class="hit" .../>`.
- Bir fiil sırasında görünen parçalar (notalar, gözyaşı, köpük...) varsayılan olarak görünmez olsun (`.scene-<id> .parca { opacity: 0 }`) ve `pointer-events="none"` taşısın.
- Telefonda dikey ekranda sahne yüksekliği doldurur, yana kayar; genişliğin yarısı görünür. İlginç şeyleri genişliğe yay.

**LAYOUT:**

- `movers`: her taşınan için `{ foot: [x, y], h }`. Çiziminin alt-orta noktası ve çizilmiş yüksekliği.
- `spots`: `spots`'taki her `"<yer>:<edat>"` için tam bir giriş (fazlası yok): `{ at: [x, y], z: 'front'|'back', maxH?, scale?, spread? }`.
  - Yerleşim: `translate(at) scale(s) translate(-foot)`, `s = scale ?? min(1, maxH / h)`.
  - `z: 'back'`: taşınan, yer işaretinden önce çizilir, onun arkasında kalır (tencerenin içi, çitin arkası, masanın altı). `'front'`: hemen sonra çizilir (masanın üstü).
  - "in" + `back` ise yer işaretinde gerçek bir açıklık olmalı (`fill-rule="evenodd"` ya da yalnızca çerçeve), yoksa taşınan tamamen kaybolur.
  - Varınca motor `.obj`'ye `data-at="<yer>:<edat>"` koyar; özel görünüm için kullan (ör. suya yarı batma: `.scene-<id> .obj[data-at='pool:in'] .mood { clip-path: inset(0 0 40% 0); }`).
- **Sıralar:** aynı yere birden çok nesne yan yana dizilir. Sıra 0 `at`'ta, sıra 1 `at.x - adım`, sıra 2 `at.x + adım`, sıra 3 `at.x - 2·adım`...; `adım = (spread ?? 90) · max(s, 0.6)`. Evi o yerde olanlar sırayı önce alır: önce `movers` listesindeki sırayla, sonra taşınamayan `home` anahtarları. **Evdeki nesnenin çizildiği ayak noktası kendi sırasının konumu olmalı** (sıra 0 → `foot === at`; ikinci ev sakini `at.x - adım`'da).
- `durations`: yeni fiillerin süresi (`'act-<fiil>'` → ms). Var olan fiillerin süreleri `src/world/engine/scene.js`'teki `DURATIONS`'ta (ör. jump 1500, fly 3300, eat 2200, run 2400, open 1300); sahnede farklı süre gerekmiyorsa yazma.

## 3. Hareketler: `styles/<id>.css`

- Fiil çalınca motor `.obj`'ye süresi boyunca `act-<fiil>` sınıfını ekler, sonra kaldırır. Animasyon o sürede bitip dinlenme hâline dönmeli.
- `holds`'taki nesnede fiil hatırlandıkça `data-hold="<fiil>"` kalır: `.scene-<id> #obj-lamp[data-hold='shine'] { ... }`.
- Genel hazır hareketler (`styles.css`, "Fiil hareketleri"): jump, sleep (`.eyes-open`, `.eyes-closed`, `.zzz` parçalarıyla), shine (`.rays` döner, parlar), grow, open (`.closed` / `.opened` parçalarıyla), rain (`.drops`), dig (`.sand`), walk (`.legs`). Diğer bütün fiiller sahneye özel: kendin yaz.
- Katmanlar: `.obj > .pose > .mood > .actor`. Animasyonu `.actor`'a ya da onun içindeki parçalara uygula; `.pose`'a dokunma (yerleşim onda).

## 4. Testler: `tests/slots/<id>.js`

`tests/specs.js`'in sonundaki sahne testlerini örnek al (çiftlik, okul, oda...). En az şunlar:

- Bir fiil, onu yapabilen bütün nesneleri birlikte oynatır.
- Bir yere dokununca dünya kendini cümleyle anlatır (evdeki nesneler).
- Bir yerleşim cümlesi nesneyi taşır (`viewOf(...).positions`), olmayan yer geri sektirir.
- Varsa kalıcı durum (`viewOf(...).holds`).
- Yeni kelimelerin biçimleri eşleşir (`matchWords`).

```js
import { eq, ok, test } from '../harness.js';
import { createState, sayWords, tapObject, viewOf } from '../../src/core/learner/state.js';
import { matchWords } from '../../src/core/lexicon/matcher.js';
```

## 5. Denetleme

Komutlar proje klasöründen (`renksiz-sehir/`):

```bash
J=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
$J -m tests/cli.js -- <id>          # READY false iken sahneni katarak bütün testler
$J -m tests/cli.js                  # READY true yaptıktan sonra, adsız
export PREVIEW_OUT=/tmp/klasorun    # kendi çıktı klasörün
tools/preview.sh <id>                          # tam renkli PNG; Read ile aç
tools/preview.sh <id> --marks                  # kırmızı: ayak + yükseklik, mavi: yerler
tools/preview.sh <id> --place cat:table:on:1   # bir taşınan bir yerde (sıra 1)
tools/preview.sh <id> --act cat:jump@0.6       # hareketin 0,6. saniyesinde dondurulmuş
tools/preview.sh <id> --hold lamp:shine        # kalıcı durum
tools/preview.sh <id> --crop 600,300,300,180   # bölgeye yakınlaş
```

Seçenekler birleştirilebilir ve tekrarlanabilir (çakışmayan birkaç `--place` aynı resimde). Bitirmeden önce bak: bütün sahne, `--marks`, **her taşınan her yerde**, her fiil hareketin ortasında 2–3 anda, her kalıcı durum. Yanlış görüneni düzelt.

- Tarayıcıda denemek için (sunucu açıksa): `http://localhost:5178/?slot=<id>`. Kendin sunucu başlatma: başka oturumlarla aynı portu kullanır.
- Testlerde başka bir yuvanın adı geçen bir hata görürsen o senin değil; dokunma.

## 6. Bitirmek

1. Bütün testler `-- <id>` ile geçiyor, önizlemeler kontrol edildi.
2. `READY = true` yap, `$J -m tests/cli.js` (adsız) yine geçsin.
3. Kısa rapor: ne çizdin, her fiilin fikri, kurallarda ne işe yaramadı ve ne yaptın, bütün sahnenin ve bir yerleşimin PNG yolu.
