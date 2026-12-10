// Ngày riêng của người dùng (sinh nhật, kỷ niệm theo dương lịch; giỗ theo âm lịch).
// Dùng chung cho trang web và script gửi nhắc (tools/nhac).
import * as A from './amlich.js';

export const MOC_NHAC = [7, 3, 1];

// Ngày dương của ngày âm d/m trong năm âm y; tháng thiếu không có ngày 30 thì lấy ngày 29.
function duongCuaNgayAm(d, m, y) {
  let kq = A.duongTuAm(d, m, y, false);
  if (kq && d === 30) {
    const am = A.amLich(...kq);
    if (am.ngay !== 30) kq = A.duongTuAm(29, m, y, false);
  }
  return kq;
}

function duongCuaNgayDuong(d, m, y) {
  const n = A.soNgayTrongThang(m, y);
  return [Math.min(d, n), m, y];
}

// Các lần diễn ra của sự kiện có ngày dương nằm trong năm dương y.
export function lanTrongNam(sk, y) {
  const ds = [];
  if (sk.loai === 'am') {
    for (const ly of [y - 1, y]) {
      const kq = duongCuaNgayAm(sk.ngay, sk.thang, ly);
      if (kq && kq[2] === y) ds.push({ d: kq[0], m: kq[1], y: kq[2], namAm: ly });
    }
  } else {
    const [d, m] = duongCuaNgayDuong(sk.ngay, sk.thang, y);
    ds.push({ d, m, y });
  }
  return ds;
}

// Lần diễn ra kế tiếp tính từ ngày dương (d, m, y), kể cả chính ngày đó.
export function lanToi(sk, d, m, y) {
  const tu = A.jdFromDate(d, m, y);
  const cand = [];
  if (sk.loai === 'am') {
    const ly = A.amLich(d, m, y).nam;
    for (const n of [ly, ly + 1]) {
      const kq = duongCuaNgayAm(sk.ngay, sk.thang, n);
      if (kq) cand.push({ kq, namAm: n });
    }
  } else {
    for (const n of [y, y + 1]) cand.push({ kq: duongCuaNgayDuong(sk.ngay, sk.thang, n) });
  }
  for (const c of cand) {
    const jd = A.jdFromDate(...c.kq);
    if (jd >= tu) return { d: c.kq[0], m: c.kq[1], y: c.kq[2], conLai: jd - tu, namAm: c.namAm };
  }
  return null;
}

// Lần thứ mấy (kỷ niệm / tuổi / giỗ thứ) nếu biết năm gốc.
export function lanThu(sk, lan) {
  if (!sk.namGoc) return null;
  const n = (sk.loai === 'am' ? lan.namAm : lan.y) - sk.namGoc;
  return n > 0 ? n : null;
}

export function moTaNgay(sk) {
  return sk.loai === 'am' ? `${sk.ngay}/${sk.thang} âm lịch` : `${sk.ngay}/${sk.thang} dương lịch`;
}

export function noiDungNhac(sk, lan) {
  const thu = lanThu(sk, lan);
  const ten = thu ? `${sk.ten} (lần thứ ${thu})` : sk.ten;
  const ngay = `${String(lan.d).padStart(2, '0')}/${String(lan.m).padStart(2, '0')}/${lan.y}`;
  const am = sk.loai === 'am' ? ` – ${sk.ngay}/${sk.thang} âm lịch` : '';
  return {
    tieuDe: lan.conLai === 1 ? `Ngày mai: ${sk.ten}` : `Còn ${lan.conLai} ngày: ${sk.ten}`,
    noiDung: `${ten} vào ${ngay}${am}.${sk.ghiChu ? ' ' + sk.ghiChu : ''}`,
  };
}
