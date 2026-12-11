// 오프라인 저장: 앱 화면은 인터넷이 잠깐 끊겨도 열림 (사진 올리기·결과는 인터넷 필요)
// 페이지를 고치면 VERSION 숫자를 올려야 폰에 새 파일이 들어감.
const VERSION = 'spec-relay-v4';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;   // 우체통(Supabase) 요청은 건드리지 않음
  if (req.mode === 'navigate') { e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put('index.html', c)); return r }).catch(() => caches.match('index.html'))); return }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});