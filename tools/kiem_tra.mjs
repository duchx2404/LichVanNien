// Kiểm tra lõi lịch: node tools/kiem_tra.mjs
import * as A from '../web/js/amlich.js';
import * as C from '../web/js/chonngay.js';
import { thongTinNam } from '../web/js/nam.js';
import * as Q from '../web/js/que.js';
import * as S from '../web/js/sukien.js';

let loi = 0;
function kiem(ten, thuc, mong) {
  const ok = JSON.stringify(thuc) === JSON.stringify(mong);
  if (!ok) loi++;
  console.log(`${ok ? 'OK ' : 'SAI'} ${ten}: ${JSON.stringify(thuc)}${ok ? '' : ` (mong ${JSON.stringify(mong)})`}`);
}

kiem('Tết 2027', A.amLich(6, 2, 2027), { ngay: 1, thang: 1, nam: 2027, nhuan: false });
kiem('Tết 2026', A.amLich(17, 2, 2026), { ngay: 1, thang: 1, nam: 2026, nhuan: false });
kiem('Tết 2025', A.amLich(29, 1, 2025), { ngay: 1, thang: 1, nam: 2025, nhuan: false });
kiem('1/6 nhuận 2025', A.amLich(25, 7, 2025), { ngay: 1, thang: 6, nam: 2025, nhuan: true });
kiem('1/2 nhuận 2023', A.amLich(22, 3, 2023), { ngay: 1, thang: 2, nam: 2023, nhuan: true });

const n = C.thongTinNgay(1, 1, 2025);
kiem('1/1/2025 âm', [n.am.ngay, n.am.thang, n.am.nam], [2, 12, 2024]);
kiem('1/1/2025 ngày', A.canChi(...n.ngayCC), 'Canh Ngọ');
// Trực theo tháng tiết: 1/1/2025 còn tháng Tý (Tiểu hàn 5/1), ngày Ngọ → Phá (theo tháng âm Sửu sẽ là Chấp).
kiem('1/1/2025 trực', C.TRUC[n.truc][0], 'Phá');
kiem('1/1/2025 mức (nguyệt phá)', n.muc, 0);
kiem('chi tháng tiết 3/2/2027', A.CHI[C.chiThangTiet(A.jdFromDate(3, 2, 2027))], 'Sửu');
kiem('chi tháng tiết 4/2/2027 (Lập xuân)', A.CHI[C.chiThangTiet(A.jdFromDate(4, 2, 2027))], 'Dần');
{
  const ds = C.ngayTrongNam(2027);
  const pha = ds.filter((x) => C.TRUC[x.truc][0] === 'Phá');
  kiem('2027 ngày Phá đều rất xấu', pha.length > 25 && pha.every((x) => x.muc === 0), true);
  // trước Lập xuân 4/2/2027 là năm Bính Ngọ (xung Tý), sau là Đinh Mùi (xung Sửu)
  const xung = ds.filter((x) => x.ngayCC[1] === ((x.m === 1 || (x.m === 2 && x.d < 4)) ? 0 : 1));
  kiem('2027 ngày xung Thái Tuế đều rất xấu', xung.length > 25 && xung.every((x) => x.muc === 0 && x.ky.includes('Xung Thái Tuế')), true);
  const khongXung = ds.filter((x) => x.ky.includes('Xung Thái Tuế')).length;
  kiem('2027 số ngày đánh dấu xung Thái Tuế', khongXung, xung.length);
}
kiem('1/1/2025 sao', C.TU_28[n.tu][0], 'Sâm');
kiem('1/1/2025 thần', n.than, 'Thiên Lao');
kiem('1/1/2025 giờ HĐ', n.gioHD.map((z) => A.CHI[z]), ['Tý', 'Sửu', 'Mão', 'Ngọ', 'Thân', 'Dậu']);

