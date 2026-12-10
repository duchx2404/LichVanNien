"""Tách bảng niên thần sát 60 năm từ Khâm Định Hiệp Kỷ Biện Phương Thư (bản Tứ Khố Toàn Thư, Wikisource, quyển 14–19)
thành web/js/nien_than_data.js.

Chạy: python -I tools/tach_nien_than.py <thư mục chứa q14.txt … q19.txt (wikitext thô)>
Nguồn: https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)/卷14 … /卷19
"""
import json
import os
import re
import sys

CAN = "甲乙丙丁戊己庚辛壬癸"
CHI = "子丑寅卯辰巳午未申酉戌亥"
# 24 sơn, chỉ số 0 = Nhâm (cùng thứ tự với web/js/nam.js)
SON = "壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥"
# Quẻ đơn chỉ cung: đặt ở sơn chính giữa cung
QUAI_GIUA = {"震": "卯", "離": "午", "坎": "子", "兌": "酉", "兊": "酉"}

CHUAN = {"徳": "德", "隂": "陰", "亷": "廉", "兊": "兌", "黄": "黃", "㬋": "睺", "禄": "祿", "尅": "剋", "䦕": "開", "歳": "歲", "嵗": "歲", "兑": "兌", "㢲": "巽", "夘": "卯", "廵": "巡", "旛": "幡"}
# lỗi chép trong bản chưa hiệu đính
SUA_TEN = {"大陰": "太陰", "地方符": "地官符", "炙退": "灸退"}
SUA_VI_TRI = {"已": "巳"}
LA = set()

# tên chuẩn → (tên Việt, loại, trọng số)
THAN = {
    "歲德": ("Tuế Đức", "cat", 3), "歲德合": ("Tuế Đức Hợp", "cat", 2), "歲枝德": ("Tuế Chi Đức", "cat", 1),
    "陽貴人": ("Dương Quý Nhân", "cat", 1), "陰貴人": ("Âm Quý Nhân", "cat", 1), "歲祿": ("Tuế Lộc", "cat", 1),
    "歲馬": ("Tuế Mã", "cat", 1), "奏書": ("Tấu Thư", "cat", 1), "博士": ("Bác Sĩ", "cat", 1),
    "太陽": ("Thái Dương", "cat", 1), "太陰": ("Thái Âm", "cat", 1), "龍德": ("Long Đức", "cat", 1),
    "福德": ("Phúc Đức", "cat", 1),
    "太歲": ("Thái Tuế", "hung", -4), "歲破": ("Tuế Phá", "hung", -4),
    "劫煞": ("Kiếp Sát", "hung", -3), "災煞": ("Tai Sát", "hung", -3), "歲煞": ("Tuế Sát", "hung", -3),
    "坐煞": ("Tọa Sát", "hung", -1), "向煞": ("Hướng Sát", "hung", -1),
    "浮天空亡": ("Phù Thiên Không Vong", "hung", -1), "陰府太歲": ("Âm Phủ Thái Tuế", "hung", -1),
    "六害": ("Lục Hại", "hung", -1), "死符": ("Tử Phù", "hung", -1), "灸退": ("Cứu Thoái", "hung", -1),
    "巡山羅睺": ("Tuần Sơn La Hầu", "hung", -1), "病符": ("Bệnh Phù", "hung", -1),
    "天官符": ("Thiên Quan Phù", "hung", -1), "地官符": ("Địa Quan Phù", "hung", -1),
    "大煞": ("Đại Sát", "hung", -1), "大將軍": ("Đại Tướng Quân", "hung", -2), "力士": ("Lực Sĩ", "hung", -1),
    "蠶室": ("Tàm Thất", "hung", -1), "蠶官": ("Tàm Quan", "hung", -1), "蠶命": ("Tàm Mệnh", "hung", -1),
    "歲刑": ("Tuế Hình", "hung", -1), "黃幡": ("Hoàng Phan", "hung", -1), "豹尾": ("Báo Vĩ", "hung", -1),
    "飛廉": ("Phi Liêm", "hung", -1), "喪門": ("Tang Môn", "hung", -1), "弔客": ("Điếu Khách", "hung", -1),
    "白虎": ("Bạch Hổ", "hung", -1), "金神": ("Kim Thần", "hung", -1), "獨火": ("Độc Hỏa", "hung", -1),
    "五鬼": ("Ngũ Quỷ", "hung", -1), "破敗五鬼": ("Phá Bại Ngũ Quỷ", "hung", -1),
}
MUC_CAT = {"開山立向修方吉", "四利三元"}
MUC_HUNG = {"開山立向修方凶", "開山凶", "立向凶", "修方凶"}
MUC_BO = {"三元紫白", "蓋山黃道", "蓋山黄道", "通天竅", "走馬六壬"}
BO_QUA = {"年剋山家"}  # liệt kê cả loạt sơn theo nạp âm, không đưa lên la bàn


