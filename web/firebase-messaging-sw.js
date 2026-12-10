// Service worker: (1) lưu trang để lần sau mở ngay, (2) nhận thông báo đẩy khi app đang đóng.
const PHIEN_BAN = 'dev'; // tools/build.mjs thay bằng mã băm mỗi lần build
const KHO = `lvn-${PHIEN_BAN}`;
const VO = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon.svg'];

try {
  importScripts('https://www.gstatic.com/firebasejs/13.5.0/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/13.5.0/firebase-messaging-compat.js');
  firebase.initializeApp({
    apiKey: 'AIzaSyBkkU9_qHaplIsrs_GGf0nh6pIXesmtFEQ',
    authDomain: 'lich-van-nien-vn.firebaseapp.com',
    projectId: 'lich-van-nien-vn',
    storageBucket: 'lich-van-nien-vn.firebasestorage.app',
    messagingSenderId: '690463501620',
    appId: '1:690463501620:web:1b777f3bd2218b26054961',
  });
  // Tin có phần notification được SDK tự hiện; bấm vào mở link trong fcmOptions.link.
  firebase.messaging();
} catch (e) {
  // Không tải được SDK (mất mạng lúc cài): vẫn giữ phần lưu trang.
}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(KHO).then((c) => c.addAll(VO)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('lvn-') && k !== KHO).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Hiện bản đã lưu ngay, tải bản mới phía sau cho lần mở sau.
async function luuTruocTaiSau(e, khoa) {
  const kho = await caches.open(KHO);
  const daLuu = await kho.match(khoa, { ignoreSearch: true });
  const mang = fetch(e.request).then((r) => {
    if (r.ok) kho.put(khoa, r.clone());
    return r;
  });
  if (daLuu) {
    e.waitUntil(mang.catch(() => {}));
    return daLuu;
  }
  return mang;
}

async function luuMai(e) {
  const kho = await caches.open(KHO);
  const daLuu = await kho.match(e.request);
  if (daLuu) return daLuu;
  const r = await fetch(e.request);
  if (r.ok) kho.put(e.request, r.clone());
  return r;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/__/')) return;
  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(luuMai(e)); // tên có mã băm, không bao giờ đổi nội dung
  } else if (req.mode === 'navigate') {
    e.respondWith(luuTruocTaiSau(e, '/'));
  } else if (VO.includes(url.pathname)) {
    e.respondWith(luuTruocTaiSau(e, url.pathname));
  }
});
