// @ts-check
// Okul sahnesi: bir sınıf. Parktan tanıdık elma, top ve balık burada sıranın üstünde,
// sıranın altında ve akvaryumda karşına çıkar. Uygulamanın ilk yetişkini öğretmen:
// tahtaya yazar, kitap okur, şarkı söyler. Yeni yer işaretleri: sıra, sandalye, çanta, kapı.
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

const ART = {
  // Yeşil yazı tahtası, tebeşir rafıyla.
  board: `
    <rect x="430" y="78" width="310" height="194" rx="8" fill="#B07A4F"/>
    <rect x="440" y="88" width="290" height="174" rx="4" fill="#2E6B4F"/>
    <g fill="none" stroke="#3F8062" stroke-width="10" stroke-linecap="round" opacity=".55">
      <path d="M470 130 q40 -16 80 4"/><path d="M600 120 q30 10 70 -6"/><path d="M500 220 q50 14 100 -4"/>
    </g>
    <rect x="424" y="270" width="322" height="10" rx="4" fill="#9C6B43"/>
    <rect x="466" y="264" width="18" height="6" rx="2.5" fill="#FFFFFF"/>
    <rect x="490" y="264" width="14" height="6" rx="2.5" fill="#FFF59D"/>
    <rect x="520" y="259" width="34" height="11" rx="2.5" fill="#6D4C41"/>
    <rect x="520" y="266" width="34" height="4" rx="1.5" fill="#CFD8DC"/>`,

  // Pencere: mutfaktaki gibi kanatları yana açılır; açık kalabilir.
  window: `
    <g class="closed" pointer-events="none">
      <rect x="266" y="106" width="108" height="158" fill="#E1F5FE" opacity=".35"/>
      <path d="M276 136 l22 -14 M330 136 l22 -14" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".85"/>
      <rect x="314" y="106" width="12" height="158" fill="#B07A4F"/>
    </g>
    <g class="opened" pointer-events="none">
      <polygon points="260,100 226,118 226,252 260,270" fill="#E1F5FE" stroke="#B07A4F" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="380,100 414,118 414,252 380,270" fill="#E1F5FE" stroke="#B07A4F" stroke-width="6" stroke-linejoin="round"/>
      <path d="M234 140 l14 -8 M392 140 l14 -8" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
    </g>
    <rect x="260" y="100" width="120" height="170" fill="none" stroke="#B07A4F" stroke-width="12" stroke-linejoin="round"/>
    <rect x="246" y="268" width="148" height="14" rx="4" fill="#C48A5A"/>
    <rect class="hit" x="254" y="94" width="132" height="188"/>`,

  // Duvar saati: çalarken sallanır, iki yanında çınlama çizgileri belirir, yelkovan tur atar.
  clock: `
    <g class="ring-lines" pointer-events="none" fill="none" stroke="#FFB300" stroke-width="5" stroke-linecap="round">
      <path d="M866 108 q-9 14 -4 30"/><path d="M852 98 q-14 22 -6 48"/>
      <path d="M964 108 q9 14 4 30"/><path d="M978 98 q14 22 6 48"/>
    </g>
    <g class="clock-body">
      <path d="M880 104 a14 14 0 0 1 24 -14 z" fill="#FFC107"/>
      <path d="M950 104 a14 14 0 0 0 -24 -14 z" fill="#FFC107"/>
      <rect x="912" y="88" width="6" height="12" rx="2" fill="#8D6E63"/>
      <circle cx="915" cy="86" r="5" fill="#8D6E63"/>
      <circle cx="915" cy="138" r="40" fill="#E53935"/>
      <circle cx="915" cy="138" r="32" fill="#FFFFFF"/>
      <g fill="#455A64">
        <circle cx="915" cy="112" r="2.6"/><circle cx="941" cy="138" r="2.6"/><circle cx="915" cy="164" r="2.6"/><circle cx="889" cy="138" r="2.6"/>
        <circle cx="928" cy="115.5" r="1.7"/><circle cx="937.5" cy="125" r="1.7"/><circle cx="937.5" cy="151" r="1.7"/><circle cx="928" cy="160.5" r="1.7"/>
        <circle cx="902" cy="160.5" r="1.7"/><circle cx="892.5" cy="151" r="1.7"/><circle cx="892.5" cy="125" r="1.7"/><circle cx="902" cy="115.5" r="1.7"/>
      </g>
      <path d="M915 138 L901 130" stroke="#263238" stroke-width="5" stroke-linecap="round"/>
      <path class="min-hand" d="M915 138 L929 117" stroke="#263238" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="915" cy="138" r="4" fill="#E53935"/>
    </g>`,

  // Kapı. Kapalıyken kapının paneli, açıkken yana açılmış kanat ve arkadaki koridor (koridor arka planda).
  // Kapının arkasına konan şey menteşe çizgisinde durur: kapalıyken sol yarısı, açıkken sağ yarısı kapının arkasında kalır.
  door: `
    <g class="closed">
      <rect x="52" y="196" width="106" height="244" fill="#4FA3C7"/>
      <rect x="64" y="210" width="82" height="100" rx="4" fill="#3F8FB4"/>
      <rect x="64" y="324" width="82" height="102" rx="4" fill="#3F8FB4"/>
      <circle cx="105" cy="258" r="13" fill="#FFD54F"/>
      <circle cx="105" cy="258" r="6" fill="#FFB300"/>
      <rect x="150" y="222" width="8" height="18" rx="2" fill="#2E6F8E"/>
      <rect x="150" y="398" width="8" height="18" rx="2" fill="#2E6F8E"/>
      <rect x="58" y="318" width="16" height="7" rx="3.5" fill="#FFC107"/>
      <circle cx="66" cy="321.5" r="6" fill="#FFC107"/>
    </g>
    <g class="opened" pointer-events="none">
      <polygon points="206,182 213,185 213,455 206,458" fill="#2E6F8E"/>
      <polygon points="158,196 206,182 206,458 158,440" fill="#4FA3C7"/>
      <polygon points="166,212 198,203 198,312 166,314" fill="#3F8FB4"/>
      <polygon points="166,328 198,327 198,438 166,424" fill="#3F8FB4"/>
      <ellipse cx="182" cy="259" rx="6" ry="12" fill="#FFD54F"/>
      <circle cx="200" cy="322" r="5.5" fill="#FFC107"/>
    </g>`,

  // Parktaki balık, raftaki akvaryumda. Yüzerken akvaryumda tur atar, kabarcık çıkarır.
  fish: `
    <rect class="hit" x="862" y="246" width="116" height="90"/>
    <rect x="868" y="258" width="104" height="74" rx="6" fill="#E1F5FE"/>
    <path d="M868 268 H972 V326 q0 6 -6 6 H874 q-6 0 -6 -6 Z" fill="#81D4FA"/>
    <path d="M868 320 q26 -8 52 0 t52 0 V326 q0 6 -6 6 H874 q-6 0 -6 -6 Z" fill="#F3D9A4"/>
    <g fill="#FFB74D"><circle cx="884" cy="324" r="3"/><circle cx="944" cy="323" r="3.5"/><circle cx="958" cy="325" r="2.5"/></g>
    <path d="M884 322 q-6 -12 0 -24 q6 -12 0 -22" stroke="#43A047" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M958 322 q6 -10 0 -20" stroke="#66BB6A" stroke-width="4" fill="none" stroke-linecap="round"/>
    <g class="bubbles" pointer-events="none" fill="none" stroke="#FFFFFF" stroke-width="2">
      <circle cx="950" cy="286" r="3" style="--d:0s"/><circle cx="954" cy="290" r="2" style="--d:.5s"/>
      <circle cx="946" cy="292" r="2.5" style="--d:1s"/><circle cx="952" cy="288" r="2" style="--d:1.6s"/>
    </g>
    <g class="swimmer"><g transform="translate(56 -225)">${PARK.fish}</g></g>
    <rect x="868" y="258" width="104" height="74" rx="6" fill="none" stroke="#90CAF9" stroke-width="4"/>
    <path d="M878 274 v26" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    <rect x="862" y="252" width="116" height="9" rx="3" fill="#26A69A"/>`,

  // Öğretmen: tahtaya yazar (tebeşirli kolu kalkar, tahtada A B C belirir), kitap okur, şarkı söyler.
  teacher: `
    <g class="marks" pointer-events="none" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path class="m1" d="M650 238 L659 214 L668 238 M653.6 229 H664.4"/>
      <path class="m2" d="M679 238 V214 H686 Q692.5 214 692.5 220 Q692.5 226 686 226 H679 M686 226 Q694 226 694 232 Q694 238 686 238 H679"/>
      <path class="m3" d="M721 218.5 Q717 213.5 711.5 214 Q703 215.5 703 226 Q703 236.5 711.5 238 Q717 238.5 721 233.5"/>
    </g>
    <g class="notes" pointer-events="none" stroke-linecap="round">
      <g class="n1"><ellipse cx="824" cy="262" rx="6" ry="4.6" transform="rotate(-20 824 262)" fill="#E91E63"/><path d="M829.5 260 V240 q7 3 8 10" stroke="#E91E63" stroke-width="2.8" fill="none"/></g>
      <g class="n2"><ellipse cx="842" cy="246" rx="6" ry="4.6" transform="rotate(-20 842 246)" fill="#1E88E5"/><path d="M847.5 244 V224 q7 3 8 10" stroke="#1E88E5" stroke-width="2.8" fill="none"/></g>
      <g class="n3"><ellipse cx="830" cy="232" rx="5.5" ry="4.2" transform="rotate(-20 830 232)" fill="#43A047"/><ellipse cx="846" cy="228" rx="5.5" ry="4.2" transform="rotate(-20 846 228)" fill="#43A047"/><path d="M835 230 V212 L851 208 V226" stroke="#43A047" stroke-width="2.8" fill="none" stroke-linejoin="round"/></g>
    </g>
    <g class="figure">
      <g fill="#4E342E"><ellipse cx="778" cy="503" rx="13" ry="6"/><ellipse cx="803" cy="503" rx="13" ry="6"/></g>
      <g fill="#F2C29B"><rect x="773" y="430" width="11" height="70" rx="4"/><rect x="797" y="430" width="11" height="70" rx="4"/></g>
      <path d="M771 285 Q790 292 809 285 L819 291 Q822 326 814 360 L840 438 Q790 450 740 438 L766 360 Q758 326 761 291 Z" fill="#7E57C2"/>
      <path d="M766 360 Q790 367 814 360" stroke="#5E35B1" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M752 424 Q790 434 828 424" stroke="#9575CD" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g class="arm-r">
        <path d="M812 302 L822 348 L824 392" stroke="#F2C29B" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="824" cy="396" r="7" fill="#F2C29B"/>
        <path d="M803 298 Q812 288 822 296 L826 316 Q816 322 806 316 Z" fill="#6A45B0"/>
      </g>
      <rect x="783" y="268" width="14" height="22" rx="5" fill="#F2C29B"/>
      <path d="M774 287 q8 12 16 3 q8 9 16 -3 q-16 6 -32 0z" fill="#FFFFFF"/>
      <g class="head">
        <circle cx="790" cy="246" r="29" fill="#F2C29B"/>
        <circle cx="790" cy="211" r="13" fill="#5D4037"/>
        <path d="M760 252 Q756 214 790 216 Q824 214 820 252 Q816 236 806 230 Q792 238 774 230 Q764 238 760 252 Z" fill="#5D4037"/>
        <g fill="#5D4037"><rect x="771" y="236" width="12" height="3" rx="1.5"/><rect x="797" y="236" width="12" height="3" rx="1.5"/></g>
        <g class="pupils" fill="#1A1A1A"><circle cx="778" cy="248" r="3"/><circle cx="802" cy="248" r="3"/></g>
        <g fill="none" stroke="#37474F" stroke-width="2.4"><circle cx="778" cy="248" r="8.5"/><circle cx="802" cy="248" r="8.5"/><path d="M786.5 247 q3.5 -2.5 7 0"/></g>
        <g fill="#F48FB1" opacity=".6"><circle cx="771" cy="261" r="4.5"/><circle cx="809" cy="261" r="4.5"/></g>
        <path class="mouth-smile" d="M783 262 q7 6 14 0" stroke="#8D3B2B" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <ellipse class="mouth-open" cx="790" cy="264" rx="4.5" ry="5.5" fill="#8D3B2B"/>
      </g>
      <g class="arm-l">
        <path d="M768 302 L758 348" stroke="#F2C29B" stroke-width="11" fill="none" stroke-linecap="round"/>
        <g class="fore-l">
          <path d="M758 348 L756 390" stroke="#F2C29B" stroke-width="10.5" fill="none" stroke-linecap="round"/>
          <rect x="753.5" y="396" width="5" height="15" rx="2" fill="#FFFFFF"/>
          <circle cx="756" cy="396" r="7" fill="#F2C29B"/>
        </g>
        <path d="M777 298 Q768 288 758 296 L754 316 Q764 322 774 316 Z" fill="#6A45B0"/>
      </g>
      <g class="reading" pointer-events="none">
        <path d="M768 302 L750 340 L766 364" stroke="#F2C29B" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M812 302 L830 340 L814 364" stroke="#F2C29B" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M777 298 Q768 288 758 296 L754 316 Q764 322 774 316 Z" fill="#6A45B0"/>
        <path d="M803 298 Q812 288 822 296 L826 316 Q816 322 806 316 Z" fill="#6A45B0"/>
        <path d="M790 330 L754 322 L754 368 L790 376 Z" fill="#FB8C00"/>
        <path d="M790 330 L826 322 L826 368 L790 376 Z" fill="#F57C00"/>
        <path d="M754 322 L790 330 L826 322 L790 326 Z" fill="#FFFFFF"/>
        <rect x="787.5" y="329" width="5" height="47" fill="#E65100"/>
        <path d="M764 340 l16 4 M764 348 l12 3 M800 344 l16 -4 M804 351 l12 -3" stroke="#FFE0B2" stroke-width="3" stroke-linecap="round"/>
        <circle cx="766" cy="366" r="7.5" fill="#F2C29B"/><circle cx="814" cy="366" r="7.5" fill="#F2C29B"/>
      </g>
    </g>`,

  // Sıranın altındaki top (parktaki top).
  ball: `<g transform="translate(40 -23)">${PARK.ball}</g>`,

  // Öğrenci sırası: tahta üst, kitaplık bölmesi, metal ayaklar.
  desk: `
    <rect x="436" y="456" width="12" height="88" rx="3" fill="#78909C"/>
    <rect x="632" y="456" width="12" height="88" rx="3" fill="#78909C"/>
    <rect x="430" y="540" width="24" height="7" rx="3" fill="#546E7A"/>
    <rect x="626" y="540" width="24" height="7" rx="3" fill="#546E7A"/>
    <rect x="428" y="430" width="224" height="30" rx="3" fill="#C98B50"/>
    <rect x="440" y="438" width="200" height="14" rx="3" fill="#A86F3C"/>
    <rect x="416" y="416" width="248" height="16" rx="5" fill="#E2A86C"/>
    <rect x="416" y="416" width="248" height="5" rx="2.5" fill="#F0C08E"/>`,

  // Sıranın üstünde evinde iki nesne: kitap 0. sırada (yerin tam ortası), elma 1. sırada (bir adım solda).
  book: `
    <g class="left-page" pointer-events="none">
      <rect x="489" y="360" width="48" height="58" rx="3" fill="#1E88E5"/>
      <rect x="492" y="362" width="45" height="54" fill="#FFFFFF"/>
      <path d="M498 374 h32 M498 382 h32 M498 390 h32 M498 398 h24" stroke="#B0BEC5" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <rect x="537" y="362" width="45" height="54" fill="#FFFFFF"/>
    <path d="M544 374 h32 M544 382 h32 M544 390 h32 M544 398 h24" stroke="#B0BEC5" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M582 362 L587 366 V418 H582 Z" fill="#FFF3E0"/>
    <g class="cover">
      <rect x="537" y="360" width="46" height="58" rx="4" fill="#1E88E5"/>
      <rect x="537" y="360" width="9" height="58" rx="3" fill="#1565C0"/>
      <path d="M565 395 C 552 386 554 374 560 374 C 563 374 565 377 565 379 C 565 377 567 374 570 374 C 576 374 578 386 565 395 Z" fill="#FFD54F"/>
      <rect x="553" y="403" width="24" height="5" rx="2.5" fill="#BBDEFB"/>
    </g>`,

  apple: `<g transform="translate(498 418) scale(1.3) translate(-205 -315)">${PARK.apple}</g>`,

  // Öğrenci sandalyesi, yandan: sırtı solda, yüzü sıraya dönük.
  chair: `
    <rect x="326" y="476" width="8" height="70" rx="3" fill="#78909C"/>
    <rect x="392" y="476" width="8" height="70" rx="3" fill="#78909C"/>
    <rect x="326" y="406" width="8" height="70" rx="3" fill="#78909C"/>
    <rect x="316" y="396" width="26" height="46" rx="8" fill="#FF8A65"/>
    <rect x="320" y="468" width="86" height="12" rx="5" fill="#FF7043"/>
    <rect x="320" y="468" width="86" height="4" rx="2" fill="#FFAB91"/>`,

  // Çantadaki kalem; çizerken kıpırdar, yanında küçük bir dalgalı çizgi belirir.
  pen: `
    <circle class="hit" cx="262" cy="464" r="28"/>
    <path class="doodle" pointer-events="none" d="M257 493 q5 -10 10 0 t10 0 t10 0" fill="none" stroke="#8E44AD" stroke-width="3.5" stroke-linecap="round"/>
    <g class="pen-move"><g class="pen-body"><g transform="translate(256 496) rotate(10)">
      <path d="M0 0 L-6 -13 H6 Z" fill="#455A64"/>
      <rect x="-6.5" y="-24" width="13" height="12" rx="2" fill="#C39BD3"/>
      <rect x="-6.5" y="-56" width="13" height="34" rx="3" fill="#8E44AD"/>
      <rect x="-7" y="-65" width="14" height="13" rx="4" fill="#6C3483"/>
      <rect x="5" y="-63" width="3.5" height="20" rx="1.7" fill="#BDBDBD"/>
      <path d="M-2.5 -51 v24" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>
    </g></g></g>`,

  // Okul çantası (sırt çantası). İçindekinin alt kısmını önü kapatır, üstü açık: kalem yukarıdan görünür.
  bag: `
    <rect x="204" y="484" width="9" height="62" rx="4" fill="#B71C1C"/>
    <rect x="299" y="484" width="9" height="62" rx="4" fill="#B71C1C"/>
    <path d="M212 474 H300 V548 Q300 562 286 562 H226 Q212 562 212 548 Z" fill="#EF5350"/>
    <rect x="224" y="520" width="64" height="34" rx="8" fill="#FFCA28"/>
    <path d="M232 528 h48" stroke="#F9A825" stroke-width="3" stroke-linecap="round"/>
    <path d="M218 476 H294 V484 H218 Z" fill="#7F1D1D"/>
    <g class="flap">
      <path d="M212 474 H300 V500 Q300 512 288 512 H224 Q212 512 212 500 Z" fill="#C62828"/>
      <rect x="248" y="500" width="16" height="16" rx="3" fill="#FFD54F"/>
      <rect x="252" y="504" width="8" height="8" rx="1.5" fill="#C62828"/>
    </g>`,
};

