// Kinh Dịch (Mai Hoa theo thời gian, gieo xu) và Tarot – chạy trong trình duyệt.
// Phép tính theo TarotKinhDich/tools/gieo.py; ý nghĩa là tóm tắt ngắn, luận sâu thì chép sang agent @xem-que.
import * as A from './amlich.js';

export const QUAI = {
  'Càn': [1, 1, 1], 'Đoài': [1, 1, 0], 'Ly': [1, 0, 1], 'Chấn': [1, 0, 0],
  'Tốn': [0, 1, 1], 'Khảm': [0, 1, 0], 'Cấn': [0, 0, 1], 'Khôn': [0, 0, 0],
};
const TUONG = { 'Càn': 'Thiên', 'Đoài': 'Trạch', 'Ly': 'Hỏa', 'Chấn': 'Lôi', 'Tốn': 'Phong', 'Khảm': 'Thủy', 'Cấn': 'Sơn', 'Khôn': 'Địa' };
const HANH = { 'Càn': 'Kim', 'Đoài': 'Kim', 'Ly': 'Hỏa', 'Chấn': 'Mộc', 'Tốn': 'Mộc', 'Khảm': 'Thủy', 'Cấn': 'Thổ', 'Khôn': 'Thổ' };
const TIEN_THIEN = [null, 'Càn', 'Đoài', 'Ly', 'Chấn', 'Tốn', 'Khảm', 'Cấn', 'Khôn'];
const SINH = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
const KHAC = { 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc' };

// [thượng, hạ, tên, ý ngắn] theo thứ tự Văn Vương.
const QUE = [null,
  ['Càn', 'Càn', 'Càn', 'Cương kiện, sáng tạo; tự cường không ngừng.'],
  ['Khôn', 'Khôn', 'Khôn', 'Nhu thuận, bao dung; theo sau thì được.'],
  ['Khảm', 'Chấn', 'Truân', 'Gian nan buổi đầu; kiên nhẫn, tìm người giúp.'],
  ['Cấn', 'Khảm', 'Mông', 'Non nớt, mờ tối; nên học hỏi, cầu thầy.'],
  ['Khảm', 'Càn', 'Nhu', 'Chờ đợi đúng thời; chưa nên vội.'],
  ['Càn', 'Khảm', 'Tụng', 'Tranh chấp, kiện tụng; nên hòa giải.'],
  ['Khôn', 'Khảm', 'Sư', 'Đông người, kỷ luật; cần người cầm đầu chính đáng.'],
  ['Khảm', 'Khôn', 'Tỷ', 'Thân cận, đoàn kết; chọn đúng người để gắn bó.'],
  ['Tốn', 'Càn', 'Tiểu Súc', 'Tích nhỏ, bị kìm; tạm nhẫn, tích lũy dần.'],
  ['Càn', 'Đoài', 'Lý', 'Đi sau đuôi hổ; giữ lễ, thận trọng thì yên.'],
  ['Khôn', 'Càn', 'Thái', 'Hanh thông; trên dưới hòa hợp.'],
  ['Càn', 'Khôn', 'Bĩ', 'Bế tắc, cách trở; giữ mình chờ thời.'],
  ['Càn', 'Ly', 'Đồng Nhân', 'Cùng người hợp tác; mở lòng thì thành.'],
  ['Ly', 'Càn', 'Đại Hữu', 'Có nhiều, thịnh vượng; giữ khiêm để bền.'],
  ['Khôn', 'Cấn', 'Khiêm', 'Khiêm tốn; hạ mình thì được tôn.'],
  ['Chấn', 'Khôn', 'Dự', 'Vui vẻ, chuẩn bị; vui mà đừng buông lơi.'],
  ['Đoài', 'Chấn', 'Tùy', 'Theo thời, thuận người; theo điều đúng.'],
  ['Cấn', 'Tốn', 'Cổ', 'Đổ nát cần sửa; dọn hậu quả cũ.'],
  ['Khôn', 'Đoài', 'Lâm', 'Đến gần, lớn dần; thời cơ đang tới.'],
  ['Tốn', 'Khôn', 'Quan', 'Quan sát; nhìn kỹ trước khi làm.'],
  ['Ly', 'Chấn', 'Phệ Hạp', 'Cắn hợp, trừ ngăn trở; xử dứt khoát.'],
  ['Cấn', 'Ly', 'Bí', 'Trang sức, vẻ ngoài; chuộng thực hơn hình thức.'],
  ['Cấn', 'Khôn', 'Bác', 'Bóc lở, suy mòn; nên ẩn, chớ tiến.'],
  ['Khôn', 'Chấn', 'Phục', 'Trở lại, hồi phục; khởi đầu mới.'],
  ['Càn', 'Chấn', 'Vô Vọng', 'Chân thật, không càn; làm đúng, đừng mưu mẹo.'],
  ['Cấn', 'Càn', 'Đại Súc', 'Tích lớn, nuôi tài; chờ đủ lực.'],
  ['Cấn', 'Chấn', 'Di', 'Nuôi dưỡng; giữ lời nói, ăn uống.'],
  ['Đoài', 'Tốn', 'Đại Quá', 'Quá mức, gánh nặng; cần thay đổi kịp.'],
  ['Khảm', 'Khảm', 'Khảm', 'Hiểm nạn chồng chất; giữ lòng tin mà vượt.'],
  ['Ly', 'Ly', 'Ly', 'Sáng, nương tựa; nương chỗ đúng thì sáng.'],
  ['Đoài', 'Cấn', 'Hàm', 'Cảm ứng, rung động; tình cảm chân thành.'],
  ['Chấn', 'Tốn', 'Hằng', 'Bền lâu, kiên định; giữ đạo thường.'],
  ['Càn', 'Cấn', 'Độn', 'Lui ẩn; biết lui đúng lúc là khôn.'],
  ['Chấn', 'Càn', 'Đại Tráng', 'Mạnh mẽ; mạnh mà phải chính.'],
  ['Ly', 'Khôn', 'Tấn', 'Tiến lên, thăng tiến; được trọng dụng.'],
  ['Khôn', 'Ly', 'Minh Di', 'Ánh sáng bị che; giấu tài, nhẫn nại.'],
  ['Tốn', 'Ly', 'Gia Nhân', 'Gia đạo; trong nhà có nề nếp thì yên.'],
  ['Ly', 'Đoài', 'Khuê', 'Chia lìa, trái ý; việc nhỏ còn được.'],
  ['Khảm', 'Cấn', 'Kiển', 'Trở ngại; dừng lại, tìm người giúp.'],
  ['Chấn', 'Khảm', 'Giải', 'Tháo gỡ; khó khăn tan dần.'],
  ['Cấn', 'Đoài', 'Tổn', 'Bớt đi; chịu thiệt nhỏ, thành tâm thì được.'],
  ['Tốn', 'Chấn', 'Ích', 'Thêm lên, lợi ích; nên làm việc lớn.'],
  ['Đoài', 'Càn', 'Quải', 'Quyết đoán, dứt bỏ; trừ điều xấu công khai.'],
  ['Càn', 'Tốn', 'Cấu', 'Gặp gỡ bất ngờ; đề phòng cám dỗ.'],
  ['Đoài', 'Khôn', 'Tụy', 'Tụ họp; nhóm người, cầu cúng thì tốt.'],
  ['Khôn', 'Tốn', 'Thăng', 'Đi lên từ từ; gặp quý nhân.'],
  ['Đoài', 'Khảm', 'Khốn', 'Khốn quẫn; giữ chí, ít lời.'],
  ['Khảm', 'Tốn', 'Tỉnh', 'Giếng nước; bồi đắp nguồn lợi chung.'],
  ['Đoài', 'Ly', 'Cách', 'Đổi mới; đúng thời thì thành.'],
  ['Ly', 'Tốn', 'Đỉnh', 'Cái vạc, ổn định mới; trọng người tài.'],
  ['Chấn', 'Chấn', 'Chấn', 'Sấm động, kinh sợ; sợ mà giữ vững thì yên.'],
  ['Cấn', 'Cấn', 'Cấn', 'Dừng lại; biết dừng đúng chỗ.'],
  ['Tốn', 'Cấn', 'Tiệm', 'Tiến dần từng bước; cưới hỏi tốt.'],
  ['Chấn', 'Đoài', 'Quy Muội', 'Vị trí lệch; chớ vội, giữ phận.'],
  ['Chấn', 'Ly', 'Phong', 'Thịnh lớn; thịnh rồi sẽ suy, giữ chừng mực.'],
  ['Ly', 'Cấn', 'Lữ', 'Lữ khách xa nhà; việc nhỏ thì được.'],
  ['Tốn', 'Tốn', 'Tốn', 'Mềm mỏng, thuận nhập; len lỏi mà tiến.'],
  ['Đoài', 'Đoài', 'Đoài', 'Vui vẻ, nói năng; vui đúng đạo.'],
  ['Tốn', 'Khảm', 'Hoán', 'Tan tác, lan tỏa; gom lòng người lại.'],
  ['Khảm', 'Đoài', 'Tiết', 'Tiết chế; có chừng mực, đừng quá khắt.'],
  ['Tốn', 'Đoài', 'Trung Phu', 'Thành tín; lấy lòng tin cảm người.'],
  ['Chấn', 'Cấn', 'Tiểu Quá', 'Hơi quá; việc nhỏ được, việc lớn không.'],
  ['Khảm', 'Ly', 'Ký Tế', 'Đã xong; đề phòng lúc cuối.'],
  ['Ly', 'Khảm', 'Vị Tế', 'Chưa xong; cẩn trọng thì sẽ thành.'],
];

export function tenQue(so) {
  const [th, ha, ten] = QUE[so];
  return th === ha ? `Bát Thuần ${th}` : `${TUONG[th]} ${TUONG[ha]} ${ten}`;
}
export const yQue = (so) => QUE[so][3];

// hào 1 (dưới) → hào 6
const haoCua = (so) => [...QUAI[QUE[so][1]], ...QUAI[QUE[so][0]]];
const tenQuai = (b) => Object.keys(QUAI).find((k) => QUAI[k].join('') === b.join(''));
export function timQue(hao) {
  for (let so = 1; so <= 64; so++) if (haoCua(so).join('') === hao.join('')) return so;
  return 0;
}

function theDung(ht, hx, ten) {
  if (ht === hx) return [`Thể ${ht} tỷ hòa ${ten} ${hx}`, 'cát, thuận lợi', 1];
  if (SINH[hx] === ht) return [`${ten} ${hx} sinh Thể ${ht}`, 'cát, được giúp', 1];
  if (SINH[ht] === hx) return [`Thể ${ht} sinh ${ten} ${hx}`, 'hao tổn, tốn sức', 0];
  if (KHAC[ht] === hx) return [`Thể ${ht} khắc ${ten} ${hx}`, 'được nhưng phải gắng sức', 0];
  return [`${ten} ${hx} khắc Thể ${ht}`, 'hung, bất lợi', -1];
}

// Chi giờ: 23h–1h = Tý (0).
export const chiGio = (h) => Math.floor(((h + 1) % 24) / 2);

function hoanThien(hao, dong, ghiChu) {
  const so = timQue(hao);
  const bien = hao.map((b, i) => (dong.includes(i + 1) ? 1 - b : b));
  const ho = [...hao.slice(1, 4), ...hao.slice(2, 5)];
  return { so, ten: tenQue(so), y: yQue(so), hao, dong, ghiChu,
    soBien: dong.length ? timQue(bien) : 0, soHo: timQue(ho) };
}

export function maiHoaThoiGian(d, m, y, gio) {
  const am = A.amLich(d, m, y);
  const namSo = A.chiNam(am.nam) + 1;
  const gioSo = chiGio(gio) + 1;
  const tong = namSo + am.thang + am.ngay;
  const th = TIEN_THIEN[((tong - 1) % 8) + 1];
  const ha = TIEN_THIEN[((tong + gioSo - 1) % 8) + 1];
  const dong = ((tong + gioSo - 1) % 6) + 1;
  const hao = [...QUAI[ha], ...QUAI[th]];
  const [theQ, dungQ] = dong <= 3 ? [th, ha] : [ha, th];
  const kq = hoanThien(hao, [dong],
    `năm ${A.CHI[namSo - 1]}(${namSo}) + tháng ${am.thang} + ngày ${am.ngay} = ${tong}; + giờ ${A.CHI[gioSo - 1]}(${gioSo}) = ${tong + gioSo}`);
  kq.cach = 'Mai Hoa theo thời gian';
  kq.theDung = { the: theQ, dung: dungQ, kq: theDung(HANH[theQ], HANH[dungQ], 'Dụng') };
  return kq;
}

const ngauNhien = (n) => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % n;
};