def chuan(s):
    return "".join(CHUAN.get(c, c) for c in s)


def vi_tri(s):
    ds = []
    for c in s:
        c = SUA_VI_TRI.get(c, c)
        c = QUAI_GIUA.get(c, c)
        if c in SON:
            i = SON.index(c)
            if i not in ds:
                ds.append(i)
        elif c not in " 　中戊己山":  # Mậu, Kỷ thuộc trung cung, không có trên 24 sơn; "山" là chữ thừa
            LA.add("vi tri " + c)
    return ds


def tach(thu_muc):
    text = ""
    for q in range(14, 20):
        text += open(os.path.join(thu_muc, f"q{q}.txt"), encoding="utf-8").read() + "\n"
    text = text.replace("{{SKchar|2919}}", "幡")
    text = re.sub(r"\{\{SKchar\|\d+\}\}", "?", text)
    text = re.sub(r"\{\{SK anchor\|([^}]*)\}\}", r"\1", text)
    text = chuan(text)
    # can 己 đôi chỗ bị chép thành 已/巳
    text = re.sub(r"太歲[已巳](?=[子丑寅卯辰巳午未申酉戌亥][幹干])", "太歲己", text)
    phan = re.split(r"太歲([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])(?=[幹干])", text)
    nam = {}
    for k in range(1, len(phan), 3):
        can, chi, than_bai = CAN.index(phan[k]), CHI.index(phan[k + 1]), phan[k + 2]
        hg = (6 * can - 5 * chi) % 60
        muc = None
        ds = []
        for dong in than_bai.splitlines():
            d = chuan(dong.replace("　", " ").strip())
            d = re.sub(r"^\?山", "開山", d)  # chữ 開 hiếm bị lưu thành mẫu ký tự
            if not d:
                continue
            for h in sorted(MUC_CAT | MUC_HUNG | MUC_BO, key=len, reverse=True):
                if d.startswith(h):
                    muc = h
                    d = d[len(h):].strip()
                    break
            if muc not in MUC_CAT | MUC_HUNG:
                continue
            for ten, vt in re.findall(r"([^\s{}|]+?)\{\{SK notes\|([^}]*)\}\}", d):
                ten = SUA_TEN.get(chuan(ten), chuan(ten))
                if ten in BO_QUA:
                    continue
                if ten == "三煞":
                    for t, v in zip(("劫煞", "災煞", "歲煞"), vi_tri(vt)):
                        ds.append((t, [v]))
                    continue
                if ten == "坐煞向煞":
                    v = vi_tri(vt)
                    ds.append(("坐煞", v[:2]))
                    ds.append(("向煞", v[2:]))
                    continue
                if ten not in THAN:
                    LA.add(ten)
                    continue
                loai = THAN[ten][1]
                if (loai == "cat") != (muc in MUC_CAT):
                    with open(os.path.join(thu_muc, "loi.txt"), "w", encoding="utf-8") as f:
                        f.write(f"{phan[k]}{phan[k + 1]} | {muc} | {ten}\n{than_bai}")
                    raise ValueError(f"{ten} trai loai {loai}, xem loi.txt")
                v = vi_tri(vt)
                if v:
                    ds.append((ten, v))
        if hg in nam:
            raise ValueError(f"năm trùng {phan[k]}{phan[k + 1]}")
        nam[hg] = ds
    return nam


def sua_theo_da_so(nam):
    """Bản Wikisource chưa hiệu đính, có năm chép sai. Mỗi thần sát chỉ phụ thuộc chi năm (5 năm cùng chi)
    hoặc can năm (6 năm cùng can): chọn cách nhóm khớp nhiều hơn, rồi lấy vị trí đa số trong nhóm."""
    ten_ds = sorted({t for ds in nam.values() for t, _ in ds})
    sua = 0
    bao_cao = []
    for ten in ten_ds:
        gia_tri = {hg: tuple(sorted(v)) for hg, ds in nam.items() for t, v in ds if t == ten}
        tot_nhat = None
        # theo chi năm, theo can năm, theo cặp can hợp hoá (Giáp–Kỷ, Ất–Canh…)
        for nhom_cua, so_nhom in ((lambda hg: hg % 12, 12), (lambda hg: hg % 10, 10), (lambda hg: hg % 5, 5)):
            nhom = {}
            for hg in range(60):
                nhom.setdefault(nhom_cua(hg), []).append(gia_tri.get(hg))
            da_so, khop = {}, 0
            for g, vs in nhom.items():
                dem = {}
                for v in vs:
                    dem[v] = dem.get(v, 0) + 1
                xep = sorted(dem.values(), reverse=True)
                v, n = max(dem.items(), key=lambda x: x[1])
                if n * 2 >= len(vs) and (len(xep) == 1 or xep[1] < n):
                    da_so[g] = v
                    khop += n
            if tot_nhat is None or khop > tot_nhat[0]:
                tot_nhat = (khop, nhom_cua, da_so, so_nhom)
        khop, nhom_cua, da_so, so_nhom = tot_nhat
        # Khoảng 14 năm bị chép lệch cả khối nên độ khớp chỉ ~46/60; nhóm nào cũng phải có đa số tuyệt đối
        # và khớp từ 2/3 trở lên mới sửa, không thì giữ nguyên từng năm.
        if khop < 40 or len(da_so) < so_nhom:
            bao_cao.append(f"{ten}:giu-nguyen({khop}/60)")
            continue
        for hg in range(60):
            dung = da_so[nhom_cua(hg)]
            if gia_tri.get(hg) != dung:
                sua += 1
                ds = [(t, v) for t, v in nam[hg] if t != ten]
                if dung is not None:
                    ds.append((ten, list(dung)))
                nam[hg] = ds
    return sua, bao_cao


