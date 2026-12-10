// Thông tin một ngày + chấm mức tốt/xấu.
// Hoàng đạo và trực tính theo tháng âm (như các trang lịch vạn niên Việt Nam),
// sao Nhị thập bát tú theo số ngày Julian (đối chiếu: 1/1/2025 = sao Sâm, trực Chấp, Thiên Lao hắc đạo).
import * as A from './amlich.js';

export const MUC = [
  { id: 0, ten: 'Rất xấu', lop: 'lv0' },
  { id: 1, ten: 'Xấu', lop: 'lv1' },
  { id: 2, ten: 'Bình', lop: 'lv2' },
  { id: 3, ten: 'Tốt', lop: 'lv3' },
  { id: 4, ten: 'Rất tốt', lop: 'lv4' },
];

export const THAN_12 = [
  ['Thanh Long', true], ['Minh Đường', true], ['Thiên Hình', false], ['Chu Tước', false],
  ['Kim Quỹ', true], ['Kim Đường', true], ['Bạch Hổ', false], ['Ngọc Đường', true],
  ['Thiên Lao', false], ['Huyền Vũ', false], ['Tư Mệnh', true], ['Câu Trận', false],
];

// Thanh Long khởi ở chi nào, theo chi của tháng (hoặc chi của ngày khi tính giờ).
const khoiThanhLong = (z) => ((((z - 2) % 6) + 6) % 6) * 2;
export const thanTrucNhat = (chiGoc, chi) => (chi - khoiThanhLong(chiGoc) + 12) % 12;

export const TRUC = [
  ['Kiến', 0, 'Tốt xuất hành, việc nhỏ; kỵ động thổ.'],
  ['Trừ', 1, 'Tốt trừ bỏ cái cũ, chữa bệnh, dọn dẹp.'],
  ['Mãn', 0, 'Tốt cầu tài, cúng tế; kỵ kiện tụng.'],
  ['Bình', 0, 'Việc thường bình ổn.'],
  ['Định', 1, 'Tốt cưới hỏi, giao dịch, nhập học.'],
  ['Chấp', 0, 'Tốt lập khế ước, tu sửa; kỵ xuất hành xa.'],
  ['Phá', 0,'Chỉ hợp phá dỡ, chữa bệnh; kỵ việc lớn.'],
  ['Nguy', 0, 'Nên cẩn trọng; kỵ leo cao, sông nước.'],
  ['Thành', 1, 'Tốt khai trương, cưới hỏi, nhập trạch.'],
  ['Thu', 0, 'Tốt thu hoạch, đòi nợ; kỵ khởi công, an táng.'],
  ['Khai', 1, 'Tốt khai trương, nhậm chức, mở hàng.'],
  ['Bế', -1, 'Kỵ khai trương, xuất hành; hợp đắp đê, lấp hố.'],
];

export const TU_28 = [
  ['Giác', 'Mộc Giao', 1], ['Cang', 'Kim Long', -1], ['Đê', 'Thổ Lạc', -1], ['Phòng', 'Nhật Thố', 1],
  ['Tâm', 'Nguyệt Hồ', -1], ['Vĩ', 'Hỏa Hổ', 1], ['Cơ', 'Thủy Báo', 1], ['Đẩu', 'Mộc Giải', 1],
  ['Ngưu', 'Kim Ngưu', -1], ['Nữ', 'Thổ Bức', -1], ['Hư', 'Nhật Thử', -1], ['Nguy', 'Nguyệt Yến', -1],
  ['Thất', 'Hỏa Trư', 1], ['Bích', 'Thủy Du', 1], ['Khuê', 'Mộc Lang', -1], ['Lâu', 'Kim Cẩu', 1],
  ['Vị', 'Thổ Trĩ', 1], ['Mão', 'Nhật Kê', -1], ['Tất', 'Nguyệt Ô', 1], ['Chủy', 'Hỏa Hầu', -1],
  ['Sâm', 'Thủy Viên', 1], ['Tỉnh', 'Mộc Hãn', 1], ['Quỷ', 'Kim Dương', -1], ['Liễu', 'Thổ Chương', -1],
  ['Tinh', 'Nhật Mã', -1], ['Trương', 'Nguyệt Lộc', 1], ['Dực', 'Hỏa Xà', -1], ['Chẩn', 'Thủy Dẫn', 1],
];
export const tu28 = (jd) => (jd + 11) % 28;

