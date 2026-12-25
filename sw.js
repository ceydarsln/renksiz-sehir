// Renksiz Şehir service worker: uygulama internetsiz de açılsın.
//
// Strateji: önce ağ, olmazsa önbellek. İnternet varken her açılışta en yeni dosyalar gelir
// (modüller hep aynı sürümden olur); internet yokken son görülen sürüm açılır.
//
// Derleme adımı olmadığı için önbelleğe alınacak modüllerin listesi elle tutulmaz:
// kurulurken src/main.js'ten başlayıp import satırları izlenir.
/* eslint-env serviceworker */

const CACHE = 'renksiz-sehir-v6';
const ENTRY = 'src/main.js';
const SHELL = [
  './',
  'index.html',
  'styles.css',
  'styles/farm.css',
  'styles/zoo.css',
  'styles/street.css',
  'styles/school.css',
  'styles/bedroom.css',
  'styles/snow.css',
  'styles/camp.css',
  'styles/market.css',
  'styles/party.css',
  'styles/bathroom.css',
  'styles/underwater.css',
  'styles/playground.css',
  'styles/station.css',
  'styles/space.css',
  'styles/theatre.css',
  'styles/cinema.css',
  'media/party.mp4',
  'media/party.png',
  'media/party-en.vtt',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-192.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
];
/** Ağ bu kadar sürede cevap vermezse (zayıf bağlantı) önbellekteki sürüm açılır. */
const NETWORK_WAIT = 4000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(SHELL.map((url) => new Request(url, { cache: 'no-cache' })));
      for (const url of await moduleGraph(new URL(ENTRY, self.registration.scope).href)) {
        await cache.add(new Request(url, { cache: 'no-cache' }));
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key.startsWith('renksiz-sehir-') && key !== CACHE) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(networkFirst(event, req));
});

/**
 * Önce ağ; ağ yoksa ya da çok yavaşsa önbellek. Başarılı her cevap önbelleği tazeler.
 * @param {FetchEvent} event
 * @param {Request} req
 * @returns {Promise<Response>}
 */
function networkFirst(event, req) {
  // no-cache: tarayıcının HTTP önbelleği de sunucuya sorar (değişmediyse kısa bir 304 gelir).
  // Yoksa sunucu Cache-Control göndermediğinde eski bir modül gelir ve sürümler karışır
  // (yeni scenes.js mutfağı bilir, eski index.js mutfağın çizimini bilmez).
  const network = fetch(req, { cache: 'no-cache' });
  // Kopya hemen alınır (sayfa gövdeyi okumaya başlamadan); kayıt bitene kadar worker uyanık kalır.
  event.waitUntil(
    network
      .then((res) => {
        if (!res.ok) return;
        const copy = res.clone();
        return caches.open(CACHE).then((cache) => cache.put(req, copy));
      })
      .catch(() => {}),
  );
  return (async () => {
    try {
      return await Promise.race([network, timeout(NETWORK_WAIT)]);
    } catch {
      // Ağ yok ya da geç kaldı. "?dev" gibi adresler de ana sayfaya düşer (ignoreSearch).
      const cache = await caches.open(CACHE);
      const hit = (await cache.match(req, { ignoreSearch: true })) ?? (req.mode === 'navigate' ? await cache.match('./') : undefined);
      return hit ?? network; // önbellekte yoksa ağı beklemeye devam et
    }
  })();
}

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
}

/**
 * Bir modülden başlayarak bütün statik import'ları toplar.
 * Uygulamadaki her import göreli yoldur ("./x.js", "../y.js").
 * @param {string} entry  Mutlak adres
 * @returns {Promise<string[]>}
 */
async function moduleGraph(entry) {
  const seen = new Set([entry]);
  const queue = [entry];
  while (queue.length) {
    const url = /** @type {string} */ (queue.shift());
    const source = await (await fetch(url, { cache: 'no-cache' })).text();
    for (const spec of importsOf(source)) {
      const next = new URL(spec, url).href;
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return [...seen];
}

/**
 * Kaynak koddaki göreli import yolları: `import {a} from './x.js'`, `export * from '../y.js'`,
 * `import './z.js'`. Yorum satırlarındaki örnekler sayılmaz.
 * @param {string} source
 * @returns {string[]}
 */
function importsOf(source) {
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const found = [];
  const re = /(?:^|[;\s])(?:import|export)\s*(?:[\w*{}\s,$]*?\sfrom\s*)?['"](\.{1,2}\/[^'"]+)['"]/g;
  for (let m; (m = re.exec(code)); ) found.push(m[1]);
  return found;
}
