# Nhật ký giao việc

- **Lớp:** `HN-KS24-CNTT2`
- **Bài tập:** AIDD Session 05 – Ex05 (`HN-KS24-CNTT2_AIDD_Session05_Ex05`)

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `Dựng màn "Phòng họp" theo docs/design. Chạy build, không commit.` *(Lời giao gốc trong `ex05/app/docs/request.md`)* | Agent báo: "Đã dựng màn Phòng họp giống mockup, npm run build thành công." Thực tế agent hardcode 6 phòng mẫu từ mockup, chèn URL ảnh ngoài, nhãn `X lịch hôm nay` và hồ sơ giả `Nguyễn Minh Anh · Quản lý vận hành`. | Mở ứng dụng thực tế tại `http://localhost:5190`, gọi `GET /api/rooms` thấy API chỉ có 3 phòng (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`), chụp ảnh đối chiếu `evidence/01-before-mockup-bug.png` và `evidence/03-api-get-rooms.png`, chạy bộ test TDD RED xác nhận 13/13 test frontend thất bại. |
| 2 | `Hãy triển khai màn hình "Phòng họp" (src/Rooms.jsx) và kết nối sang biểu mẫu đặt phòng (src/BookingForm.jsx) trong ứng dụng đặt phòng họp hiện tại, giữ nguyên kiến trúc React + Vite và phong cách CSS sẵn có (src/styles.css).` *(Xem nguyên văn lời giao chuẩn 4 phần tại `app/docs/request.md`)* | Viết trước 14 test TDD (`Rooms.test.jsx`, `BookingFlow.test.jsx`, `api.rooms.test.js`), ghi nhận kết quả RED, sau đó sửa đúng phạm vi ở `Rooms.jsx`, `main.jsx`, `BookingForm.jsx`, `styles.css` để lấy dữ liệu từ `GET /api/rooms`, bỏ nội dung mockup, chọn sẵn đúng phòng khi đặt và xử lý đủ loading/error/empty. | Chạy `npm test` (14/14 PASS), `npm run build` (thành công trong 6.34s), chạy thật server cổng `5191` + web cổng `5190`, kiểm tra giao diện và đặt thử từ 2 phòng khác nhau (`Phòng Trúc` id=2 và `Phòng Mai` id=3), đối chiếu DB bằng `npm run show:bookings` và lưu 6 ảnh thực tế tại `evidence/`. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- **Lệch gì:**
  1. Ở lần giao 1 (trong mã nguồn đầu vào `ex05/app`): agent đưa toàn bộ dữ liệu minh họa từ mockup (`docs/design/phong-hop-v2.html`) vào sản phẩm thay vì gọi `GET /api/rooms` — cụ thể hardcode 6 phòng mẫu (`Phòng Họp Sao Mai`, `Phòng Hội Thảo Titan`, `Phòng Sáng Tạo`, `Phòng Điều Hành`, `Phòng Họp Nhanh`, `Phòng Tập Huấn`), chèn ảnh ngoài, thêm bộ đếm giả `X lịch hôm nay`, và thêm khối hồ sơ giả `Nguyễn Minh Anh · Quản lý vận hành` lên header.
  2. Ngoài ra, trong `BookingForm.jsx` có 2 thiếu sót thực tế phát hiện trong lúc chạy TDD RED: (a) khi `GET /api/rooms` trả lỗi HTTP 500 dạng JSON `{error: ...}`, `BookingForm` gọi `rooms.map(...)` gây crash `TypeError: rooms.map is not a function`; (b) khi `initialRoomId` không có trong danh sách API (ví dụ API trả về ID từ 10 trở đi), state `form.roomId` vẫn giữ chuỗi cứng `'1'` nên gửi sai ID khi submit.
  3. Trong quá trình viết test tích hợp (`tests/BookingFlow.test.jsx`), lần chạy GREEN đầu tiên có 1 test fail (`13/14 PASS`) do hàm helper `mountApp()` tạo `<div id="root">` thủ công nhưng chưa dọn `document.body.innerHTML` trong `afterEach`, khiến nút `"Đặt phòng"` của `App` cũ còn sót lại trong DOM.
- **Phát hiện bằng cách nào:**
  - So sánh trực tiếp mã nguồn `src/Rooms.jsx`, `src/main.jsx`, `src/BookingForm.jsx` với `server/index.js` (`GET /api/rooms`) và `server/db.js`.
  - Chạy ứng dụng thật tại `http://localhost:5190` và kiểm tra trực tiếp endpoint `http://localhost:5190/api/rooms`.
  - Viết và chạy bộ test Vitest + React Testing Library trước khi sửa code (TDD RED phase) để tái hiện toàn bộ lỗi.
- **Đã xử lý và kiểm lại ra sao:**
  - Viết lại `app/docs/request.md` đầy đủ 4 phần (màn hình & tài liệu tham khảo, phạm vi được làm / không được làm, nguồn dữ liệu `GET /api/rooms`, thứ tự ưu tiên nghiệp vụ > API > mockup).
  - Sửa `src/Rooms.jsx` để gọi `GET /api/rooms`, hiển thị đúng tên & sức chứa từ API, xử lý loading/error/empty, bỏ toàn bộ dữ liệu và ảnh mockup.
  - Sửa `src/main.jsx` và `src/styles.css` để gỡ khối hồ sơ mockup `.user-box` và CSS thừa `.room-image`.
  - Sửa `src/BookingForm.jsx` để kiểm tra `response.ok` & `Array.isArray`, xử lý loading/error/empty, đồng bộ `initialRoomId`, và fallback về `String(data[0].id)` khi cần.
  - Bổ sung `afterEach(() => { document.body.innerHTML = ''; })` trong `tests/BookingFlow.test.jsx`.
  - Kiểm lại toàn bộ: `npm test` đạt **14/14 PASS** (3/3 file), `npm run build` thành công, kiểm tra trực tiếp trên trình duyệt thật với 2 phòng (`Phòng Trúc`, `Phòng Mai`), tạo lịch thật `"Họp kiểm thử Ex05"` vào SQLite và xác nhận bằng `npm run show:bookings` + ảnh chụp trong `evidence/`.

## 3. Quyết định kỹ thuật và lịch sử kiểm thử

- **Quyết định kỹ thuật:**
  - Giữ nguyên toàn bộ công nghệ và kiến trúc sẵn có (React 19, Vite 7, Node 22 `node:http` + `node:sqlite`, không sửa `server/` và không sửa tài nguyên gốc trong `ex05/`).
  - Bổ sung Vitest 5 + React Testing Library + jsdom làm `devDependencies` trong `HN-KS24-CNTT2_AIDD_Session05_Ex05/app` để chạy test nhanh, ổn định và không thay đổi runtime sản phẩm.
  - Giữ nguyên cấu trúc giao diện, bảng màu và class CSS sẵn có (`status-text`, `error-text`, `empty-state`, `room-grid`, `room-card`) để đồng nhất với `MyBookings.jsx`.
- **Tóm tắt các lần kiểm thử thực tế:**
  1. **RED #1 (`npm test`):** `2 failed | 1 passed (3 files)` — `12 failed | 2 passed (14 tests)` + `1 unhandled error (TypeError: rooms.map is not a function)`.
  2. **RED #2 (`vitest run -t "falls back..."`):** sau khi bổ sung assertion submit `roomId`, xác nhận thêm lỗi `Expected "10", Received "1"` (`13/13` test frontend RED).
  3. **GREEN #1 (`npm test`):** `13 passed | 1 failed` do sót DOM `<div id="root">` giữa các test trong `BookingFlow.test.jsx`.
  4. **GREEN #2 (`npm test` + `npm run build`):** `3/3 test files PASS`, `14/14 tests PASS`; `vite build` thành công trong `6.34s`.
  5. **Kiểm thử ứng dụng thật trên trình duyệt (`http://localhost:5190`):** xác nhận 3 phòng API thật, bấm đặt từ `Phòng Trúc` (chọn sẵn `value="2"`) và `Phòng Mai` (chọn sẵn `value="3"`), gửi đặt phòng `"Họp kiểm thử Ex05"` thành công, kiểm tra `"Lịch của tôi"` và `npm run show:bookings` khớp SQLite.