def kiem(nam):
    assert len(nam) == 60, f"chỉ có {len(nam)} năm"
    son_chi = lambda z: SON.index(CHI[z])
    mo = {0: 4, 8: 4, 4: 4, 2: 10, 6: 10, 10: 10, 5: 1, 9: 1, 1: 1, 11: 7, 3: 7, 7: 7}  # mộ của tam hợp
    for hg, ds in nam.items():
        z = hg % 12
        d = {t: v for t, v in ds}
        assert d["太歲"] == [son_chi(z)], (hg, "Thái Tuế")
        assert d["歲破"] == [son_chi((z + 6) % 12)], (hg, "Tuế Phá")
        # Đại Tướng Quân theo bảng Bát Tướng Thần: năm Hợi Tý Sửu ở Dậu, Dần Mão Thìn ở Tý, Tị Ngọ Mùi ở Mão, Thân Dậu Tuất ở Ngọ
        dtq = {11: 9, 0: 9, 1: 9, 2: 0, 3: 0, 4: 0, 5: 3, 6: 3, 7: 3, 8: 6, 9: 6, 10: 6}[z]
        assert d["大將軍"] == [son_chi(dtq)], (hg, "Đại Tướng Quân", d["大將軍"])
        assert d["黃幡"] == [son_chi(mo[z])], (hg, "Hoàng Phan")
        assert d["豹尾"] == [son_chi((mo[z] + 6) % 12)], (hg, "Báo Vĩ")
        assert d["喪門"] == [son_chi((z + 2) % 12)], (hg, "Tang Môn")
        assert d["弔客"] == [son_chi((z + 10) % 12)], (hg, "Điếu Khách")
        assert d["病符"] == [son_chi((z + 11) % 12)], (hg, "Bệnh Phù")


def main():
    nam = tach(sys.argv[1])
    thieu = [CAN[hg % 10] + CHI[hg % 12] for hg in range(60) if hg not in nam]
    if thieu:
        raise SystemExit("thieu nam: " + " ".join(thieu).encode("unicode_escape").decode())
    if LA:
        raise SystemExit("ten la: " + " ".join(sorted(LA)).encode("unicode_escape").decode())
    sua, bao_cao = sua_theo_da_so(nam)
    with open(os.path.join(sys.argv[1], "bao_cao.txt"), "w", encoding="utf-8") as f:
        f.write(f"sua theo da so: {sua} cho\n" + "\n".join(bao_cao) + "\n")
        for t in ("金神", "破敗五鬼"):
            f.write(t + " " + " ".join(f"{CAN[hg % 10]}{CHI[hg % 12]}:{v}" for hg in range(60) for tt, v in nam[hg] if tt == t) + "\n")
    print("sua theo da so:", sua, "cho; bao cao trong bao_cao.txt")
    kiem(nam)
    ten = list(THAN)
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web", "js", "nien_than_data.js")
    bang = [[[ten.index(t), v] for t, v in nam[hg]] for hg in range(60)]
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write("// Sinh tự động bằng tools/tach_nien_than.py – đừng sửa tay.\n")
        f.write("// Nguồn: Khâm Định Hiệp Kỷ Biện Phương Thư, quyển 14–19 (niên biểu 60 năm), bản Tứ Khố Toàn Thư trên Wikisource.\n")
        f.write("// THAN: [tên, 'cat'|'hung', trọng số]. NIEN_THAN[số hoa giáp] = [[chỉ số THAN, [chỉ số 24 sơn, 0 = Nhâm]], ...]\n")
        f.write("export const THAN = " + json.dumps([list(THAN[t]) for t in ten], ensure_ascii=False) + ";\n")
        f.write("export const NIEN_THAN = " + json.dumps(bang, separators=(",", ":")) + ";\n")
    dinh_mui = (6 * 3 - 5 * 7) % 60
    print("OK 60 nam; Dinh Mui:", len(nam[dinh_mui]), "muc")
    print("wrote", os.path.normpath(out))


main()