export function gieoXu() {
  const vals = Array.from({ length: 6 }, () => [0, 0, 0].reduce((s) => s + (ngauNhien(2) ? 3 : 2), 0));
  const hao = vals.map((v) => (v === 7 || v === 9 ? 1 : 0));
  const dong = vals.map((v, i) => (v === 6 || v === 9 ? i + 1 : 0)).filter(Boolean);
  const kq = hoanThien(hao, dong, `6 lần gieo 3 xu (ngửa 3, sấp 2), hào 1 → 6: ${vals.join(' ')}`);
  kq.cach = 'Gieo 3 đồng xu';
  return kq;
}

// ---------------- Tarot ----------------
const MAJOR = [
  ['The Fool', 'Chàng Khờ', 'Khởi đầu, tự do, dám bước', 'Bốc đồng, thiếu suy tính'],
  ['The Magician', 'Nhà Ảo Thuật', 'Ý chí, đủ công cụ để làm', 'Lừa dối, tài năng bỏ phí'],
  ['The High Priestess', 'Nữ Tư Tế', 'Trực giác, điều còn ẩn', 'Bỏ qua tiếng nói bên trong'],
  ['The Empress', 'Hoàng Hậu', 'Sung túc, nuôi dưỡng', 'Phụ thuộc, bế tắc sáng tạo'],
  ['The Emperor', 'Hoàng Đế', 'Trật tự, quyền lực, kỷ luật', 'Độc đoán, mất kiểm soát'],
  ['The Hierophant', 'Giáo Hoàng', 'Truyền thống, người dẫn dắt', 'Phá lệ, nghi ngờ khuôn phép'],
  ['The Lovers', 'Tình Nhân', 'Tình yêu, lựa chọn hòa hợp', 'Lệch giá trị, chọn sai'],
  ['The Chariot', 'Cỗ Xe', 'Quyết tâm, chiến thắng', 'Mất phương hướng'],
  ['Strength', 'Sức Mạnh', 'Can đảm, mềm mà mạnh', 'Nghi ngờ bản thân'],
  ['The Hermit', 'Ẩn Sĩ', 'Tĩnh lặng, tự soi xét', 'Cô lập, thu mình quá mức'],
  ['Wheel of Fortune', 'Bánh Xe Số Phận', 'Vận xoay, bước ngoặt', 'Vận xấu, chống lại thay đổi'],
  ['Justice', 'Công Lý', 'Công bằng, nhân quả', 'Bất công, né trách nhiệm'],
  ['The Hanged Man', 'Người Treo Ngược', 'Tạm dừng, nhìn theo cách khác', 'Trì hoãn vô ích'],
  ['Death', 'Cái Chết', 'Kết thúc để bắt đầu', 'Níu kéo cái cũ'],
  ['Temperance', 'Tiết Chế', 'Cân bằng, điều độ', 'Mất cân bằng, thái quá'],
  ['The Devil', 'Ác Quỷ', 'Ràng buộc, cám dỗ', 'Thoát khỏi xiềng xích'],
  ['The Tower', 'Tòa Tháp', 'Biến cố, sụp đổ đột ngột', 'Sợ thay đổi, tai họa được né'],
  ['The Star', 'Ngôi Sao', 'Hy vọng, chữa lành', 'Mất niềm tin'],
  ['The Moon', 'Mặt Trăng', 'Mơ hồ, lo âu', 'Sự thật dần lộ'],
  ['The Sun', 'Mặt Trời', 'Vui vẻ, thành công', 'Niềm vui bị trì hoãn'],
  ['Judgement', 'Phán Xét', 'Thức tỉnh, tổng kết', 'Tự trách, bỏ lỡ cơ hội'],
  ['The World', 'Thế Giới', 'Hoàn thành, viên mãn', 'Dang dở, thiếu khép lại'],
];
const RANK = [['Ace', 'Át'], ['Two', '2'], ['Three', '3'], ['Four', '4'], ['Five', '5'], ['Six', '6'], ['Seven', '7'],
  ['Eight', '8'], ['Nine', '9'], ['Ten', '10'], ['Page', 'Tiểu Đồng'], ['Knight', 'Hiệp Sĩ'], ['Queen', 'Nữ Hoàng'], ['King', 'Vua']];