// Thiên đức theo tháng âm 1..12: ['can'|'chi', chỉ số]
const THIEN_DUC = [
  null, ['can', 3], ['chi', 8], ['can', 8], ['can', 7], ['chi', 11], ['can', 0],
  ['can', 9], ['chi', 2], ['can', 2], ['can', 1], ['chi', 5], ['can', 6],
];
// Nguyệt đức: tháng Dần Ngọ Tuất → Bính, Hợi Mão Mùi → Giáp, Thân Tý Thìn → Nhâm, Tị Dậu Sửu → Canh.
const NGUYET_DUC = [null, 2, 0, 8, 6, 2, 0, 8, 6, 2, 0, 8, 6];
const NGUYET_KY = [5, 14, 23];
const TAM_NUONG = [3, 7, 13, 18, 22, 27];
const DUONG_CONG = { 1: [13], 2: [11], 3: [9], 4: [7], 5: [5], 6: [3], 7: [8, 29], 8: [27], 9: [25], 10: [23], 11: [21], 12: [19] };
const THU_TU = [null, 10, 4, 11, 5, 0, 6, 1, 7, 2, 8, 3, 9]; // chi ngày Thụ tử theo tháng âm
const TU_LY = [0, 6, 12, 18]; // ngày trước Xuân phân, Hạ chí, Thu phân, Đông chí
const TU_TUYET = [21, 3, 9, 15]; // ngày trước Lập xuân, Lập hạ, Lập thu, Lập đông

export const LE_DUONG = [
  [1, 1, 'Tết Dương lịch', 'Tết Dương'], [14, 2, 'Lễ Tình nhân', 'Valentine'], [8, 3, 'Quốc tế Phụ nữ', '8/3'],
  [30, 4, 'Ngày Thống nhất', '30/4'], [1, 5, 'Quốc tế Lao động', '1/5'], [1, 6, 'Quốc tế Thiếu nhi', '1/6'],
  [27, 7, 'Thương binh Liệt sĩ', 'Thương binh'], [2, 9, 'Quốc khánh', 'Quốc khánh'],
  [20, 10, 'Phụ nữ Việt Nam', '20/10'], [20, 11, 'Nhà giáo Việt Nam', '20/11'],
  [24, 11, 'Ngày Văn hóa Việt Nam', 'Văn hóa VN'], [22, 12, 'Quân đội Nhân dân', '22/12'], [25, 12, 'Giáng sinh', 'Noel'],
];
export const LE_AM = [
  [1, 1, 'Tết Nguyên đán', 'Tết'], [2, 1, 'Mùng 2 Tết', 'Mùng 2'], [3, 1, 'Mùng 3 Tết', 'Mùng 3'],
  [15, 1, 'Tết Nguyên tiêu', 'Nguyên tiêu'], [3, 3, 'Tết Hàn thực', 'Hàn thực'], [10, 3, 'Giỗ Tổ Hùng Vương', 'Giỗ Tổ'],
  [15, 4, 'Lễ Phật đản', 'Phật đản'], [5, 5, 'Tết Đoan ngọ', 'Đoan ngọ'], [15, 7, 'Lễ Vu lan', 'Vu lan'],
  [15, 8, 'Tết Trung thu', 'Trung thu'], [23, 12, 'Ông Công Ông Táo', 'Ông Táo'],
];

export const KHUNG_GIO = (z) => {
  const dau = (z * 2 + 23) % 24;
  return `${dau}–${(dau + 2) % 24}h`;
};

function gioHoangDao(chiN) {
  const ds = [];
  for (let z = 0; z < 12; z++) {
    if (THAN_12[thanTrucNhat(chiN, z)][1]) ds.push(z);
  }
  return ds;
}

// Chi tháng theo tiết khí (tháng Dần bắt đầu từ Lập xuân, kinh độ mặt trời 315°), tính ở cuối ngày giờ VN.
// 12 trực (Kiến trừ) đi theo tháng tiết, không theo tháng âm.
export function chiThangTiet(jd) {
  const L = A.sunLongitudeDeg(jd + 0.5 - A.TZ / 24);
  return (Math.floor(((((L - 315) % 360) + 360) % 360) / 30) + 2) % 12;
}

function chamMuc(diem) {
  if (diem >= 4) return 4;
  if (diem >= 2) return 3;
  if (diem >= -1) return 2;
  if (diem === -2) return 1;
  return 0;
}

// Lễ trong ngày (danh sách [tên đầy đủ, tên ngắn]).
function leTrongNgay(d, m, am, jd) {
  const ds = [];
  for (const [ld, lm, ten, ngan] of LE_DUONG) if (ld === d && lm === m) ds.push([ten, ngan]);
  if (!am.nhuan) {
    for (const [ld, lm, ten, ngan] of LE_AM) if (ld === am.ngay && lm === am.thang) ds.push([ten, ngan]);
    if (am.thang === 12) {
      const [dd, mm, yy] = A.jdToDate(jd + 1);
      const mai = A.amLich(dd, mm, yy);
      if (mai.ngay === 1 && mai.thang === 1) ds.push(['Giao thừa', 'Giao thừa']);
    }
  }
  return ds;
}

