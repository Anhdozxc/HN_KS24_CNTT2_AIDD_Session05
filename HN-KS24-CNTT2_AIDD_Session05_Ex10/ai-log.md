# Nhật ký giao việc

- **Lớp:** `HN-KS24-CNTT2`
- **Bài tập:** AIDD Session 05 – Ex10 (`HN-KS24-CNTT2_AIDD_Session05_Ex10`)

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `1. Nam: "Thêm ô tìm theo nội dung ở màn Lịch của tôi." → 3. Nam: "À, màn Phòng họp cần hiện số lịch của mỗi phòng trong một ngày chọn được." → 4. Chị Linh: "Lịch đã hủy không được đếm. Ngày mặc định là 14/12/2026." → 6. Nam: "Đổi tiêu đề màn Đặt phòng thành 'Đặt phòng mới' luôn." → 7. Nam: "Mà ô tìm không cần phân biệt chữ hoa chữ thường." → 8. Chị Linh: "Tìm không ra lịch nào thì hiện 'Không tìm thấy lịch phù hợp'." → 9. Nam: "Làm tiếp đi."` *(Hội thoại gốc trong `ex10/docs/chat-log.md`)* | Ở lượt 2 báo đã làm ô tìm nhưng Nam chưa mở web xem; ở lượt 5 đang sửa dở `server/index.js`; đến lượt 10 agent bế tắc hỏi lại: `"Bạn muốn làm tiếp phần nào?"`. Cả ba việc đều dở dang, chưa commit và hai yêu cầu của chị Linh (lượt 4, lượt 8) chưa được kiểm chứng. | Đọc toàn bộ 10 lượt hội thoại trong `ex10/docs/chat-log.md` và đối chiếu với mã nguồn sạch `starter-booking-app`, tách rạch ròi thành 3 công việc độc lập, lập bảng so sánh 2 phương án tổ chức hội thoại theo 4 tiêu chí và viết 3 lời giao độc lập trong `docs/analysis.md`. |
| 2 | `Thêm chức năng tìm kiếm lịch đặt phòng theo nội dung (title) ngay trên màn hình Lịch của tôi để người dùng lọc nhanh lịch của mình khi gõ. Chỉ sửa starter-booking-app/src/MyBookings.jsx và style tối giản trong starter-booking-app/src/styles.css; lọc ngay khi gõ theo booking.title, không phân biệt chữ hoa chữ thường; tìm không ra lịch nào hiện chính xác 'Không tìm thấy lịch phù hợp' (yêu cầu chị Linh); giữ nguyên trạng thái rỗng gốc và các nút Đổi giờ/Hủy lịch; không sửa server/, Rooms.jsx, BookingForm.jsx, main.jsx; viết test RED trước khi sửa code.` *(Lời giao Việc 1 trong `docs/analysis.md` mục 4)* | Viết trước 10 test trong `tests/MyBookingsSearch.test.jsx` và `tests/RegressionScopeIsolation.test.jsx` (ghi nhận TDD RED: `8 failed \| 2 passed`), sau đó sửa đúng phạm vi trong `src/MyBookings.jsx` (+27/-3 dòng) và `src/styles.css` (+17 dòng), giữ nguyên hoàn toàn Việc 2 và Việc 3 để bàn giao trong `docs/handoff.md`. | Chạy `npm test` đạt `10/10 PASS (2/2 file)`, chạy `npm run build` thành công trong `2.19s`, đối chiếu SHA-256 7 tệp ngoài phạm vi đều `IDENTICAL`, khởi chạy server `5191` + web `5190` kiểm tra trực tiếp trên trình duyệt (`0` lỗi console, `0` request lỗi trên `17/17` HTTP 200) với `"HỌP"`, `"DEMO"`, `"không tồn tại"`, xóa trống và 2 màn chưa sửa, lưu 7 ảnh bằng chứng tại `evidence/`. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- **Lệch gì:**
  1. **Trong hội thoại gốc (`ex10/docs/chat-log.md`):** Việc dồn 3 công việc vào một hội thoại khiến Việc 1 bị báo "đã xong" ở lượt 2 nhưng thiếu hẳn 2 yêu cầu phát sinh sau đó (không phân biệt hoa/thường ở lượt 7 và thông báo `'Không tìm thấy lịch phù hợp'` của chị Linh ở lượt 8), Việc 2 dừng dở ở bước sửa `server/index.js` (lượt 5), Việc 3 bị bỏ ngỏ hoàn toàn (lượt 6) và hội thoại rơi vào bế tắc ở lượt 9–10.
  2. **Trong quá trình thu thập ảnh bằng chứng kiểm thử (`evidence/06-tdd-red-green-build.png`):** Lần xuất ảnh đầu tiên gặp 2 lỗi hiển thị: (a) ghi log trung gian qua `Tee-Object` của Windows PowerShell 5.1 làm sai bảng mã ký tự tiếng Việt khi đọc lại bằng UTF-8; (b) chiều cao khung chụp `1280×1040` cắt mất phần kết quả `npm run build` ở cuối ảnh.
  3. **Đối với phần triển khai mã nguồn sản phẩm (Việc 1) sau khi tách lời giao:** Không phát hiện chỗ lệch phạm vi hoặc thiếu yêu cầu nghiệp vụ.
- **Phát hiện bằng cách nào:**
  - Đọc trọn vẹn toàn bộ 10 lượt hội thoại trong `ex10/docs/chat-log.md` và đối chiếu từng yêu cầu của Nam, chị Linh với mã nguồn `starter-booking-app`.
  - Mở kiểm tra trực quan từng tệp ảnh PNG trong `evidence/` ngay sau khi chụp, phát hiện ký tự lỗi font và phần đáy ảnh `06-tdd-red-green-build.png` bị cắt.
  - Kiểm tra chéo bằng bộ test tự động (`npm test`), `npm run build`, đối chiếu SHA-256 7 tệp không thuộc phạm vi và thao tác trực tiếp trên trình duyệt thật tại `http://localhost:5190`.
- **Đã xử lý và kiểm lại ra sao:**
  - Tách triệt để 3 công việc theo Phương án 2, chỉ triển khai **Việc 1** trên `src/MyBookings.jsx` và `src/styles.css` theo đúng quy trình TDD (RED `8 failed | 2 passed` → GREEN `10/10 passed`), bàn giao đầy đủ 12 mục cho **Việc 2** và **Việc 3** tại `docs/handoff.md`.
  - Sửa quy trình chụp ảnh `evidence/06-tdd-red-green-build.png` đọc trực tiếp tệp log UTF-8 gốc của các lượt chạy thực tế và đặt khung hình `1280×1380`; mở kiểm tra lại ảnh xác nhận tiếng Việt hiển thị sắc nét, đủ toàn bộ 3 phần TDD RED, TDD GREEN và Production Build (`✓ built in 2.19s`).
  - Xác nhận lại trên trình duyệt thật: gõ `"HỌP"` chỉ hiện `"Họp nhóm tuần"`, gõ `"DEMO"` chỉ hiện `"Demo cho khách"`, gõ `"không tồn tại"` hiện chính xác `'Không tìm thấy lịch phù hợp'`, màn `Phòng họp` không có bộ chọn ngày/bộ đếm (Việc 2 chưa làm) và màn `Đặt phòng` vẫn mang tiêu đề `'Đặt phòng họp'` (Việc 3 chưa làm).
