# Nhà mình học vui

Web app ôn thi học kì 1 cho các bé (lớp 1 và lớp 4, bộ sách *Kết nối tri thức với cuộc sống*).

- `index.html` — toàn bộ app (câu hỏi, giao diện). Mở trực tiếp hoặc qua GitHub Pages.
- `apps-script.gs` — mã dán vào Google Apps Script để lưu kết quả của các bé vào Google Sheet.

## Cài đặt lưu kết quả chung (làm 1 lần)
1. Tạo một Google Sheet mới, đặt tên «Nhà mình học vui – Kết quả».
2. Trong Sheet: **Tiện ích mở rộng → Apps Script**. Xoá hết mã có sẵn, dán toàn bộ `apps-script.gs`, bấm **Lưu**.
3. Chọn hàm `setup` ở thanh trên, bấm **Chạy**, cấp quyền (Google hỏi «ứng dụng chưa xác minh» → Nâng cao → Đi tới… → Cho phép).
4. Bấm **Triển khai → Tùy chọn triển khai mới** → biểu tượng bánh răng → **Ứng dụng web**.
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
   - Bấm **Triển khai**, chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/…/exec`).
5. Mở `index.html`, dán URL đó vào dòng `const API_URL = '';`.

## Đổi mã PIN của bé
Mở Google Sheet → trang **Be** → sửa cột **PIN** (4 chữ số). Không cần sửa app.

## Xem kết quả học
- Trang **LichSu**: mỗi lần bé làm xong một bài (thời gian, bài, số câu đúng, điểm, sao).
- Trang **TienDo**: điểm cao nhất từng bài (app tự ghi, không sửa tay).
