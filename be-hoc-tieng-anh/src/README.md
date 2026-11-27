# Bé học tiếng Anh: mã nguồn

Web học tiếng Anh cho trẻ: từ vựng theo chữ cái và chủ đề, hội thoại ngắn, luyện nghe, luyện nói, tài khoản cho từng bé.

| File | Nội dung |
|---|---|
| `shell.html` | Khung trang và CSS |
| `data.js` | Từ vựng theo chủ đề, hội thoại, tên chữ cái |
| `ipa.js` | Từ điển phiên âm Anh-Mỹ (ký hiệu toPhonetics) |
| `app.js` | Toàn bộ chức năng: lưu trữ, đăng nhập, giao diện, đọc, nghe, nói, báo cáo |
| `build.js` | Ghép các file thành một trang |

Dựng bản GitHub Pages (ghi ra `../index.html`, kèm manifest để cài lên điện thoại):

```bash
cd be-hoc-tieng-anh/src && node build.js pages
```

Dựng bản artifact trên Claude (ghi ra `index.html` trong thư mục này, rồi xuất bản lên artifact):

```bash
node build.js
```

Bản GitHub Pages lưu tài khoản và tiến độ trên từng máy, luyện nói bằng nhận giọng nói của trình duyệt (Chrome Android, Safari iPhone, Chrome/Edge máy tính). Bản trên Claude lưu trong database của artifact.
