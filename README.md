# Lịch Vạn Niên

Web lịch vạn niên chạy trên Firebase: https://lich-van-nien-vn.web.app

- Âm lịch (thuật toán Hồ Ngọc Đức, giờ +7), can chi, tiết khí, giờ hoàng đạo.
- Chấm ngày 5 mức (hoàng đạo/hắc đạo, 12 trực, 28 sao, Thiên/Nguyệt đức, ngày kỵ) – cách chấm ghi ở cuối trang.
- Thông tin năm: nạp âm, cửu tinh, tuổi phạm Thái Tuế, tam tai, tuổi hợp, la bàn phi tinh 24 sơn.
- Quẻ Mai Hoa theo giờ, gieo xu, rút Tarot; nút chép kết quả để agent `@xem-que` (repo TarotKinhDich, chạy trong Claude Code) luận sâu.
- Ngày riêng (đăng nhập Google): sinh nhật/kỷ niệm theo dương lịch, ngày giỗ theo âm lịch; thông báo đẩy trước 7, 3, 1 ngày.

## Cấu trúc

| Đường dẫn | Việc |
|---|---|
| `web/` | Trang tĩnh (không cần build), đăng lên Firebase Hosting |
| `web/js/amlich.js` | Lõi lịch âm, đổi âm ↔ dương |
| `web/js/chonngay.js` | Thông tin ngày + chấm mức tốt xấu |
| `web/js/nam.js` | Thông tin năm, phi tinh, 24 sơn |
| `web/js/que.js` | Kinh Dịch / Tarot trong trình duyệt |
| `web/js/sukien.js` | Tính lần tới của ngày riêng (dùng chung cho web và script nhắc) |
| `web/js/cloud.js` | Firebase Auth, Firestore, FCM |
| `tools/nhac/gui_nhac.mjs` | Script gửi nhắc, chạy bằng GitHub Actions 7:00 sáng giờ VN |
| `tools/kiem_tra.mjs` | Kiểm tra lõi lịch: `npm test` |

Dữ liệu Firestore: `users/{uid}/su_kien/{id}` (ngày riêng), `users/{uid}/thiet_bi/{id}` (token nhận thông báo).

## Lệnh

```
npm test                                   # kiểm tra lõi lịch
python -m http.server 8630 -d web          # chạy thử tại chỗ
firebase deploy --only hosting,firestore   # đăng bản mới
```

## Gửi nhắc (GitHub Actions)

`.github/workflows/nhac.yml` chạy mỗi ngày lúc 00:00 UTC. Cần secret `FIREBASE_SERVICE_ACCOUNT` = toàn bộ nội dung file JSON khoá service account
(Firebase console → Project settings → Service accounts → Generate new private key). Có thể chạy tay ở tab Actions, kèm ngày giả lập và chế độ chỉ in.