const SUIT = [
  ['Wands', 'Gậy', [
    ['Cảm hứng, khởi sự mới', 'Chần chừ, mất hứng'], ['Lên kế hoạch, nhìn xa', 'Sợ cái mới'],
    ['Mở rộng, chờ kết quả', 'Chậm trễ, trở ngại'], ['Ăn mừng, ổn định', 'Bất ổn trong nhà'],
    ['Cạnh tranh, va chạm', 'Né tránh xung đột'], ['Chiến thắng, được công nhận', 'Tự cao, mất uy tín'],
    ['Giữ vững lập trường', 'Kiệt sức, bỏ cuộc'], ['Nhanh chóng, tin tức tới', 'Chậm trễ, vội mà sai'],
    ['Kiên trì, phòng thủ', 'Mệt mỏi, đa nghi'], ['Gánh nặng, quá tải', 'Buông bớt gánh'],
    ['Tin vui, hăng hái khám phá', 'Thiếu định hướng'], ['Hăng say, phiêu lưu', 'Nóng vội, bốc đồng'],
    ['Tự tin, ấm áp', 'Ghen tị, nóng nảy'], ['Lãnh đạo, tầm nhìn', 'Độc đoán, kỳ vọng quá cao']]],
  ['Cups', 'Cốc', [
    ['Tình cảm mới, rung động', 'Cảm xúc dồn nén'], ['Gắn kết đôi lứa', 'Rạn nứt, lệch nhịp'],
    ['Bạn bè, tiệc vui', 'Ồn ào, quá đà'], ['Chán nản, thờ ơ', 'Thức tỉnh, đón cơ hội'],
    ['Mất mát, tiếc nuối', 'Chấp nhận, bước tiếp'], ['Kỷ niệm, ngây thơ', 'Mắc kẹt quá khứ'],
    ['Nhiều lựa chọn, ảo tưởng', 'Tỉnh ra, chọn rõ'], ['Rời đi tìm ý nghĩa', 'Lưỡng lự, sợ rời bỏ'],
    ['Mãn nguyện, ước thành', 'Thỏa mãn hời hợt'], ['Hạnh phúc gia đình', 'Bất hòa trong nhà'],
    ['Tin tình cảm, mơ mộng', 'Cảm xúc non nớt'], ['Lãng mạn, lời mời', 'Hứa suông, ủy mị'],
    ['Thấu cảm, dịu dàng', 'Lệ thuộc cảm xúc'], ['Điềm tĩnh, bao dung', 'Thất thường, thao túng']]],
  ['Swords', 'Kiếm', [
    ['Sáng suốt, sự thật', 'Rối trí, lời nói gây hại'], ['Bế tắc, khó quyết', 'Buộc phải lựa chọn'],
    ['Đau lòng, chia ly', 'Nguôi ngoai, hồi phục'], ['Nghỉ ngơi, hồi sức', 'Kiệt sức, bồn chồn'],
    ['Thắng mà mất', 'Hòa giải, buông tranh chấp'], ['Rời xa sóng gió', 'Mắc kẹt, khó thoát'],
    ['Mưu mẹo, lén lút', 'Bị lộ, thú nhận'], ['Tự trói buộc', 'Được giải thoát'],
    ['Lo âu, mất ngủ', 'Bớt lo, tìm trợ giúp'], ['Chạm đáy, kết thúc đau', 'Hồi sinh từ đáy'],
    ['Tò mò, tin tức', 'Nói không suy nghĩ'], ['Quyết liệt, nhanh', 'Liều lĩnh, hung hăng'],
    ['Sắc sảo, thẳng thắn', 'Lạnh lùng, cay nghiệt'], ['Lý trí, công minh', 'Lạm quyền, mưu toan']]],
  ['Pentacles', 'Tiền', [
    ['Cơ hội tài chính', 'Lỡ cơ hội, chi tiêu kém'], ['Xoay xở, cân đối', 'Quá tải, rối tiền bạc'],
    ['Hợp tác, tay nghề', 'Thiếu phối hợp'], ['Giữ của, an toàn', 'Keo kiệt hoặc hoang phí'],
    ['Thiếu thốn, khó khăn', 'Qua cơn khó'], ['Cho nhận, hào phóng', 'Nợ nần, cho nhận lệch'],
    ['Kiên nhẫn chờ quả', 'Nóng ruột, đầu tư kém'], ['Chăm chỉ, rèn nghề', 'Làm ẩu hoặc cầu toàn'],
    ['Tự chủ, sung túc', 'Phụ thuộc tài chính'], ['Gia sản, bền vững', 'Tranh chấp tài sản'],
    ['Học hỏi, cơ hội mới', 'Thiếu tập trung'], ['Cần mẫn, chắc chắn', 'Trì trệ, cứng nhắc'],
    ['Chu đáo, thực tế', 'Lo vật chất quá mức'], ['Giàu có, vững vàng', 'Tham lam, bảo thủ']]],
];

