// KNUS 서비스 워커 — 앱 화면·데이터는 네트워크 우선, 실패 시 캐시. 3D 모델(.glb)·Supabase 요청은 캐시하지 않는다.
const C = 'knus-v2';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(['./', './index.html', './manifest.webmanifest']).catch(() => {}))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\.(glb|mp4|onnx|wasm)$/i.test(u.pathname) || u.pathname.includes('/admin/')) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok && r.status === 200) { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request).then((m) => m || caches.match('./index.html'))));
});
