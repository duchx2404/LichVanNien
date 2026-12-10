import * as A from './amlich.js';
import * as C from './chonngay.js';
import { thongTinNam, SAO_CUU, CUNG } from './nam.js';
import * as Q from './que.js';
import * as S from './sukien.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dd = (n) => String(n).padStart(2, '0');
const MAU_THANG = ['xanh', 'vang', 'do'];
const MAU_MUC = ['#232c55', '#e3dccd', '#ffffff', '#f7d4cc', '#e0442f'];
const CHU_MUC = ['#fff', '#3a3a3a', '#3a3a3a', '#7a2a1d', '#fff'];

const homNay = new Date();
const HN = { d: homNay.getDate(), m: homNay.getMonth() + 1, y: homNay.getFullYear() };

const st = {
  nam: (() => {
    const p = Number(new URLSearchParams(location.search).get('nam'));
    if (p >= 1800 && p <= 2199) return p;
    return HN.m === 12 ? HN.y + 1 : HN.y;
  })(),
  ngays: [],
  user: null,
  suKien: [],
  denDo: [], // mỗi người một mục { id, ten, bd, bm, by, soNgay, chuKy, nhac }
  cloud: null,
  que: null,
  bai: null,
  queNgay: { ...HN, gio: homNay.getHours() },
};

// ---------------------------------------------------------------- năm + la bàn
function chip(txt, lop = '') {
  return `<span class="chip ${lop}">${txt}</span>`;
}

function veThongTinNam(n) {
  const so = String(n.nam).split('').map((c, i) => `<span class="so so${i % 4}">${c}</span>`).join('');
  $('#so-nam').innerHTML = so;
  const tet = n.tet ? `Tết ${n.tet[0]}/${n.tet[1]}/${n.tet[2]}` : '';
  $('#thong-tin-nam').innerHTML = `
    <div class="ten-nam">${n.tenNam} <small>${tet}</small></div>
    <dl class="bang-nam">
      <dt>Ngũ hành</dt><dd>${n.napAm}</dd>
      <dt>Cửu tinh</dt><dd>${SAO_CUU[n.cuuTinh].ten} nhập trung cung</dd>
    </dl>
    <h4>Tuổi phạm Thái Tuế</h4>
    <div class="chips">${n.phamThaiTue.map((p) => chip(`<b>${A.CHI[p.chi]}</b> ${p.loai.join(' · ')}`, 'xam')).join('')}</div>
    <h4>Tam tai <small>(năm thứ ${n.tamTai.namThu}/3)</small></h4>
    <div class="chips">${n.tamTai.tuoi.map((z) => chip(`<b>${A.CHI[z]}</b>`, 'xam')).join('')}</div>
    <h4>Tuổi hợp</h4>
    <div class="chips">${n.tuoiHop.map((p) => chip(`<b>${A.CHI[p.chi]}</b> ${p.loai}`, 'hong')).join('')}</div>`;
  $('#linh-vat').innerHTML = veLinhVat(n);
  $('#la-ban').innerHTML = veLaBan(n);
  veBangSon(n);
}

function veLinhVat(n) {
  return `<svg viewBox="0 0 240 280" role="img" aria-label="Năm ${n.tenNam} – con ${n.conGiap}">
    <rect x="18" y="20" width="104" height="120" rx="8" fill="#f1c232"/>
    <path d="M122 60 h100 v100 a100 100 0 0 1 -100 -100z" fill="#e0442f"/>
    <circle cx="78" cy="196" r="58" fill="#2a5bd7"/>
    <rect x="132" y="168" width="88" height="92" rx="8" fill="#232c55"/>
    <circle cx="120" cy="138" r="72" fill="#fffdf8" stroke="#232c55" stroke-width="5"/>
    <text x="120" y="146" text-anchor="middle" class="lv-chi">${n.conGiap ? A.CHI[n.chi].toUpperCase() : ''}</text>
    <text x="120" y="176" text-anchor="middle" class="lv-con">năm con ${n.conGiap}</text>
  </svg>`;
}

