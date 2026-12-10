// Firebase: đăng nhập Google, ngày riêng trên Firestore, token thông báo đẩy (FCM).
// Nạp động từ app.js để lịch vẫn chạy khi không tải được SDK.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut,
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js';
import {
  getFirestore, collection, doc, addDoc, setDoc, deleteDoc, onSnapshot, serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
import {
  getMessaging, getToken, isSupported, onMessage,
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-messaging.js';
import { FIREBASE_CONFIG } from './firebase-config.js';

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);
auth.languageCode = 'vi';

export function theoDoiNguoiDung(cb) {
  return onAuthStateChanged(auth, cb);
}

export async function dangNhap() {
  const provider = new GoogleAuthProvider();
  const standalone = window.matchMedia('(display-mode: standalone)').matches;
  if (standalone) return signInWithRedirect(auth, provider);
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
      return signInWithRedirect(auth, provider);
    }
    throw e;
  }
}

export const dangXuat = () => signOut(auth);

const suKienCol = (uid) => collection(db, 'users', uid, 'su_kien');

export function theoDoiSuKien(uid, cb, loi) {
  return onSnapshot(suKienCol(uid), (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }, loi);
}

export async function luuSuKien(uid, sk) {
  const { id, ...du } = sk;
  const data = { ...du, capNhat: serverTimestamp() };
  if (id) await setDoc(doc(db, 'users', uid, 'su_kien', id), data);
  else await addDoc(suKienCol(uid), data);
}

export const xoaSuKien = (uid, id) => deleteDoc(doc(db, 'users', uid, 'su_kien', id));

// Đèn đỏ: mỗi người một bản ghi trong users/{uid}/chu_ky.
const chuKyCol = (uid) => collection(db, 'users', uid, 'chu_ky');

export function theoDoiDenDo(uid, cb, loi) {
  return onSnapshot(chuKyCol(uid), (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), loi);
}

export async function luuDenDo(uid, ck) {
  const { id, ...du } = ck;
  const data = { ...du, capNhat: serverTimestamp() };
  if (id) await setDoc(doc(db, 'users', uid, 'chu_ky', id), data);
  else await addDoc(chuKyCol(uid), data);
}

export const xoaDenDo = (uid, id) => deleteDoc(doc(db, 'users', uid, 'chu_ky', id));

async function bamToken(token) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}

export async function hoTroThongBao() {
  return 'Notification' in window && 'serviceWorker' in navigator && (await isSupported());
}

// Xin quyền, lấy token FCM và lưu vào users/{uid}/thiet_bi.
export async function batThongBao(uid) {
  if (!(await hoTroThongBao())) {
    throw new Error('Trình duyệt này chưa hỗ trợ thông báo đẩy. Trên iPhone: mở bằng Safari → Chia sẻ → Thêm vào MH chính, rồi mở app từ màn hình chính.');
  }
  const quyen = await Notification.requestPermission();
  if (quyen !== 'granted') throw new Error('Bạn chưa cho phép thông báo. Hãy bật lại trong cài đặt trang của trình duyệt.');
  const reg = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
  await navigator.serviceWorker.ready;
  const token = await getToken(getMessaging(app), { serviceWorkerRegistration: reg });
  if (!token) throw new Error('Không lấy được mã thiết bị để gửi thông báo.');
  const ua = navigator.userAgent;
  const thietBi = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : 'Khác';
  await setDoc(doc(db, 'users', uid, 'thiet_bi', await bamToken(token)), {
    token, thietBi, capNhat: serverTimestamp(),
  });
  return token;
}

export async function nhanThongBaoKhiMo(cb) {
  if (!(await hoTroThongBao())) return;
  onMessage(getMessaging(app), (p) => cb(p.notification || {}));
}