export const BO_BAI = [
  ...MAJOR.map(([en, vi, xuoi, nguoc]) => ({ en, vi, xuoi, nguoc, nhom: 'Ẩn chính' })),
  ...SUIT.flatMap(([sEn, sVi, ys]) => RANK.map(([rEn, rVi], i) => ({
    en: `${rEn} of ${sEn}`, vi: `${rVi} ${sVi}`, xuoi: ys[i][0], nguoc: ys[i][1], nhom: `Ẩn phụ – ${sVi}`,
  }))),
];

export const TRAI = {
  '1': ['Một lá – thông điệp', ['Thông điệp']],
  '3': ['Ba lá – Quá khứ / Hiện tại / Tương lai', ['Quá khứ', 'Hiện tại', 'Tương lai']],
  '3-hanh-dong': ['Ba lá – Tình huống / Hành động / Kết quả', ['Tình huống', 'Hành động nên làm', 'Kết quả có thể']],
};

export function rutBai(trai = '1') {
  const bo = BO_BAI.map((_, i) => i);
  for (let i = bo.length - 1; i > 0; i--) {
    const j = ngauNhien(i + 1);
    [bo[i], bo[j]] = [bo[j], bo[i]];
  }
  const [ten, vt] = TRAI[trai];
  return { trai, ten, la: vt.map((v, i) => ({ vt: v, ...BO_BAI[bo[i]], nguocChieu: ngauNhien(2) === 1 })) };
}