function diem(r, gocManHinh) {
  const t = (gocManHinh * Math.PI) / 180;
  return [r * Math.sin(t), -r * Math.cos(t)];
}
function quat(r1, r2, a1, a2) {
  const [x1, y1] = diem(r2, a1), [x2, y2] = diem(r2, a2), [x3, y3] = diem(r1, a2), [x4, y4] = diem(r1, a1);
  const lon = a2 - a1 > 180 ? 1 : 0;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r2} ${r2} 0 ${lon} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)} A${r1} ${r1} 0 ${lon} 0 ${x4.toFixed(1)} ${y4.toFixed(1)}Z`;
}

// Nam ở trên, Đông bên trái như la bàn phong thủy.
const manHinh = (huong) => (huong + 180) % 360;

function veLaBan(n) {
  const p = [];
  const MAU_CUNG = ['#c9cde0', '#efe9dc', '#fbfaf6', '#fde6e0', '#f6c8bd'];
  for (const c of CUNG) {
    const sao = n.phiTinh[c.ten];
    const g = manHinh(c.goc);
    p.push(`<path d="${quat(48, 112, g - 22.5, g + 22.5)}" fill="${MAU_CUNG[SAO_CUU[sao].muc]}" stroke="#232c55" stroke-width=".8"/>`);
    const [x, y] = diem(82, g);
    p.push(`<text x="${x}" y="${y - 2}" class="lb-so">${sao}</text><text x="${x}" y="${y + 12}" class="lb-sao">${SAO_CUU[sao].ten}</text>`);
    const [x2, y2] = diem(c.goc % 90 ? 246 : 238, g);
    p.push(`<text x="${x2}" y="${y2 + 4}" class="lb-huong">${c.huong}</text>`);
  }
  for (const s of n.son) {
    const g = manHinh(s.goc);
    p.push(`<path d="${quat(112, 150, g - 7.5, g + 7.5)}" fill="${MAU_MUC[s.muc]}" stroke="#232c55" stroke-width=".8"/>`);
    const [x, y] = diem(131, g);
    p.push(`<text x="${x}" y="${y + 4}" class="lb-son" fill="${CHU_MUC[s.muc]}">${s.ten}</text>`);
    const tieuDe = `${s.ten}: ${s.than.map((t) => t.ten).join(', ') || 'không có thần sát'} (${C.MUC[s.muc].ten})`;
    p.push(`<path d="${quat(150, 220, g - 7.5, g + 7.5)}" fill="#fffdf8" stroke="#d8d1c2" stroke-width=".6"><title>${tieuDe}</title></path>`);
    // Chữ chạy theo bán kính (ô 15° chỉ rộng ~48px); nửa trái quay ngược để không lộn đầu. Tối đa 4 dòng.
    const rad = (g * Math.PI) / 180;
    const rot = g > 180 ? g + 90 : g - 90;
    const hien = s.than.length > 4 ? [...s.than.slice(0, 3), { ten: `+${s.than.length - 3} thần sát`, loai: 'them' }] : s.than;
    hien.forEach((t, i) => {
      const lech = (i - (hien.length - 1) / 2) * 10.5;
      const tx = (185 * Math.sin(rad) + lech * Math.cos(rad)).toFixed(1);
      const ty = (-185 * Math.cos(rad) + lech * Math.sin(rad)).toFixed(1);
      p.push(`<text x="${tx}" y="${ty}" transform="rotate(${rot} ${tx} ${ty})" dominant-baseline="central" class="lb-than ${t.loai}">${TEN_NGAN[t.ten] || t.ten}</text>`);
    });
  }
  const giua = SAO_CUU[n.cuuTinh];
  p.push(`<circle r="48" fill="#f1c232" stroke="#232c55" stroke-width="1.2"/>
    <text y="6" class="lb-giua">${n.cuuTinh}</text><text y="26" class="lb-sao">${giua.ten}</text>`);
  const chuGiai = [4, 3, 2, 1, 0].map((m) => `<span><i style="background:${MAU_MUC[m]}"></i>${C.MUC[m].ten}</span>`).join('');
  return `<svg viewBox="-264 -264 528 528" role="img" aria-label="La bàn phi tinh năm ${n.tenNam}">${p.join('')}</svg>
    <div class="chu-giai">${chuGiai}</div>
    <p class="tom-tat-huong">${tomTatHuong(n)}</p>`;
}

function tomTatHuong(n) {
  const tot = [], xau = [];
  for (const c of CUNG) {
    const sao = n.phiTinh[c.ten];
    (SAO_CUU[sao].muc >= 3 ? tot : SAO_CUU[sao].muc <= 1 ? xau : []).push(`${c.huong} (${SAO_CUU[sao].ten})`);
  }
  const o = (...ten) => n.son.filter((s) => s.than.some((t) => ten.includes(t.ten))).map((s) => s.ten).join(', ') || '–';
  return `<b>Phi tinh tốt:</b> ${tot.join(', ')}. <b>Phi tinh xấu:</b> ${xau.join(', ')}. `
    + `Thái Tuế ở ${o('Thái Tuế')}, Tuế Phá ở ${o('Tuế Phá')}, Tam Sát ở ${o('Kiếp Sát', 'Tai Sát', 'Tuế Sát')}, `
    + `Đại Tướng Quân ở ${o('Đại Tướng Quân')}; Tuế Đức ở ${o('Tuế Đức')}.`;
}

// Tên dài viết gọn trên vòng la bàn (bảng thần sát và chú thích vẫn ghi đủ).
const TEN_NGAN = {
  'Phù Thiên Không Vong': 'Phù Thiên KV', 'Tuần Sơn La Hầu': 'Tuần Sơn LH', 'Âm Phủ Thái Tuế': 'Âm Phủ TT',
  'Phá Bại Ngũ Quỷ': 'Phá Bại NQ', 'Dương Quý Nhân': 'Dương Quý', 'Âm Quý Nhân': 'Âm Quý',
  'Thiên Quan Phù': 'Thiên Q.Phù', 'Địa Quan Phù': 'Địa Q.Phù',
};

function veBangSon(n) {
  const dong = n.son.map((s) => {
    const cat = s.than.filter((t) => t.loai === 'cat').map((t) => t.ten).join(', ');
    const hung = s.than.filter((t) => t.loai === 'hung').map((t) => t.ten).join(', ');
    return `<tr><th><span class="o mau ${C.MUC[s.muc].lop}"><b>${s.ten}</b></span></th>
      <td class="cat">${cat || '–'}</td><td>${hung || '–'}</td><td class="so">${s.diem > 0 ? '+' : ''}${s.diem}</td></tr>`;
  }).join('');
  $('#bang-son').innerHTML = `<summary>Thần sát 24 sơn năm ${n.tenNam}</summary>
    <p class="nhat">Theo niên biểu trong <i>Khâm Định Hiệp Kỷ Biện Phương Thư</i> (quyển 14–19). Điểm: Tuế Đức +3, Tuế Đức Hợp +2, cát thần khác +1;
    Thái Tuế, Tuế Phá −4; Tam Sát −3; Đại Tướng Quân −2; hung thần khác −1. Từ +3: rất tốt, +1/+2: tốt, 0/−1: bình, −2: xấu, từ −3: rất xấu.</p>
    <table class="bang-son"><thead><tr><th>Sơn</th><th>Cát thần</th><th>Hung thần</th><th>Điểm</th></tr></thead><tbody>${dong}</tbody></table>`;
}

// ---------------------------------------------------------------- 12 tháng
function suKienTheoNgay(y) {
  const map = new Map();
  for (const sk of st.suKien) {
    for (const lan of S.lanTrongNam(sk, y)) {
      const k = `${lan.d}/${lan.m}`;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push({ sk, lan });
    }
  }
  return map;
}

function veThang() {
  const y = st.nam;
  const skMap = suKienTheoNgay(y);
  const ddMap = new Map(); // "d/m" → ["Lan ngày 2", …]
  for (const ck of st.denDo) {
    for (const [k, n] of S.ngayDenDoTrongNam(ck, y)) {
      if (!ddMap.has(k)) ddMap.set(k, []);
      ddMap.get(k).push(`${ck.ten || 'Đèn đỏ'} ngày ${n}`);
    }
  }
  const html = [];
  for (let m = 1; m <= 12; m++) {
    const ngays = st.ngays.filter((n) => n.m === m);
    const thangAm = [];
    for (const n of ngays) {
      const t = `${A.TEN_THANG_AM[n.am.thang]}${n.am.nhuan ? ' nhuận' : ''}`;
      if (!thangAm.includes(t)) thangAm.push(t);
    }
    const soTot = ngays.filter((n) => n.muc >= 3).length;
    const lech = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const o = [];
    for (let i = 0; i < lech; i++) o.push('<span class="o trong"></span>');
    for (const n of ngays) {
      const amTxt = n.am.ngay === 1 ? `${n.am.ngay}/${n.am.thang}${n.am.nhuan ? 'N' : ''}` : n.am.ngay;
      const hn = n.d === HN.d && n.m === HN.m && n.y === HN.y ? ' hom-nay' : '';
      const sk = skMap.get(`${n.d}/${n.m}`);
      const dd0 = ddMap.get(`${n.d}/${n.m}`);
      const tieuDe = [`${C.MUC[n.muc].ten}`, ...n.le.map((l) => l[0]), ...(sk || []).map((x) => x.sk.ten),
        ...(dd0 ? [`Đèn đỏ (dự kiến): ${dd0.join(', ')}`] : [])].join(' · ');
      o.push(`<button class="o ${C.MUC[n.muc].lop}${hn}${n.thu === 0 ? ' cn' : ''}${dd0 ? ' den-do' : ''}" data-d="${n.d}" data-m="${n.m}" title="${esc(tieuDe)}">
        <b>${n.d}</b><small>${amTxt}</small>${n.le.length ? `<i>${n.le[0][1]}</i>` : ''}${sk ? '<em class="cham"></em>' : ''}</button>`);
    }
    html.push(`<article class="thang">
      <header><span class="dau-thang ${MAU_THANG[(m - 1) % 3]}"></span><h3>Tháng ${m}</h3>
        <span class="am">Âm lịch: ${thangAm.join(' – ')}</span>
        <span class="dem" title="Số ngày tốt và rất tốt">${soTot}</span></header>
      <div class="thu">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((t) => `<span>${t}</span>`).join('')}</div>
      <div class="luoi">${o.join('')}</div>
    </article>`);
  }
  $('#luoi-thang').innerHTML = html.join('');
}

// ---------------------------------------------------------------- chân trang
function veChan() {
  const dem = [0, 0, 0, 0, 0];
  for (const n of st.ngays) dem[n.muc]++;
  $('#muc-ngay').innerHTML = [4, 3, 2, 1, 0].map((m) => `<li><span class="o mau ${C.MUC[m].lop}"><b>15</b></span>${C.MUC[m].ten}<span class="so-ngay">${dem[m]} ngày</span></li>`).join('');

  const ratTot = st.ngays.filter((n) => n.muc === 4);
  $('#ngay-rat-tot').innerHTML = ratTot.map((n) => `<button class="rt" data-d="${n.d}" data-m="${n.m}">
      <span class="o mau lv4"><b>${n.d}</b></span><span>${A.THU[n.thu]} · ${n.d}/${n.m}<small>Âm ${n.am.ngay}/${n.am.thang}${n.am.nhuan ? 'N' : ''}</small></span></button>`).join('')
    || '<p class="nhat">Không có ngày rất tốt.</p>';

  const le = [];
  for (const n of st.ngays) for (const [ten] of n.le) le.push([ten, n]);
  $('#le-tet').innerHTML = le.map(([ten, n]) => `<li><span>${ten}</span><b>${n.d}/${n.m}</b></li>`).join('');
}

// ---------------------------------------------------------------- hôm nay + quẻ/bài
function veHao(que) {
  const dongs = [];
  for (let i = 5; i >= 0; i--) {
    const dong = que.dong.includes(i + 1);
    dongs.push(`<div class="hao ${que.hao[i] ? 'duong' : 'am'}${dong ? ' dong' : ''}"><span></span><span></span></div>`);
  }
  return `<div class="que-hinh" aria-label="Hình quẻ">${dongs.join('')}</div>`;
}

function veHomNay() {
  const n = C.thongTinNgay(HN.d, HN.m, HN.y);
  const gio = n.gioHD.map((z) => `${A.CHI[z]}`).join(', ');
  $('#hom-nay-ngay').innerHTML = `
    <div class="hn-so">${HN.d}</div>
    <div>
      <div class="hn-thu">${A.THU_DAY_DU[n.thu]}, ${dd(HN.d)}/${dd(HN.m)}/${HN.y}</div>
      <div>Âm lịch <b>${n.am.ngay}/${n.am.thang}${n.am.nhuan ? ' nhuận' : ''}</b> · ngày ${A.canChi(...n.ngayCC)}, tháng ${A.canChi(...n.thangCC)}, năm ${A.canChi(...n.namCC)}</div>
      <div><span class="pill ${C.MUC[n.muc].lop}">${C.MUC[n.muc].ten}</span> ${n.than} ${n.hoangDao ? 'hoàng đạo' : 'hắc đạo'} · Trực ${C.TRUC[n.truc][0]} · Sao ${C.TU_28[n.tu][0]}</div>
      <div class="nhat">Giờ hoàng đạo: ${gio}</div>
      <button class="lien-ket" data-d="${HN.d}" data-m="${HN.m}" data-y="${HN.y}">Xem chi tiết</button>
    </div>`;
}

function veQueBai() {
  const q = st.que;
  const qn = st.queNgay;
  $('#que-thoi-diem').textContent = `${dd(qn.d)}/${dd(qn.m)}/${qn.y} giờ ${A.CHI[Q.chiGio(qn.gio)]}`;
  if (q) {
    $('#que-kq').innerHTML = `${veHao(q)}
      <div class="que-chu">
        <div class="que-ten">${q.so}. ${q.ten}</div>
        <div>${q.y}</div>
        <div class="nhat">Hào động ${q.dong.join(', ') || '–'}${q.soBien ? ` → biến ${q.soBien}. ${Q.tenQue(q.soBien)}` : ''} · hỗ ${q.soHo}. ${Q.tenQue(q.soHo)}</div>
        ${q.theDung ? `<div class="nhat">Thể ${q.theDung.the} – Dụng ${q.theDung.dung}: ${q.theDung.kq[0]} <b>(${q.theDung.kq[1]})</b></div>` : ''}
      </div>`;
  }
  const b = st.bai;
  $('#bai-kq').innerHTML = b ? b.la.map((l) => `<div class="la${l.nguocChieu ? ' nguoc' : ''}">
      <div class="la-vt">${l.vt}</div>
      <div class="la-ten">${l.vi}</div><div class="nhat">${l.en}${l.nguocChieu ? ' · ngược' : ''}</div>
      <div>${l.nguocChieu ? l.nguoc : l.xuoi}</div></div>`).join('')
    : '<p class="nhat">Bấm “Rút bài” để rút.</p>';
}

function gieoQueTheoNgay() {
  const qn = st.queNgay;
  st.que = Q.maiHoaThoiGian(qn.d, qn.m, qn.y, qn.gio);
  veQueBai();
}

// ---------------------------------------------------------------- hộp chi tiết ngày
function moNgay(d, m, y = st.nam) {
  const n = C.thongTinNgay(d, m, y);
  const sk = (suKienTheoNgay(y).get(`${d}/${m}`) || []);
  const gio = n.gioHD.map((z) => `<span class="chip">${A.CHI[z]} <small>${C.KHUNG_GIO(z)}</small></span>`).join('');
  const ly = n.ly.map(([v, t]) => `<li class="${v > 0 ? 'cong' : 'tru'}">${v === 0 ? '!' : (v > 0 ? '+' : '') + v} ${t}</li>`).join('');
  $('#hop-ngay .noi-dung').innerHTML = `
    <div class="hop-dau ${C.MUC[n.muc].lop}">
      <div class="hop-so">${d}</div>
      <div><div class="hn-thu">${A.THU_DAY_DU[n.thu]}, ${dd(d)}/${dd(m)}/${y}</div>
      <div>Âm lịch ${n.am.ngay} tháng ${A.TEN_THANG_AM[n.am.thang]}${n.am.nhuan ? ' (nhuận)' : ''} năm ${A.canChi(...n.namCC)}</div>
      <div class="pill">${C.MUC[n.muc].ten}</div></div>
    </div>
    ${n.le.length ? `<div class="hop-le">${n.le.map((l) => `<span class="chip hong">${l[0]}</span>`).join('')}</div>` : ''}
    ${(() => {
      const chips = st.denDo.filter((ck) => S.ngayThuTrongKy(ck, n.jd))
        .map((ck) => `<span class="chip den-do">Đèn đỏ${ck.ten ? ` ${esc(ck.ten)}` : ''} ngày ${S.ngayThuTrongKy(ck, n.jd)}/${ck.soNgay} (dự kiến)</span>`);
      return chips.length ? `<div class="hop-le">${chips.join('')}</div>` : '';
    })()}
    ${sk.length ? `<ul class="hop-sk">${sk.map((x) => `<li>
      <span class="chip xanh">${esc(x.sk.ten)}${S.lanThu(x.sk, x.lan) ? ` (lần ${S.lanThu(x.sk, x.lan)})` : ''}</span>
      <span class="nhat">${S.moTaNgay(x.sk)}</span>
      <button class="nut nho phu" data-sua="${x.sk.id}">Sửa</button>
      <button class="nut nho xoa" data-xoa="${x.sk.id}">Xoá</button></li>`).join('')}</ul>` : ''}
    <dl class="bang-ngay">
      <dt>Ngày</dt><dd>${A.canChi(...n.ngayCC)} – ${n.napAmNgay}</dd>
      <dt>Tháng</dt><dd>${A.canChi(...n.thangCC)}</dd>
      <dt>Tiết khí</dt><dd>${A.TIET_KHI[n.tietKhi]}${n.giaoTiet >= 0 ? ' (giao tiết hôm nay)' : ''}</dd>
      <dt>Trực nhật</dt><dd>${n.than} – ${n.hoangDao ? 'hoàng đạo' : 'hắc đạo'}</dd>
      <dt>Trực</dt><dd>${C.TRUC[n.truc][0]}: ${C.TRUC[n.truc][2]}</dd>
      <dt>Sao</dt><dd>${C.TU_28[n.tu][0]} ${C.TU_28[n.tu][1]} (${C.TU_28[n.tu][2] > 0 ? 'cát' : 'hung'})</dd>
      <dt>Ngày kỵ</dt><dd>${n.ky.join(', ') || 'Không'}</dd>
      <dt>Xung tuổi</dt><dd>${A.CHI[n.xungTuoi]}</dd>
    </dl>
    <h4>Giờ hoàng đạo</h4><div class="chips">${gio}</div>
    <details><summary>Vì sao chấm “${C.MUC[n.muc].ten}” (tổng ${n.diem} điểm)</summary><ul class="ly-do">${ly}</ul></details>
    <div class="hop-nut">
      <button class="nut" data-viec="gieo" data-d="${d}" data-m="${m}" data-y="${y}">Gieo quẻ ngày này</button>
      <button class="nut phu" data-viec="them-duong" data-d="${d}" data-m="${m}">Thêm ngày riêng (dương ${d}/${m})</button>
      <button class="nut phu" data-viec="them-am" data-d="${n.am.ngay}" data-m="${n.am.thang}">Thêm ngày giỗ (âm ${n.am.ngay}/${n.am.thang})</button>
    </div>`;
  $('#hop-ngay').showModal();
}

// ---------------------------------------------------------------- ngày riêng
function veNgayRieng() {
  const khung = $('#ds-ngay-rieng');
  if (!st.cloud) {
    khung.innerHTML = '<p class="nhat">Không tải được Firebase. Phần ngày riêng và thông báo cần có mạng.</p>';
    return;
  }
  if (!st.user) {
    khung.innerHTML = '<p>Đăng nhập Google để lưu ngày sinh nhật, kỷ niệm (dương lịch), ngày giỗ (âm lịch) và nhận thông báo trước <b>7, 3 và 1 ngày</b>.</p><button class="nut" id="nut-dang-nhap-2">Đăng nhập Google</button>';
    return;
  }
  const ds = st.suKien.map((sk) => ({ sk, lan: S.lanToi(sk, HN.d, HN.m, HN.y) }))
    .sort((a, b) => (a.lan?.conLai ?? 9999) - (b.lan?.conLai ?? 9999));
  khung.innerHTML = ds.length ? `<ul class="ds-sk">${ds.map(({ sk, lan }) => {
    const thu = lan && S.lanThu(sk, lan);
    return `<li>
      <span class="loai ${sk.loai}">${sk.loai === 'am' ? 'Âm' : 'Dương'}</span>
      <div class="sk-ten"><b>${esc(sk.ten)}</b>${thu ? ` <small>lần ${thu}</small>` : ''}
        <div class="nhat">${S.moTaNgay(sk)}${lan ? ` → ${dd(lan.d)}/${dd(lan.m)}/${lan.y}` : ''}${sk.ghiChu ? ` · ${esc(sk.ghiChu)}` : ''}</div></div>
      <span class="con-lai">${lan ? (lan.conLai === 0 ? 'Hôm nay' : `còn ${lan.conLai} ngày`) : ''}</span>
      <button class="nut nho phu" data-sua="${sk.id}">Sửa</button>
      <button class="nut nho xoa" data-xoa="${sk.id}">Xoá</button></li>`;
  }).join('')}</ul>` : '<p class="nhat">Chưa có ngày riêng nào.</p>';
}

function moFormSuKien(goc = {}) {
  const f = $('#form-sk');
  f.reset();
  f.id.value = goc.id || '';
  f.ten.value = goc.ten || '';
  f.loai.value = goc.loai || 'duong';
  f.ngay.value = goc.ngay || HN.d;
  f.thang.value = goc.thang || HN.m;
  f.namGoc.value = goc.namGoc || '';
  f.ghiChu.value = goc.ghiChu || '';
  const nhac = goc.nhac || S.MOC_NHAC;
  for (const cb of f.querySelectorAll('[name=nhac]')) cb.checked = nhac.includes(Number(cb.value));
  capNhatGoiYForm();
  $('#hop-su-kien').showModal();
}

function capNhatGoiYForm() {
  const f = $('#form-sk');
  const am = f.loai.value === 'am';
  f.ngay.max = am ? 30 : 31;
  $('#goi-y-nam').textContent = am ? 'Năm âm lịch của ngày mất (để tính giỗ lần thứ mấy)' : 'Năm sinh / năm cưới (để tính lần thứ mấy)';
  $('#goi-y-loai').textContent = am ? 'Ngày giỗ: hằng năm tự đổi sang ngày dương tương ứng. Tháng thiếu không có ngày 30 thì nhắc ngày 29.'
    : 'Sinh nhật, kỷ niệm: lặp lại đúng ngày dương mỗi năm.';
}

async function luuFormSuKien(ev) {
  ev.preventDefault();
  const f = ev.target;
  const sk = {
    id: f.id.value || undefined,
    ten: f.ten.value.trim().slice(0, 100),
    loai: f.loai.value,
    ngay: Number(f.ngay.value),
    thang: Number(f.thang.value),
    ghiChu: f.ghiChu.value.trim().slice(0, 200),
    nhac: [...f.querySelectorAll('[name=nhac]:checked')].map((c) => Number(c.value)),
  };
  if (f.namGoc.value) sk.namGoc = Number(f.namGoc.value);
  if (!sk.ten) return;
  if (!sk.id) delete sk.id;
  try {
    await st.cloud.luuSuKien(st.user.uid, sk);
    $('#hop-su-kien').close();
  } catch (e) {
    thongBao(`Không lưu được: ${e.message}`);
  }
}

// ---------------------------------------------------------------- đèn đỏ
// Ô ngày dạng chữ dd/mm/yyyy (ô type=date hiện theo ngôn ngữ trình duyệt nên không dùng để hiển thị).
const ngayInput = (d, m, y) => `${dd(d)}/${dd(m)}/${y}`;
function docNgayInput(s) {
  const k = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!k) return null;
  const [d, m, y] = [Number(k[1]), Number(k[2]), Number(k[3])];
  if (m < 1 || m > 12 || d < 1 || d > A.soNgayTrongThang(m, y) || y < 2000 || y > 2200) return null;
  return { d, m, y };
}
// Gõ số thì tự chèn dấu "/": 05122026 → 05/12/2026.
function dinhDangKhiGo(o) {
  const so = o.value.replace(/\D/g, '').slice(0, 8);
  o.value = [so.slice(0, 2), so.slice(2, 4), so.slice(4)].filter(Boolean).join('/');
}

const tenDenDo = (ck) => (ck.ten ? `đèn đỏ của ${ck.ten}` : 'đèn đỏ');

function veDenDo() {
  const k = $('#den-do');
  $('#nut-den-do').hidden = !st.user;
  if (!st.user || !st.denDo.length) { k.hidden = true; k.innerHTML = ''; return; }
  const jdHN = A.jdFromDate(HN.d, HN.m, HN.y);
  const ds = st.denDo.map((ck) => ({ ck, ky: S.kyToi(ck, HN.d, HN.m, HN.y), dangKy: S.ngayThuTrongKy(ck, jdHN) }))
    .sort((a, b) => (a.dangKy ? -1 : a.ky.conLai) - (b.dangKy ? -1 : b.ky.conLai));
  k.hidden = false;
  k.innerHTML = ds.map(({ ck, ky, dangKy }) => {
    const [kd, km, ky2] = A.jdToDate(ky.jd + ck.soNgay - 1);
    const nhac = (Array.isArray(ck.nhac) ? ck.nhac : S.MOC_DEN_DO)
      .map((v) => (v === 0 ? 'đúng ngày' : `trước ${v} ngày`)).join(', ') || 'không nhắc';
    return `<div class="den-do-the">
      <div class="dd-dau"><span class="dd-cham"></span><b>Đèn đỏ${ck.ten ? ` – ${esc(ck.ten)}` : ''}</b>
        <span class="con-lai">${dangKy ? `Đang ngày ${dangKy}/${ck.soNgay}` : ky.conLai === 0 ? 'Hôm nay' : `còn ${ky.conLai} ngày`}</span></div>
      <div class="nhat">Kỳ tới dự kiến: ${dd(ky.d)}/${dd(ky.m)} – ${dd(kd)}/${dd(km)}/${ky2} · ${ck.soNgay} ngày, chu kỳ ${ck.chuKy} ngày · Nhắc ${nhac}.
        Kỳ gần nhất bắt đầu ${dd(ck.bd)}/${dd(ck.bm)}/${ck.by}.${ck.ten ? '' : ' <b>Bấm Sửa để thêm tên.</b>'}</div>
      <div class="hop-nut">
        <button class="nut nho" data-dd-hom-nay="${ck.id}">Có kinh hôm nay</button>
        <button class="nut nho phu" data-dd-sua="${ck.id}">Sửa</button>
        <button class="nut nho xoa" data-dd-xoa="${ck.id}">Xoá</button>
      </div></div>`;
  }).join('');
}

function moFormDenDo(ck = null) {
  const f = $('#form-dd');
  f.reset();
  f.id.value = ck?.id || '';
  f.ten.value = ck?.ten || '';
  if (ck) {
    f.batDau.value = ngayInput(ck.bd, ck.bm, ck.by);
    const [d, m, y] = A.jdToDate(S.jdBatDau(ck) + ck.soNgay - 1);
    f.ketThuc.value = ngayInput(d, m, y);
    f.chuKy.value = ck.chuKy;
  } else {
    f.batDau.value = ngayInput(HN.d, HN.m, HN.y);
    const [d, m, y] = A.jdToDate(A.jdFromDate(HN.d, HN.m, HN.y) + 4);
    f.ketThuc.value = ngayInput(d, m, y);
  }
  const nhac = ck && Array.isArray(ck.nhac) ? ck.nhac : S.MOC_DEN_DO;
  for (const cb of f.querySelectorAll('[name=nhac]')) cb.checked = nhac.includes(Number(cb.value));
  capNhatTomTatDenDo();
  $('#hop-den-do').showModal();
}

// Đọc form → bản ghi, hoặc chuỗi lỗi.
function docFormDenDo() {
  const f = $('#form-dd');
  if (!f.batDau.value || !f.ketThuc.value) return 'Chọn ngày bắt đầu và ngày hết kinh.';
  const b = docNgayInput(f.batDau.value), e = docNgayInput(f.ketThuc.value);
  if (!b) return 'Ngày bắt đầu chưa đúng dạng dd/mm/yyyy.';
  if (!e) return 'Ngày hết kinh chưa đúng dạng dd/mm/yyyy.';
  const soNgay = A.jdFromDate(e.d, e.m, e.y) - A.jdFromDate(b.d, b.m, b.y) + 1;
  const chuKy = Number(f.chuKy.value);
  if (soNgay < 1) return 'Ngày hết kinh phải sau hoặc trùng ngày bắt đầu.';
  if (soNgay > 15) return 'Số ngày hành kinh quá 15 ngày, hãy kiểm tra lại.';
  if (!(chuKy >= 15 && chuKy <= 60)) return 'Chu kỳ phải từ 15 đến 60 ngày.';
  if (soNgay >= chuKy) return 'Số ngày hành kinh phải ngắn hơn chu kỳ.';
  return {
    id: f.id.value || undefined,
    ten: f.ten.value.trim().slice(0, 50),
    bd: b.d, bm: b.m, by: b.y, soNgay, chuKy,
    nhac: [...f.querySelectorAll('[name=nhac]:checked')].map((c) => Number(c.value)),
  };
}

function capNhatTomTatDenDo() {
  const ck = docFormDenDo();
  if (typeof ck === 'string') { $('#dd-tom-tat').textContent = ck; return; }
  const ky = S.kyToi(ck, HN.d, HN.m, HN.y);
  $('#dd-tom-tat').textContent = `${ck.soNgay} ngày hành kinh. Kỳ tới dự kiến bắt đầu ${dd(ky.d)}/${dd(ky.m)}/${ky.y}.`;
}

async function luuDenDo(ck) {
  try {
    await st.cloud.luuDenDo(st.user.uid, ck);
    return true;
  } catch (e) {
    thongBao(`Không lưu được: ${e.code || e.message}`);
    return false;
  }
}

async function luuFormDenDo(ev) {
  ev.preventDefault();
  const ck = docFormDenDo();
  if (typeof ck === 'string') { thongBao(ck); return; }
  if (!ck.ten) { thongBao('Nhập tên người.'); return; }
  if (await luuDenDo(ck)) { $('#hop-den-do').close(); thongBao(`Đã lưu ${tenDenDo(ck)}.`); }
}

async function batDauKyHomNay(cu) {
  const jdHN = A.jdFromDate(HN.d, HN.m, HN.y);
  const cach = jdHN - S.jdBatDau(cu);
  if (cach === 0) { thongBao('Kỳ hiện tại đã bắt đầu hôm nay rồi.'); return; }
  if (!confirm(`Ghi nhận ${tenDenDo(cu)} bắt đầu hôm nay ${dd(HN.d)}/${dd(HN.m)}/${HN.y}?`)) return;
  const ck = {
    id: cu.id, bd: HN.d, bm: HN.m, by: HN.y, soNgay: cu.soNgay, chuKy: cu.chuKy, nhac: Array.isArray(cu.nhac) ? cu.nhac : S.MOC_DEN_DO,
  };
  if (cu.ten) ck.ten = cu.ten;
  if (await luuDenDo(ck)) {
    thongBao(cach >= 15 && cach <= 60
      ? `Đã ghi nhận. Kỳ vừa rồi dài ${cach} ngày (đang đặt chu kỳ ${cu.chuKy} ngày, bấm Sửa nếu muốn đổi).`
      : 'Đã ghi nhận kỳ mới.');
  }
}

async function capNhatNutThongBao() {
  const nut = $('#nut-thong-bao');
  const tt = $('#tt-thong-bao');
  if (!st.cloud || !st.user) { nut.hidden = true; tt.textContent = ''; return; }
  nut.hidden = false;
  const hoTro = await st.cloud.hoTroThongBao();
  if (!hoTro) {
    nut.disabled = true;
    tt.textContent = /iPhone|iPad/.test(navigator.userAgent)
      ? 'iPhone: mở bằng Safari → nút Chia sẻ → “Thêm vào MH chính”, rồi mở app từ màn hình chính để bật thông báo.'
      : 'Trình duyệt này chưa hỗ trợ thông báo đẩy.';
    return;
  }
  nut.disabled = false;
  tt.textContent = Notification.permission === 'granted' ? 'Thiết bị này đã bật thông báo (gửi khoảng 7 giờ sáng).' : 'Thiết bị này chưa bật thông báo.';
}

// ---------------------------------------------------------------- tài khoản
function veTaiKhoan() {
  const k = $('#tai-khoan');
  if (!st.cloud) { k.innerHTML = ''; return; }
  k.innerHTML = st.user
    ? `<span class="ten-tk">${esc(st.user.displayName || 'Đã đăng nhập')}</span><button class="nut nho phu" id="nut-dang-xuat">Đăng xuất</button>`
    : '<button class="nut nho" id="nut-dang-nhap">Đăng nhập</button>';
}

let huySuKien = null;
let huyDenDo = null;
async function khoiDongCloud() {
  try {
    // Bản build: CLOUD_URL do tools/build.mjs gán; chạy thẳng web/ thì nạp ./cloud.js.
    // eslint-disable-next-line no-undef
    st.cloud = await import(typeof CLOUD_URL !== 'undefined' ? CLOUD_URL : './cloud.js');
  } catch (e) {
    console.warn('Không tải được Firebase', e);
    veNgayRieng();
    return;
  }
  st.cloud.theoDoiNguoiDung((u) => {
    st.user = u;
    if (huySuKien) { huySuKien(); huySuKien = null; }
    if (huyDenDo) { huyDenDo(); huyDenDo = null; }
    st.suKien = [];
    st.denDo = [];
    if (u) {
      huySuKien = st.cloud.theoDoiSuKien(u.uid, (ds) => {
        st.suKien = ds;
        veNgayRieng();
        veThang();
      }, (e) => thongBao(`Lỗi đọc dữ liệu: ${e.message}`));
      huyDenDo = st.cloud.theoDoiDenDo(u.uid, (ds) => {
        st.denDo = ds.filter((ck) => ck.chuKy >= 15 && ck.soNgay >= 1);
        veDenDo();
        veThang();
      }, (e) => thongBao(`Lỗi đọc đèn đỏ: ${e.message}`));
    }
    veTaiKhoan();
    veDenDo();
    veNgayRieng();
    veThang();
    capNhatNutThongBao();
  });
  st.cloud.nhanThongBaoKhiMo((n) => thongBao(`${n.title || ''} – ${n.body || ''}`));
  st.cloud.ketQuaDangNhap().catch((e) => thongBao(`Đăng nhập lỗi: ${e.code || e.message}`));
}

function thongBao(txt) {
  const t = $('#toast');
  t.textContent = txt;
  t.hidden = false;
  clearTimeout(thongBao.h);
  thongBao.h = setTimeout(() => { t.hidden = true; }, 6000);
}

// ---------------------------------------------------------------- khởi động
function veNam() {
  st.ngays = C.ngayTrongNam(st.nam);
  $('#nam-hien').textContent = st.nam;
  document.title = `Lịch Vạn Niên ${st.nam}`;
  veThongTinNam(thongTinNam(st.nam));
  veThang();
  veChan();
}

function doiNam(y) {
  st.nam = y;
  history.replaceState(null, '', `?nam=${y}`);
  veNam();
}

function ganSuKien() {
  $('#nam-truoc').onclick = () => doiNam(st.nam - 1);
  $('#nam-sau').onclick = () => doiNam(st.nam + 1);
  $('#ve-hom-nay').onclick = () => doiNam(HN.y);

  document.addEventListener('click', async (e) => {
    const o = e.target.closest('.o[data-d], .rt[data-d]');
    if (o) { moNgay(Number(o.dataset.d), Number(o.dataset.m)); return; }
    const lk = e.target.closest('.lien-ket[data-d]');
    if (lk) { moNgay(Number(lk.dataset.d), Number(lk.dataset.m), Number(lk.dataset.y)); return; }
    const v = e.target.closest('[data-viec]');
    if (v) {
      const { viec } = v.dataset;
      const d = Number(v.dataset.d), m = Number(v.dataset.m);
      $('#hop-ngay').close();
      if (viec === 'gieo') {
        st.queNgay = { d, m, y: Number(v.dataset.y), gio: new Date().getHours() };
        gieoQueTheoNgay();
        $('#que-bai').scrollIntoView({ behavior: 'smooth' });
      } else if (!st.user) {
        $('#ngay-rieng').scrollIntoView({ behavior: 'smooth' });
        thongBao('Đăng nhập để lưu ngày riêng.');
      } else {
        moFormSuKien({ loai: viec === 'them-am' ? 'am' : 'duong', ngay: d, thang: m });
      }
      return;
    }
    if (e.target.closest('#nut-dang-nhap, #nut-dang-nhap-2')) {
      try { await st.cloud.dangNhap(); } catch (err) { thongBao(`Đăng nhập lỗi: ${err.code || err.message}`); }
      return;
    }
    if (e.target.closest('#nut-dang-xuat')) { st.cloud.dangXuat(); return; }
    const sua = e.target.closest('[data-sua]');
    if (sua) {
      const sk = st.suKien.find((s) => s.id === sua.dataset.sua);
      if (!sk) { thongBao('Không tìm thấy ngày này, có thể đã bị xoá.'); return; }
      $('#hop-ngay').close();
      moFormSuKien(sk);
      return;
    }
    const xoa = e.target.closest('[data-xoa]');
    if (xoa) {
      const sk = st.suKien.find((s) => s.id === xoa.dataset.xoa);
      if (!sk) { thongBao('Không tìm thấy ngày này, có thể đã bị xoá.'); return; }
      if (!st.user) { thongBao('Phiên đăng nhập đã hết, hãy đăng nhập lại.'); return; }
      if (!confirm(`Xoá “${sk.ten}”?`)) return;
      xoa.disabled = true;
      try {
        await st.cloud.xoaSuKien(st.user.uid, sk.id);
        $('#hop-ngay').close();
        thongBao(`Đã xoá “${sk.ten}”.`);
      } catch (err) {
        xoa.disabled = false;
        thongBao(`Không xoá được: ${err.code || err.message}`);
      }
      return;
    }
    if (e.target.closest('.dong-hop')) e.target.closest('dialog').close();
  });

  for (const dlg of document.querySelectorAll('dialog')) {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  $('#nut-them-sk').onclick = () => {
    if (!st.user) { thongBao('Đăng nhập để lưu ngày riêng.'); return; }
    moFormSuKien();
  };
  $('#form-sk').addEventListener('submit', luuFormSuKien);

  $('#nut-den-do').onclick = () => {
    if (!st.user) { thongBao('Đăng nhập để dùng nhắc đèn đỏ.'); return; }
    moFormDenDo();
  };
  $('#form-dd').addEventListener('submit', luuFormDenDo);
  $('#form-dd').addEventListener('input', (e) => {
    if (e.target.classList.contains('ngay-chu')) dinhDangKhiGo(e.target);
    if (e.target.classList.contains('chon-lich') && e.target.value) {
      const [y, m, d] = e.target.value.split('-').map(Number);
      e.target.parentElement.querySelector('.ngay-chu').value = ngayInput(d, m, y);
    }
    capNhatTomTatDenDo();
  });
  // Nút lịch: mở bộ chọn ngày của trình duyệt, kết quả ghi lại vào ô chữ dd/mm/yyyy.
  $('#form-dd').addEventListener('click', (e) => {
    const nut = e.target.closest('.nut-lich');
    if (!nut) return;
    e.preventDefault();
    const o = nut.parentElement;
    const chon = o.querySelector('.chon-lich');
    const n = docNgayInput(o.querySelector('.ngay-chu').value);
    chon.value = n ? `${n.y}-${dd(n.m)}-${dd(n.d)}` : '';
    try { chon.showPicker(); } catch { chon.focus(); chon.click(); }
  });
  $('#den-do').addEventListener('click', async (e) => {
    const nut = e.target.closest('[data-dd-sua], [data-dd-hom-nay], [data-dd-xoa]');
    if (!nut) return;
    const id = nut.dataset.ddSua || nut.dataset.ddHomNay || nut.dataset.ddXoa;
    const ck = st.denDo.find((x) => x.id === id);
    if (!ck) { thongBao('Không tìm thấy mục này, có thể đã bị xoá.'); return; }
    if (nut.dataset.ddSua) moFormDenDo(ck);
    else if (nut.dataset.ddHomNay) batDauKyHomNay(ck);
    else {
      if (!confirm(`Xoá ${tenDenDo(ck)} và tắt nhắc?`)) return;
      try { await st.cloud.xoaDenDo(st.user.uid, ck.id); thongBao(`Đã xoá ${tenDenDo(ck)}.`); } catch (err) { thongBao(`Không xoá được: ${err.code || err.message}`); }
    }
  });
  for (const r of document.querySelectorAll('#form-sk [name=loai]')) r.addEventListener('change', capNhatGoiYForm);

  $('#nut-thong-bao').onclick = async () => {
    try {
      await st.cloud.batThongBao(st.user.uid);
      thongBao('Đã bật thông báo cho thiết bị này.');
    } catch (err) {
      thongBao(err.message);
    }
    capNhatNutThongBao();
  };

  $('#nut-gieo-lai').onclick = () => {
    st.queNgay = { ...HN, gio: new Date().getHours() };
    gieoQueTheoNgay();
  };
  $('#nut-gieo-xu').onclick = () => { st.que = Q.gieoXu(); veQueBai(); };
  $('#nut-rut-bai').onclick = () => { st.bai = Q.rutBai($('#chon-trai').value); veQueBai(); };
  $('#nut-chep').onclick = async () => {
    const qn = st.queNgay;
    const txt = Q.vanBanHoiThay($('#cau-hoi').value.trim(), `${dd(qn.d)}/${dd(qn.m)}/${qn.y} ${dd(qn.gio)}:00`, st.que, st.bai);
    try {
      await navigator.clipboard.writeText(txt);
      thongBao('Đã chép. Dán vào Claude Code để @xem-que luận giải.');
    } catch {
      prompt('Chép đoạn này:', txt);
    }
  };
}

function khoiDong() {
  const thang = $('#form-sk').thang;
  thang.innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Tháng ${i + 1}</option>`).join('');
  ganSuKien();
  veNam();
  veHomNay();
  gieoQueTheoNgay();
  veNgayRieng();
  khoiDongCloud();
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  if ('serviceWorker' in navigator && !local) {
    // Có bản mới: service worker mới chiếm quyền → tải lại một lần để không phải bấm F5 hai lần.
    if (navigator.serviceWorker.controller) {
      let daTai = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (daTai || document.querySelector('dialog[open]')) return;
        daTai = true;
        location.reload();
      });
    }
    navigator.serviceWorker.register('/firebase-messaging-sw.js').catch((e) => console.warn('Không đăng ký được service worker', e));
  }
}

khoiDong();
