// Thông tin năm: can chi, nạp âm, cửu tinh, tuổi phạm thái tuế, tam tai, tuổi hợp, phi tinh, la bàn 24 sơn.
import * as A from './amlich.js';
import { THAN, NIEN_THAN } from './nien_than_data.js';

export const CON_GIAP = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];

export const SAO_CUU = [
  null,
  { ten: 'Nhất Bạch', y: 'Tham Lang – quý nhân, đào hoa', muc: 3 },
  { ten: 'Nhị Hắc', y: 'Cự Môn – bệnh phù', muc: 1 },
  { ten: 'Tam Bích', y: 'Lộc Tồn – thị phi, tranh chấp', muc: 1 },
  { ten: 'Tứ Lục', y: 'Văn Khúc – văn xương, học hành', muc: 3 },
  { ten: 'Ngũ Hoàng', y: 'Liêm Trinh – tai họa, đại hung', muc: 0 },
  { ten: 'Lục Bạch', y: 'Vũ Khúc – quyền lực, thăng tiến', muc: 3 },
  { ten: 'Thất Xích', y: 'Phá Quân – hao tổn, trộm cắp', muc: 1 },
  { ten: 'Bát Bạch', y: 'Tả Phù – tài lộc, điền sản', muc: 3 },
  { ten: 'Cửu Tử', y: 'Hữu Bật – hỷ sự, danh tiếng', muc: 3 },
];

// Thứ tự bay của phi tinh (Lạc Thư thuận).
const DUONG_BAY = ['Trung', 'Càn', 'Đoài', 'Cấn', 'Ly', 'Khảm', 'Khôn', 'Chấn', 'Tốn'];
// 8 cung theo hướng (độ, Bắc = 0, theo chiều kim đồng hồ).
export const CUNG = [
  { ten: 'Khảm', huong: 'Bắc', goc: 0 }, { ten: 'Cấn', huong: 'Đông Bắc', goc: 45 },
  { ten: 'Chấn', huong: 'Đông', goc: 90 }, { ten: 'Tốn', huong: 'Đông Nam', goc: 135 },
  { ten: 'Ly', huong: 'Nam', goc: 180 }, { ten: 'Khôn', huong: 'Tây Nam', goc: 225 },
  { ten: 'Đoài', huong: 'Tây', goc: 270 }, { ten: 'Càn', huong: 'Tây Bắc', goc: 315 },
];
// 24 sơn bắt đầu từ Nhâm (345°). chi = chỉ số địa chi nếu sơn là chi, can = chỉ số thiên can nếu là can.
const TEN_SON = ['Nhâm', 'Tý', 'Quý', 'Sửu', 'Cấn', 'Dần', 'Giáp', 'Mão', 'Ất', 'Thìn', 'Tốn', 'Tị',
  'Bính', 'Ngọ', 'Đinh', 'Mùi', 'Khôn', 'Thân', 'Canh', 'Dậu', 'Tân', 'Tuất', 'Càn', 'Hợi'];

const TAM_HOP = [[8, 0, 4], [5, 9, 1], [2, 6, 10], [11, 3, 7]];
const NAM_TAM_TAI = [[2, 3, 4], [11, 0, 1], [8, 9, 10], [5, 6, 7]];
const LUC_PHA = { 0: 9, 9: 0, 1: 4, 4: 1, 2: 11, 11: 2, 3: 6, 6: 3, 5: 8, 8: 5, 7: 10, 10: 7 };
const HINH = { 0: [3], 3: [0], 2: [5, 8], 5: [2, 8], 8: [2, 5], 1: [10, 7], 10: [1, 7], 7: [1, 10], 4: [4], 6: [6], 9: [9], 11: [11] };

const nhomTamHop = (z) => TAM_HOP.findIndex((g) => g.includes(z));
export const xung = (z) => (z + 6) % 12;
export const lucHop = (z) => (13 - z) % 12;
export const lucHai = (z) => (19 - z) % 12;