export function thongTinNgay(d, m, y) {
  const jd = A.jdFromDate(d, m, y);
  const am = A.amLich(d, m, y);
  const canN = A.canNgay(jd), chiN = A.chiNgay(jd);
  const canT = A.canThangAm(am.nam, am.thang), chiT = A.chiThangAm(am.thang);
  const canY = A.canNam(am.nam), chiY = A.chiNam(am.nam);

  const than = thanTrucNhat(chiT, chiN);
  const [tenThan, hoangDao] = THAN_12[than];
  const chiTiet = chiThangTiet(jd);
  const truc = (chiN - chiTiet + 12) % 12;
  // Năm Thái Tuế đổi ở Lập xuân: tháng 1–2 dương mà còn tháng Tý/Sửu (tiết) là năm trước.
  const namTiet = m <= 2 && chiTiet <= 1 ? y - 1 : y;
  const xungThaiTue = chiN === (A.chiNam(namTiet) + 6) % 12;
  const tu = tu28(jd);
  const tk = A.tietKhiNgay(jd);
  const tkMai = A.tietKhiNgay(jd + 1);

  let diem = 0;
  const ly = [];
  const cong = (v, txt) => { diem += v; ly.push([v, txt]); };

  cong(hoangDao ? 2 : -2, `${tenThan} ${hoangDao ? 'hoàng đạo' : 'hắc đạo'}`);
  if (TRUC[truc][1]) cong(TRUC[truc][1], `Trực ${TRUC[truc][0]}`);
  cong(TU_28[tu][2], `Sao ${TU_28[tu][0]} (${TU_28[tu][2] > 0 ? 'cát' : 'hung'})`);

  const td = THIEN_DUC[am.thang];
  if ((td[0] === 'can' && td[1] === canN) || (td[0] === 'chi' && td[1] === chiN)) cong(1, 'Thiên đức');
  if (NGUYET_DUC[am.thang] === canN) cong(1, 'Nguyệt đức');

  const ky = [];
  if (NGUYET_KY.includes(am.ngay)) { cong(-2, 'Nguyệt kỵ'); ky.push('Nguyệt kỵ'); }
  if (TAM_NUONG.includes(am.ngay)) { cong(-2, 'Tam nương'); ky.push('Tam nương'); }
  if (!am.nhuan && DUONG_CONG[am.thang].includes(am.ngay)) { cong(-3, 'Dương Công kỵ nhật'); ky.push('Dương Công kỵ'); }
  if (THU_TU[am.thang] === chiN) { cong(-2, 'Thụ tử'); ky.push('Thụ tử'); }
  if (TU_LY.includes(tkMai.giao)) { cong(-2, 'Tứ ly'); ky.push('Tứ ly'); }
  if (TU_TUYET.includes(tkMai.giao)) { cong(-2, 'Tứ tuyệt'); ky.push('Tứ tuyệt'); }

  // Hai loại ngày đại kỵ: hễ gặp là rất xấu, bất kể điểm cộng.
  let muc = chamMuc(diem);
  if (TRUC[truc][0] === 'Phá') { ly.push([0, 'Trực Phá (nguyệt phá) — đại kỵ, xếp rất xấu']); ky.push('Nguyệt phá'); muc = 0; }
  if (xungThaiTue) {
    ly.push([0, `Ngày ${A.CHI[chiN]} xung Thái Tuế năm ${A.CHI[A.chiNam(namTiet)]} — đại kỵ, xếp rất xấu`]);
    ky.push('Xung Thái Tuế'); muc = 0;
  }

  return {
    d, m, y, jd,
    thu: A.thuTrongTuan(jd),
    am,
    ngayCC: [canN, chiN], thangCC: [canT, chiT], namCC: [canY, chiY],
    napAmNgay: A.napAm(canN, chiN),
    than: tenThan, hoangDao,
    truc,
    tu,
    tietKhi: tk.cuoi, giaoTiet: tk.giao,
    gioHD: gioHoangDao(chiN),
    canGioTy: A.canGioTy(canN),
    xungTuoi: (chiN + 6) % 12,
    ky,
    diem, ly,
    muc,
    le: leTrongNgay(d, m, am, jd),
  };
}

export function ngayTrongNam(y) {
  const ds = [];
  for (let m = 1; m <= 12; m++) {
    const n = A.soNgayTrongThang(m, y);
    for (let d = 1; d <= n; d++) ds.push(thongTinNgay(d, m, y));
  }
  return ds;
}