const y = thongTinNam(2027);
kiem('2027 can chi', y.tenNam, 'Đinh Mùi');
kiem('2027 nạp âm', y.napAm, 'Thiên Hà Thủy');
kiem('2027 Tết', y.tet, [6, 2, 2027]);
kiem('2027 cửu tinh', y.cuuTinh, 9);
kiem('2027 phạm thái tuế', y.phamThaiTue.map((p) => `${A.CHI[p.chi]}:${p.loai.join('·')}`),
  ['Mùi:Trực', 'Sửu:Xung·Hình', 'Tuất:Hình·Phá', 'Tý:Hại']);
kiem('2027 tam tai', y.tamTai.tuoi.map((z) => A.CHI[z]), ['Hợi', 'Mão', 'Mùi']);
kiem('2027 tuổi hợp', y.tuoiHop.map((p) => `${A.CHI[p.chi]}:${p.loai}`), ['Hợi:Tam hợp', 'Mão:Tam hợp', 'Ngọ:Lục hợp']);
kiem('2027 phi tinh', y.phiTinh, { 'Trung': 9, 'Càn': 1, 'Đoài': 2, 'Cấn': 3, 'Ly': 4, 'Khảm': 5, 'Khôn': 6, 'Chấn': 7, 'Tốn': 8 });

// Niên thần sát Đinh Mùi, đối chiếu Hiệp Kỷ Biện Phương Thư quyển 18
const son = (ten) => y.son.find((s) => s.ten === ten).than.map((t) => t.ten).sort();
kiem('Đinh Mùi sơn Mão', son('Mão'), ['Bạch Hổ', 'Kim Thần', 'Phi Liêm', 'Phá Bại Ngũ Quỷ', 'Phù Thiên Không Vong', 'Đại Sát', 'Đại Tướng Quân'].sort());
kiem('Đinh Mùi sơn Dậu', son('Dậu'), ['Ngũ Quỷ', 'Tai Sát', 'Tang Môn', 'Âm Quý Nhân'].sort());
kiem('Đinh Mùi sơn Nhâm', son('Nhâm'), ['Tuế Đức']);
// mức 0 rất xấu … 4 rất tốt; 18/24 sơn trùng màu poster mẫu 2027 (lệch: Tý, Tị, Bính, Ngọ, Đinh, Hợi)
kiem('Đinh Mùi mức sơn', y.son.map((s) => `${s.ten}${s.muc}`).join(' '),
  'Nhâm4 Tý2 Quý2 Sửu0 Cấn2 Dần1 Giáp2 Mão0 Ất2 Thìn3 Tốn3 Tị2 Bính2 Ngọ0 Đinh3 Mùi0 Khôn1 Thân1 Canh1 Dậu0 Tân2 Tuất0 Càn2 Hợi2');

// Đối chiếu TarotKinhDich/tools/gieo.py mai-hoa-thoi-gian --ngay "06/02/2027 08:30"
const q = Q.maiHoaThoiGian(6, 2, 2027, 8);
kiem('Mai Hoa quẻ', [q.so, q.dong, q.soBien, q.soHo], [31, [3], 45, 44]);
kiem('Mai Hoa thể dụng', [q.theDung.the, q.theDung.dung, q.theDung.kq[1]], ['Đoài', 'Cấn', 'cát, được giúp']);
kiem('78 lá', Q.BO_BAI.length, 78);

