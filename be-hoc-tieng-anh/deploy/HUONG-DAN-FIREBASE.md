# Đồng bộ nhiều máy bằng Firebase (miễn phí)

Bản GitHub Pages mặc định lưu tài khoản riêng trên từng máy. Nối Firebase thì tài khoản tạo ở máy nào cũng đăng nhập được ở mọi điện thoại, iPad, máy tính, tiến độ của bé tự cộng chung. Gói miễn phí (Spark) dư dùng cho một gia đình hay một lớp học.

## A. Tạo Firebase (khoảng 10 phút, làm một lần)

1. Vào https://console.firebase.google.com, đăng nhập Gmail, bấm **Create a project** (Tạo dự án), đặt tên `be-hoc-tieng-anh`, tắt Google Analytics, bấm Create.
2. **Bật đăng nhập ẩn danh:** Build › **Authentication** › Get started › tab **Sign-in method** › **Anonymous** › Enable › Save.
   Cũng trong Authentication › **Settings** › **Authorized domains** › Add domain: `nguyenlykt305-ops.github.io`.
3. **Tạo cơ sở dữ liệu:** Build › **Firestore Database** › Create database. Phiên bản: Standard. Vị trí: `asia-southeast1 (Singapore)`. Chọn **Start in production mode** › Create.
4. **Dán quy tắc bảo mật:** Firestore Database › tab **Rules** › xoá hết nội dung cũ, dán toàn bộ file [`firestore.rules`](firestore.rules) › **Publish**.
5. **Lấy cấu hình web:** bánh răng (Project settings) › General › mục **Your apps** › biểu tượng Web **</>** › đặt tên app › Register app. Ở phần SDK chọn **Config** (hoặc "Use a script tag"), chép đoạn:
   ```js
   const firebaseConfig = {
     apiKey: "…",
     authDomain: "…",
     projectId: "…",
     …
   };
   ```
6. Gửi đoạn đó cho người lập trang. Đoạn cấu hình này không phải mật khẩu: nó luôn nằm công khai trong trang web; dữ liệu được bảo vệ bằng quy tắc ở bước 4 và mã gia đình bí mật.
   (Tự làm: lưu đoạn đó thành file `src/firebase-config.json`, chạy `bash tools/chay_tat_ca.sh`, rồi đẩy thư mục lên GitHub.)

## B. Bật đồng bộ (sau khi trang đã có cấu hình)

7. Trên máy đang có đủ tài khoản: đăng nhập tài khoản quản lý (admin hoặc bố mẹ) › **Quản lý** › **Đồng bộ nhiều máy** › **Bật đồng bộ**, nhập lại mật khẩu. Mọi tài khoản, tiến độ, từ riêng trên máy này được đưa lên dữ liệu chung.
8. Máy khác: mở https://nguyenlykt305-ops.github.io/be-hoc-tieng-anh/ và **đăng nhập bằng tài khoản bố mẹ vừa bật đồng bộ**. Máy tự nối vào, thấy mọi tài khoản. Từ đó các bé đăng nhập bình thường.
   Bé nào đã đăng nhập một lần sau khi bật đồng bộ thì ở máy mới bé tự đăng nhập được luôn, không cần bố mẹ.
9. Tài khoản đang có riêng trên máy đó (tạo trước khi nối) được gộp lên dữ liệu chung. Trùng tên đăng nhập thì giữ bản trong dữ liệu chung.

## Hoạt động thế nào

- Dữ liệu của gia đình nằm ở `fam/<mã gia đình>/…` trong Firestore. Mã gia đình là chuỗi ngẫu nhiên 32 ký tự, không hiện trong trang.
- Máy mới lấy mã gia đình từ "hộp chìa khoá" của tài khoản (`cap/<mã hộp>`): mã hộp và khoá giải mã (AES-GCM) đều tính từ tên đăng nhập + mật khẩu (PBKDF2-SHA256, 150.000 vòng), nên chỉ ai đăng nhập đúng mới mở được. Đổi hoặc đặt lại mật khẩu thì hộp cũ bị xoá.
- Mật khẩu vẫn chỉ lưu dạng băm PBKDF2 như trước. Mỗi máy giữ một bản sao: mất mạng vẫn đăng nhập, học được; có mạng lại Firebase tự gửi phần mới.
- Ngừng đồng bộ trên một máy: Quản lý › Đồng bộ nhiều máy › Ngừng đồng bộ trên máy này (máy đó giữ bản sao hiện tại).