// Văn bản chép sang Claude Code để agent @xem-que luận sâu.
export function vanBanHoiThay(cauHoi, thoiDiem, que, bai) {
  const dong = [`@xem-que ${cauHoi ? `Câu hỏi: ${cauHoi}` : 'Xem chung cho ngày này.'}`, `Thời điểm: ${thoiDiem}`];
  if (que) {
    dong.push(`Kinh Dịch (${que.cach}): ${que.ghiChu}`);
    dong.push(`Quẻ chủ ${que.so}. ${que.ten}; hào động ${que.dong.join(', ') || 'không có'}`
      + (que.soBien ? `; quẻ biến ${que.soBien}. ${tenQue(que.soBien)}` : '') + `; quẻ hỗ ${que.soHo}. ${tenQue(que.soHo)}`);
    if (que.theDung) dong.push(`Thể ${que.theDung.the}, Dụng ${que.theDung.dung}: ${que.theDung.kq[0]} (${que.theDung.kq[1]})`);
  }
  if (bai) {
    dong.push(`Tarot (${bai.ten}): ` + bai.la.map((l) => `[${l.vt}] ${l.en} – ${l.vi}${l.nguocChieu ? ' (ngược)' : ''}`).join('; '));
  }
  dong.push('Hãy luận giải theo kho sách.');
  return dong.join('\n');
}
