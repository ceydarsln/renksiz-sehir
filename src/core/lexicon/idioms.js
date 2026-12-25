// @ts-check
// Kalıplar tek karttır. "keys" afişi aydınlatan tanıdık sözcüklerdir.
// Her durumun kendi İngilizce repliği var. İkinci karşılaşmada bağlam değişir.
export const PLAYS = [
  {
    id: 'rain', title: 'Gökten ne yağıyor?', phrase: "It's raining cats and dogs!",
    forms: ['it is raining cats and dogs', 'raining cats and dogs'],
    keys: ['rain', 'cat', 'dog'], color: '#acdce6',
    literal: 'Gökten kediler ve köpekler yağıyor!',
    meaning: 'Bardaktan boşanırcasına yağmur yağıyor.',
    example: "Take an umbrella. It's raining cats and dogs!",
    situations: [
      ['Dışarıda göz gözü görmüyor. Arkadaşın şemsiyesiz çıkmak üzere. Yağmuru nasıl anlatırsın?', "Don't go out! It's raining cats and dogs!"],
      ['Maç sağanak yüzünden ertelendi. Telefonda sana havayı soruyorlar. Ne dersin?', "We can't play today. It's raining cats and dogs!"],
    ],
    aside: 'Şemsiye lazım, ortalık su içinde!', scene: 'Bir çocuk şemsiyesini açmış, sağanak yağmur altında duruyor.',
  },
  {
    id: 'cake', title: 'Bir dilim pasta', phrase: 'A piece of cake',
    forms: ["it's a piece of cake", 'it is a piece of cake', 'piece of cake', 'it was a piece of cake'],
    keys: ['cake'], color: '#f8ceab',
    literal: 'Tabakta bir dilim çilekli pasta var.',
    meaning: 'Çocuk oyuncağı. Yapması çok kolay.',
    example: 'That puzzle was a piece of cake.',
    situations: [
      ['Zor sandığın sınavı beş dakikada bitirdin. “Nasıl geçti?” diye soran arkadaşına ne dersin?', 'The test was a piece of cake!'],
      ['Bisikletini tek başına tamir ettin. Kardeşin zor olup olmadığını soruyor. Ne dersin?', 'Fixing my bike was a piece of cake.'],
    ],
    aside: 'Bir saniyede çözdüm! Ne kadar kolaydı.', scene: 'Bir çocuk yapbozun son parçasını kolayca yerine koyuyor.',
  },
  {
    id: 'pigs', title: 'Kanatlı domuzlar', phrase: 'When pigs fly!',
    forms: ['when pigs can fly'], keys: ['pig', 'fly'], color: '#c5deef',
    literal: 'Domuzlar kanat takmış, bulutların üzerinde uçuyor.',
    meaning: 'Ancak rüyanda! Olmayacağını düşündüğün bir şey için söylenir.',
    example: "He'll give up chocolate when pigs fly!",
    situations: [
      ['Kardeşin tüm yıl senin yerine odanı toplayacağını söylüyor. Hiç inanmadın. Şakayla ne dersin?', "You'll clean my room? When pigs fly!"],
      ['Arkadaşın yarın okulda ödevlerin sonsuza dek kaldırılacağını söylüyor. Ne dersin?', 'No more homework? When pigs fly!'],
    ],
    aside: 'Buna inanmam için bir mucize gerek!', scene: 'Çocuk şaşkınlıkla bakıyor, hayalindeki uçan domuzun üstünde çarpı beliriyor.',
  },
  {
    id: 'horses', title: 'Aceleci atlar', phrase: 'Hold your horses!',
    forms: ['hold your horses please'], keys: ['horse'], color: '#f4db97',
    literal: 'Atları dizginlerinden tut!',
    meaning: 'Acele etme, biraz bekle!',
    example: "Hold your horses! We're not ready yet.",
    situations: [
      ['Arkadaşın mumları yakmadan pastayı kesmek istiyor. Onu durdurmak için ne dersin?', "Hold your horses! Let's light the candles first."],
      ['Grup fotoğrafı çekilecek ama herkes henüz yerini almadı. Fotoğrafçıya ne dersin?', "Hold your horses! We're missing someone."],
    ],
    aside: 'Bir dakika! Daha hazır değiliz.', scene: 'Çocuk elini kaldırarak aceleyle koşan arkadaşına durmasını işaret ediyor.',
  },
  {
    id: 'bag', title: 'Çantadaki sır', phrase: 'Let the cat out of the bag',
    forms: ['you let the cat out of the bag', 'i let the cat out of the bag'],
    keys: ['cat', 'bag'], color: '#c4e0c9',
    literal: 'Çantanın ağzı açıldı, kedi dışarı fırladı!',
    meaning: 'Ağzından kaçırmak, bir sırrı istemeden söylemek.',
    example: 'Sam let the cat out of the bag about the party.',
    situations: [
      ['Doğum günü sürprizini ağzından kaçırdın. Yaptığını hangi deyimle anlatırsın?', 'Oops! I let the cat out of the bag.'],
      ['Arkadaşın gizli hediyeyi sahibine söyledi. Ona hangi deyimle takılırsın?', 'You let the cat out of the bag!'],
    ],
    aside: 'Eyvah, sürprizi öğrendi!', scene: 'Hediye paketini gören çocuk şaşırıyor, arkadaşı ağzını eliyle kapatıyor.',
  },
  {
    id: 'elephant', title: 'Odadaki misafir', phrase: 'The elephant in the room',
    forms: ['an elephant in the room', 'elephant in the room'], keys: ['elephant', 'in'], color: '#ddd0ec',
    literal: 'Odanın tam ortasında kocaman bir fil duruyor.',
    meaning: 'Herkesin bildiği ama kimsenin konuşmak istemediği sorun.',
    example: "Let's talk about the elephant in the room.",
    situations: [
      ['Takım son beş maçı kaybetti. Toplantıda herkes sadece yeni formaları konuşuyor. Görmezden gelinen sorun için hangi deyim kullanılır?', 'Our losing streak is the elephant in the room.'],
      ['Gezinin bütçesi yok ama herkes otel seçiyor. Kimsenin açmadığı para konusunu hangi deyimle anlatırsın?', 'Money is the elephant in the room.'],
    ],
    aside: 'Hepimiz fark ettik ama kimse konuyu açmıyor.', scene: 'İki çocuk aralarındaki kırık vazoyu görmezden gelip başka yöne bakıyor.',
  },
];
export const idiomKey = (id) => 'idiom.' + id;