export const saoCuuTinhNam = (y) => {
  const s = (((2027 - y) % 9) + 9) % 9;
  return s === 0 ? 9 : s;
};

export function phiTinh(saoGiua) {
  const kq = {};
  DUONG_BAY.forEach((cung, i) => { kq[cung] = ((saoGiua - 1 + i) % 9) + 1; });
  return kq;
}

function ngayTet(y) {
  for (let jd = A.jdFromDate(19, 1, y); jd <= A.jdFromDate(22, 2, y); jd++) {
    const [d, m, yy] = A.jdToDate(jd);
    const am = A.amLich(d, m, yy);
    if (am.ngay === 1 && am.thang === 1) return [d, m, yy];
  }
  return null;
}

function phamThaiTue(z) {
  const thuTu = ['Trực', 'Xung', 'Hình', 'Phá', 'Hại'];
  const map = new Map();
  const them = (chi, loai) => {
    if (!map.has(chi)) map.set(chi, []);
    if (!map.get(chi).includes(loai)) map.get(chi).push(loai);
  };
  them(z, 'Trực');
  them(xung(z), 'Xung');
  for (const h of HINH[z]) if (h !== z) them(h, 'Hình');
  them(LUC_PHA[z], 'Phá');
  them(lucHai(z), 'Hại');
  return [...map.entries()]
    .map(([chi, loai]) => ({ chi, loai: loai.sort((a, b) => thuTu.indexOf(a) - thuTu.indexOf(b)) }))
    .sort((a, b) => thuTu.indexOf(a.loai[0]) - thuTu.indexOf(b.loai[0]));
}

// Niên thần sát theo Hiệp Kỷ Biện Phương Thư (web/js/nien_than_data.js); mức của sơn = tổng trọng số.
const mucSon = (d) => (d >= 3 ? 4 : d >= 1 ? 3 : d >= -1 ? 2 : d === -2 ? 1 : 0);

function sonNam(can, chi, pt) {
  const ds = NIEN_THAN[A.hoaGiap(can, chi)];
  return TEN_SON.map((ten, i) => {
    const goc = (i * 15 + 345) % 360;
    const cung = CUNG[Math.floor(i / 3)];
    const than = ds.filter(([, vt]) => vt.includes(i))
      .map(([k]) => ({ ten: THAN[k][0], loai: THAN[k][1], diem: THAN[k][2] }))
      .sort((a, b) => Math.abs(b.diem) - Math.abs(a.diem) || a.diem - b.diem);
    const diem = than.reduce((s, t) => s + t.diem, 0);
    return { ten, goc, cung: cung.ten, sao: pt[cung.ten], than, diem, muc: mucSon(diem) };
  });
}

export function thongTinNam(y) {
  const can = A.canNam(y), chi = A.chiNam(y);
  const g = nhomTamHop(chi);
  const tt = NAM_TAM_TAI.findIndex((ds) => ds.includes(chi));
  const cuuTinh = saoCuuTinhNam(y);
  const pt = phiTinh(cuuTinh);
  return {
    nam: y, can, chi,
    tenNam: A.canChi(can, chi),
    conGiap: CON_GIAP[chi],
    napAm: A.napAm(can, chi),
    tet: ngayTet(y),
    cuuTinh,
    phiTinh: pt,
    phamThaiTue: phamThaiTue(chi),
    tamTai: { tuoi: TAM_HOP[tt], namThu: NAM_TAM_TAI[tt].indexOf(chi) + 1 },
    tuoiHop: [
      ...TAM_HOP[g].filter((z) => z !== chi).sort((a, b) => ((a - chi + 12) % 12) - ((b - chi + 12) % 12))
        .map((z) => ({ chi: z, loai: 'Tam hợp' })),
      { chi: lucHop(chi), loai: 'Lục hợp' },
    ],
    son: sonNam(can, chi, pt),
  };
}
