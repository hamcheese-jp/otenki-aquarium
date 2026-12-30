// おてんきアクアリウム ウェブアプリ版のサービスワーカー（おてんきプランターと同じ）
// いつもは新しいファイルを取りにいき（すぐ新しい版になる）、電波がないときだけ取っておいたものを出す。
// サーバー（GAS）や天気への問い合わせは取っておかない。
const CACHE = 'aqua-myah7x3s';
const FISH = 'aqua-fish';   // 魚の写真（fish/〇〇.json?v=版）。大きいので、版が同じなら取っておいたものを出す（通信をへらす）
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== FISH).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (/\.mp4$/.test(new URL(req.url).pathname)) return;   // 動画はブラウザにまかせる（少しずつ読む・iPhone は取りおきの返し方にきびしい。電波がないときは絵だけ）
  if (/\/(fish|tank)\/.*\.json$|\/(plant|tank|room|giant|shop)\/.*\.webp$|\/opening_\w+\.jpg$/.test(new URL(req.url).pathname)) {   // 魚・水草・流木・水槽・部屋・オープニング動画
    e.respondWith(caches.open(FISH).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.status === 200) { const copy = res.clone(); c.matchAll(req, { ignoreSearch: true }).then(() => c.delete(req, { ignoreSearch: true })).then(() => c.put(req, copy)); }   // 前の版は消す
      return res;
    }))));
    return;
  }
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