const BACKGROUND = `
  <rect width="1000" height="600" fill="#FCEFD9"/>
  <path d="M0 14 Q250 44 500 22 T1000 18" fill="none" stroke="#A1887F" stroke-width="2"/>
  <g>
    <polygon points="24,20 44,23 32,44" fill="#F06292"/><polygon points="84,28 104,31 92,52" fill="#FFC83D"/>
    <polygon points="144,33 164,35 153,56" fill="#4DB85A"/><polygon points="204,36 224,37 214,58" fill="#2F80ED"/>
    <polygon points="264,37 284,37 274,58" fill="#FF8A3D"/><polygon points="324,35 344,35 334,56" fill="#BA68C8"/>
    <polygon points="384,32 404,31 394,52" fill="#F06292"/><polygon points="444,27 464,26 454,47" fill="#FFC83D"/>
    <polygon points="504,22 524,21 514,42" fill="#4DB85A"/><polygon points="564,17 584,16 574,37" fill="#2F80ED"/>
    <polygon points="624,14 644,13 634,34" fill="#FF8A3D"/><polygon points="684,13 704,13 694,34" fill="#BA68C8"/>
    <polygon points="744,14 764,14 754,35" fill="#F06292"/><polygon points="804,16 824,16 814,37" fill="#FFC83D"/>
    <polygon points="864,18 884,18 874,39" fill="#4DB85A"/><polygon points="924,19 944,19 934,40" fill="#2F80ED"/>
  </g>
  <g transform="rotate(-5 80 120)">
    <rect x="56" y="88" width="50" height="62" fill="#FFFFFF"/>
    <path d="M64 132 a17 17 0 0 1 34 0" fill="none" stroke="#F06292" stroke-width="5"/>
    <path d="M70 132 a11 11 0 0 1 22 0" fill="none" stroke="#FFC83D" stroke-width="5"/>
    <path d="M76 132 a5 5 0 0 1 10 0" fill="none" stroke="#4FC3F7" stroke-width="5"/>
    <circle cx="81" cy="92" r="3" fill="#E53935"/>
  </g>
  <g transform="rotate(6 140 128)">
    <rect x="116" y="98" width="48" height="58" fill="#FFFFFF"/>
    <path d="M140 145 C 120 132 124 114 134 114 C 138 114 140 118 140 121 C 140 118 142 114 146 114 C 156 114 160 132 140 145 Z" fill="#EF5350"/>
    <path d="M122 104 l8 6 l8 -6 l8 6 l8 -6" fill="none" stroke="#66BB6A" stroke-width="3" stroke-linecap="round"/>
    <circle cx="140" cy="101" r="3" fill="#1E88E5"/>
  </g>
  <rect x="0" y="362" width="1000" height="78" fill="#A9D8D2"/>
  <rect x="0" y="356" width="1000" height="9" fill="#86C2BA"/>
  <rect x="266" y="106" width="108" height="158" fill="#BFE6FF"/>
  <ellipse cx="300" cy="150" rx="22" ry="9" fill="#FFFFFF" opacity=".9"/>
  <ellipse cx="350" cy="128" rx="16" ry="6" fill="#FFFFFF" opacity=".9"/>
  <path d="M266 224 C 300 204 340 214 374 200 V264 H266Z" fill="#A6DA8E"/>
  <path d="M266 246 C 300 236 340 244 374 234 V264 H266Z" fill="#7CC36A"/>
  <rect x="52" y="196" width="106" height="246" fill="#E3ECF2"/>
  <rect x="52" y="352" width="106" height="52" fill="#C5DCE6"/>
  <path d="M52 404 H158 V442 H52 Z" fill="#CDBA9C"/>
  <path d="M52 404 H158" stroke="#B49F80" stroke-width="3"/>
  <rect x="78" y="236" width="40" height="50" rx="3" fill="#FFE082"/>
  <path d="M86 250 h24 M86 260 h24 M86 270 h16" stroke="#FFB300" stroke-width="3" stroke-linecap="round"/>
  <path d="M42 184 H168 V442 H158 V196 H52 V442 H42 Z" fill="#B07A4F"/>
  <rect x="850" y="330" width="140" height="10" rx="3" fill="#C48A5A"/>
  <rect x="856" y="340" width="128" height="102" fill="#F7D9A8"/>
  <g fill="none" stroke="#E5BE84" stroke-width="3"><rect x="864" y="348" width="112" height="40" rx="4"/><rect x="864" y="394" width="112" height="40" rx="4"/></g>
  <g fill="#A1887F"><rect x="908" y="364" width="24" height="7" rx="3.5"/><rect x="908" y="410" width="24" height="7" rx="3.5"/></g>
  <rect x="0" y="432" width="1000" height="10" fill="#C9A274"/>
  <rect x="0" y="442" width="1000" height="158" fill="#E8CB9F"/>
  <g stroke="#D7B483" stroke-width="2.5">
    <path d="M0 474 H1000 M0 512 H1000 M0 556 H1000"/>
    <path d="M120 442 V474 M470 442 V474 M820 442 V474 M290 474 V512 M660 474 V512 M60 512 V556 M420 512 V556 M900 512 V556 M230 556 V600 M600 556 V600 M960 556 V600"/>
  </g>
  <ellipse cx="510" cy="556" rx="210" ry="22" fill="#C5E1A5"/>
  <ellipse cx="510" cy="556" rx="180" ry="15" fill="none" stroke="#DCEDC8" stroke-width="4"/>`;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Sıranın üstünde evinde iki nesne: kitap 0. sırada (yerin ortası), elma 1. sırada (bir adım = 62 solda).
 * Kalem çantanın içinde (0. sıra), top sıranın altında (0. sıra).
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    book: { foot: [560, 418], h: 58 },
    pen: { foot: [262, 496], h: 64 },
    apple: { foot: [498, 418], h: 51 },
    ball: { foot: [540, 546], h: 48 },
  },
  spots: {
    'desk:on': { at: [560, 418], z: 'front', spread: 62 },
    'desk:under': { at: [540, 546], z: 'back', maxH: 60, spread: 64 },
    'chair:on': { at: [363, 470], z: 'front', maxH: 56, spread: 46 },
    'bag:in': { at: [262, 496], z: 'back', maxH: 50, spread: 30 },
    'door:behind': { at: [158, 442], z: 'back', scale: 0.8, spread: 30 },
  },
};

export const SCHOOL_SVG = buildSceneSvg({ id: 'school', label: 'Okul', background: BACKGROUND, art: ART });
