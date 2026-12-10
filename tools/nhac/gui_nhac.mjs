// Gửi thông báo nhắc ngày riêng (trước 7, 3, 1 ngày) và đèn đỏ (trước 3, 1 ngày / đúng ngày).
// Chạy mỗi sáng bằng GitHub Actions.
//
// Biến môi trường:
//   FIREBASE_SERVICE_ACCOUNT  nội dung JSON khoá service account (bắt buộc)
//   NGAY   giả lập "hôm nay" dạng dd/mm/yyyy (không bắt buộc)
//   THU    "true" = chỉ in ra, không gửi
//   SITE_URL  link mở khi bấm thông báo
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import {
  lanToi, noiDungNhac, MOC_NHAC, kyToi, noiDungNhacDenDo, MOC_DEN_DO,
} from '../../web/js/sukien.js';

const SITE_URL = process.env.SITE_URL || 'https://lich-van-nien-vn.web.app/';
const THU = process.env.THU === 'true';

function homNayVN() {
  if (process.env.NGAY) {
    const [d, m, y] = process.env.NGAY.split('/').map(Number);
    if (d && m && y) return { d, m, y };
    throw new Error(`NGAY sai dạng dd/mm/yyyy: ${process.env.NGAY}`);
  }
  const t = new Date(Date.now() + 7 * 3600 * 1000);
  return { d: t.getUTCDate(), m: t.getUTCMonth() + 1, y: t.getUTCFullYear() };
}

const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!raw) {
  console.error('Thiếu FIREBASE_SERVICE_ACCOUNT');
  process.exit(1);
}
initializeApp({ credential: cert(JSON.parse(raw)) });
const db = getFirestore();

const hn = homNayVN();
console.log(`Hôm nay (giờ VN): ${hn.d}/${hn.m}/${hn.y}${THU ? ' – chạy thử, không gửi' : ''}`);

const [skSnap, ckSnap, tbSnap] = await Promise.all([
  db.collectionGroup('su_kien').get(),
  db.collectionGroup('chu_ky').get(),
  db.collectionGroup('thiet_bi').get(),
]);

const thietBi = new Map(); // uid -> [{ref, token}]
for (const doc of tbSnap.docs) {
  const uid = doc.ref.parent.parent.id;
  if (!thietBi.has(uid)) thietBi.set(uid, []);
  thietBi.get(uid).push({ ref: doc.ref, token: doc.get('token') });
}

const LOI_TOKEN_HONG = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
  'messaging/invalid-argument',
]);

let soNhac = 0, soGui = 0, soLoi = 0, soXoa = 0;

async function gui(uid, { tieuDe, noiDung }, tag) {
  soNhac++;
  const tbs = (thietBi.get(uid) || []).filter((t) => !t.daXoa);
  if (THU) {
    console.log(`[thử] ${tieuDe} | ${noiDung} | ${tbs.length} thiết bị`);
    return;
  }
  if (!tbs.length) return;
  const res = await getMessaging().sendEachForMulticast({
    tokens: tbs.map((t) => t.token),
    notification: { title: tieuDe, body: noiDung },
    webpush: {
      notification: { icon: '/icon-192.png', badge: '/icon-192.png', tag },
      fcmOptions: { link: SITE_URL },
    },
  });
  soGui += res.successCount;
  for (let i = 0; i < res.responses.length; i++) {
    const r = res.responses[i];
    if (r.success) continue;
    soLoi++;
    if (LOI_TOKEN_HONG.has(r.error?.code)) {
      await tbs[i].ref.delete();
      tbs[i].daXoa = true;
      soXoa++;
    } else {
      console.warn('Lỗi gửi:', r.error?.code, r.error?.message);
    }
  }
}

for (const doc of skSnap.docs) {
  const sk = doc.data();
  const lan = lanToi(sk, hn.d, hn.m, hn.y);
  if (!lan) continue;
  const moc = Array.isArray(sk.nhac) ? sk.nhac : MOC_NHAC;
  if (!moc.includes(lan.conLai)) continue;
  await gui(doc.ref.parent.parent.id, noiDungNhac(sk, lan), `${doc.id}-${lan.conLai}`);
}

// Đèn đỏ: users/{uid}/chu_ky/den_do
for (const doc of ckSnap.docs) {
  if (doc.id !== 'den_do') continue;
  const ck = doc.data();
  if (!(ck.chuKy >= 15 && ck.soNgay >= 1)) continue;
  const ky = kyToi(ck, hn.d, hn.m, hn.y);
  const moc = Array.isArray(ck.nhac) ? ck.nhac : MOC_DEN_DO;
  if (!moc.includes(ky.conLai)) continue;
  await gui(doc.ref.parent.parent.id, noiDungNhacDenDo(ck, ky), `den-do-${ky.conLai}`);
}

console.log(`Ngày riêng: ${skSnap.size}, đèn đỏ: ${ckSnap.size}, thiết bị: ${tbSnap.size}, đến mốc nhắc: ${soNhac}, đã gửi: ${soGui}, lỗi: ${soLoi}, xoá token hỏng: ${soXoa}`);