kiem('âm→dương Tết 2027', A.duongTuAm(1, 1, 2027), [6, 2, 2027]);
kiem('âm→dương 1/6 nhuận 2025', A.duongTuAm(1, 6, 2025, true), [25, 7, 2025]);
kiem('âm→dương 1/6 thường 2025', A.duongTuAm(1, 6, 2025), [25, 6, 2025]);
const gio = { loai: 'am', ngay: 10, thang: 3, ten: 'Giỗ', namGoc: 2000 };
kiem('giỗ 10/3 âm từ 10/12/2026', S.lanToi(gio, 10, 12, 2026), { d: 16, m: 4, y: 2027, conLai: 127, namAm: 2027 });
kiem('giỗ lần thứ', S.lanThu(gio, S.lanToi(gio, 10, 12, 2026)), 27);
const sn = { loai: 'duong', ngay: 17, thang: 12, ten: 'Sinh nhật' };
kiem('sinh nhật còn 7 ngày', S.lanToi(sn, 10, 12, 2026).conLai, 7);
const ongTao = { loai: 'am', ngay: 23, thang: 12, ten: 'Ông Táo' };
kiem('23/12 âm gần nhất từ 10/12/2026', S.lanToi(ongTao, 10, 12, 2026), { d: 30, m: 1, y: 2027, conLai: 51, namAm: 2026 });
const ngay30 = [];
for (let t = 1; t <= 12; t++) {
  const lan = S.lanToi({ loai: 'am', ngay: 30, thang: t }, 1, 1, 2027);
  const am = A.amLich(lan.d, lan.m, lan.y);
  ngay30.push(am.thang === t && !am.nhuan ? am.ngay : `sai tháng ${t}`);
}
kiem('giỗ ngày 30 rơi vào tháng thiếu → 29', ngay30.every((x) => x === 29 || x === 30) && ngay30.includes(29), true);

// Đèn đỏ: kỳ bắt đầu 20/11/2026, 5 ngày, chu kỳ 28 → các kỳ sau 18/12/2026, 15/01/2027…
const ck = { bd: 20, bm: 11, by: 2026, soNgay: 5, chuKy: 28 };
const pick = (k) => ({ d: k.d, m: k.m, y: k.y, conLai: k.conLai });
kiem('đèn đỏ kỳ tới từ 11/12/2026', pick(S.kyToi(ck, 11, 12, 2026)), { d: 18, m: 12, y: 2026, conLai: 7 });
kiem('đèn đỏ kỳ tới đúng ngày bắt đầu', pick(S.kyToi(ck, 18, 12, 2026)), { d: 18, m: 12, y: 2026, conLai: 0 });
kiem('đèn đỏ kỳ tới khi đang trong kỳ 19/12', pick(S.kyToi(ck, 19, 12, 2026)), { d: 15, m: 1, y: 2027, conLai: 27 });
kiem('đèn đỏ trước ngày nhập', pick(S.kyToi(ck, 1, 11, 2026)), { d: 20, m: 11, y: 2026, conLai: 19 });
kiem('đèn đỏ ngày thứ trong kỳ',
  [[20, 11], [24, 11], [25, 11], [18, 12], [22, 12], [19, 11]].map(([d, m]) => S.ngayThuTrongKy(ck, A.jdFromDate(d, m, 2026))),
  [1, 5, 0, 1, 5, 0]);
{
  const map = S.ngayDenDoTrongNam(ck, 2027);
  kiem('đèn đỏ 2027: số ngày đánh dấu', map.size, 13 * 5);
  kiem('đèn đỏ 2027: ngày đầu', [...map.entries()].slice(0, 6), [['15/1', 1], ['16/1', 2], ['17/1', 3], ['18/1', 4], ['19/1', 5], ['12/2', 1]]);
}
kiem('đèn đỏ nội dung nhắc', S.noiDungNhacDenDo(ck, { d: 18, m: 12, y: 2026, conLai: 3 }),
  { tieuDe: 'Còn 3 ngày: đèn đỏ', noiDung: 'Dự kiến bắt đầu 18/12/2026, kéo dài khoảng 5 ngày.' });
kiem('đèn đỏ nội dung nhắc có tên', S.noiDungNhacDenDo({ ...ck, ten: 'Lan' }, { d: 18, m: 12, y: 2026, conLai: 1 }).tieuDe,
  'Ngày mai: đèn đỏ của Lan');

const dem = [0, 0, 0, 0, 0];
for (const ng of C.ngayTrongNam(2027)) dem[ng.muc]++;
console.log('Phân bố 2027 (rất xấu → rất tốt):', dem.join(' / '));
console.log(loi ? `${loi} phép SAI` : 'Tất cả đúng');
process.exit(loi ? 1 : 0);
