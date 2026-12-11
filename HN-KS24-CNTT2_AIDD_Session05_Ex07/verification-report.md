# Báo cáo kiểm chứng AIDD Session 05 – Ex07 (`Lịch theo phòng`)

## 1. Khảo sát mã nguồn gốc (`starter-booking-app`)

- **Kiến trúc frontend:** React `19.1.1` + Vite `7.1.5` (cổng `5190`, proxy `/api` → `http://localhost:5191`). Điều hướng bằng state `screen` trong `src/main.jsx` (`rooms`, `book`, `my`), không dùng thư viện router ngoài.
- **Kiến trúc backend:** Node.js `node:http` + `node:sqlite` (`server/index.js`, `server/db.js`, cổng `5191`).
  - `GET /api/rooms`: trả về danh sách phòng thật `{ id, name, capacity }` từ bảng `rooms` (`Phòng Sen` 6 người, `Phòng Trúc` 10 người, `Phòng Mai` 20 người).
  - `GET /api/bookings` (và `?owner=...`): trả về các lịch có `cancelled_at IS NULL`, sắp xếp `ORDER BY b.date ASC, b.start_time ASC`, định dạng `{ id, roomId, roomName, owner, title, date, startTime, endTime }`. Server hiện chưa có tham số `?roomId=`, nên màn `Lịch theo phòng` gọi `GET /api/bookings` có sẵn và lọc phía client theo `roomId` (kèm phòng vệ lọc `cancelledAt`/`cancelled_at` và sắp xếp lại).
  - `POST /api/bookings`, `PATCH /api/bookings/:id/cancel`, `PATCH /api/bookings/:id/reschedule`: giữ nguyên cho các màn ghi cũ.
- **Định dạng ngày giờ chuẩn trong `src/MyBookings.jsx`:**
  - Hàm `formatDate(isoDate)` hiển thị `<Thứ tiếng Việt>, DD/MM` (`Chủ Nhật`, `Thứ Hai` ... `Thứ Bảy`).
  - Chuỗi đầy đủ trong `.booking-time`: `${formatDate(booking.date)} · ${booking.startTime}–${booking.endTime}` (dấu `·` U+00B7, dấu `–` U+2013, giờ 24h `HH:MM`).

## 2. Tiêu chí nghiệm thu (Acceptance Criteria)

1. `starter-booking-app/AGENTS.md` có tối đa 15 dòng thực tế, mỗi dòng là một quy ước kiểm tra được và có giá trị thực thi.
2. Màn **Lịch theo phòng** cho phép lễ tân chọn phòng từ `GET /api/rooms` và xem danh sách lịch đặt lấy từ `GET /api/bookings` (không dùng dữ liệu giả).
3. Chỉ hiển thị các lịch chưa bị hủy; lịch đã hủy (`cancelled_at IS NOT NULL` / `cancelledAt` / `cancelled_at`) không xuất hiện.
4. Sắp xếp tăng dần theo ngày (`YYYY-MM-DD`), sau đó tăng dần theo giờ bắt đầu (`HH:MM`).
5. Phòng không có lịch chưa hủy nào hiển thị thông báo rõ ràng trong `.empty-state`, không kèm nút thao tác.
6. Khi chuyển đổi phòng, danh sách lịch cập nhật đúng theo phòng được chọn, không lẫn phòng khác và không bị ghi đè bởi response cũ.
7. Giao diện và định dạng ngày giờ thống nhất hoàn toàn với `MyBookings.jsx`, `Rooms.jsx`, `BookingForm.jsx` và `src/styles.css`.
8. Màn hình hoàn toàn chỉ đọc: không có nút sửa, đổi giờ, hủy lịch, đặt phòng, không có `<form>` / `<input>` và không gửi request ghi (`POST`/`PATCH`/`PUT`/`DELETE`).
9. Không thêm tính năng ngoài yêu cầu và không làm hỏng 3 màn hình cũ (`Phòng họp`, `Đặt phòng họp`, `Lịch của tôi`).

## 3. Nhật ký TDD (RED → GREEN)

### Giai đoạn RED (trước khi tạo `src/RoomSchedule.jsx` và cập nhật `src/main.jsx`)

Chạy `npm test` với 3 file test viết trước (`tests/RoomSchedule.test.jsx`, `tests/AppNavigation.test.jsx`, `tests/api.bookings.test.js`):

- `tests/api.bookings.test.js`: **3 passed (3)** — xác nhận backend API thật trên cổng `5191` hoạt động đúng hợp đồng.
- `tests/RoomSchedule.test.jsx`: **FAIL** — `Error: Failed to resolve import "../src/RoomSchedule.jsx" from "tests/RoomSchedule.test.jsx". Does the file exist?`
- `tests/AppNavigation.test.jsx`: **FAIL** — `Error: Target container is not a DOM element.` tại `src/main.jsx:58` (chưa export `App`, chưa guard `document.getElementById('root')` và chưa có màn `schedule`).
- Kết quả tổng RED: `Test Files 2 failed | 1 passed (3)` (exit code `1`).

### Giai đoạn GREEN (sau khi triển khai `src/RoomSchedule.jsx`, cập nhật `src/main.jsx` & `src/styles.css`)

- **Lần chạy GREEN #1 (`npm test` + `npm run build`):**
  - `tests/api.bookings.test.js`: 3/3 PASS
  - `tests/AppNavigation.test.jsx`: 1/1 PASS
  - `tests/RoomSchedule.test.jsx`: 9/9 PASS
  - Tổng: **13/13 PASS**; `vite build` thành công trong **2.23s**.
- **Lần chạy GREEN #2 (sau khi bổ sung test kiểm tra race-condition đổi phòng nhanh theo quy ước dòng 10 của `AGENTS.md`):**
  - `tests/api.bookings.test.js`: 3/3 PASS
  - `tests/AppNavigation.test.jsx`: 1/1 PASS
  - `tests/RoomSchedule.test.jsx`: 10/10 PASS
  - Tổng: **14/14 PASS** (3/3 test files, exit code `0`).

## 4. Bảng đối chiếu `AGENTS.md` (14/15 dòng)

Kiểm tra số dòng thực tế của `starter-booking-app/AGENTS.md`:
`(Get-Content -Encoding UTF8 .\AGENTS.md | Measure-Object -Line).Lines` → **14 dòng** (dòng 1 là tiêu đề, dòng 2–14 là 13 quy ước có thể kiểm chứng; đạt yêu cầu ≤ 15 dòng).

| STT | Quy ước | Đạt/Chưa đạt | Đã kiểm tra bằng thao tác nào | Bằng chứng |
|---|---|---|---|---|
| 0 (Dòng 1) | `# AGENTS.md — Quy ước dự án đặt phòng họp (Ex07)` (tiêu đề tài liệu & giới hạn ≤ 15 dòng) | Đạt | Đếm tổng số dòng bằng PowerShell `Measure-Object -Line` trên file UTF-8 thực tế (14 ≤ 15 dòng) | `evidence/01-agents-md-line-count.png`, `starter-booking-app/AGENTS.md` |
| 1 (Dòng 2) | Nguồn dữ liệu: mọi danh sách phòng và lịch phải lấy từ `GET /api/rooms` và `GET /api/bookings`; cấm hardcode hoặc dùng dữ liệu mẫu. | Đạt | Rà soát mã `src/RoomSchedule.jsx`, chạy unit test xác minh gọi `fetch('/api/rooms')` & `fetch('/api/bookings')`, đối chiếu dữ liệu live trên trình duyệt với bảng SQLite qua `npm run show:bookings`. | `tests/RoomSchedule.test.jsx` (10/10 PASS), `tests/api.bookings.test.js` (3/3 PASS), `evidence/03-room-schedule-with-data.png` |
| 2 (Dòng 3) | Hợp đồng API: `GET /api/bookings` chỉ hỗ trợ lọc `?owner=` ở server (chưa có `?roomId=`); màn Lịch theo phòng lọc client theo trường `roomId`. | Đạt | Đối chiếu `server/index.js` dòng 27–34 với `src/RoomSchedule.jsx` (`Number(item.roomId) === roomIdNum`); chạy test đổi giữa 3 phòng và kiểm tra thực tế trên `http://localhost:5190`. | `src/RoomSchedule.jsx`, `tests/RoomSchedule.test.jsx` (`switches displayed schedule...`), `evidence/03-room-schedule-with-data.png`, `evidence/06-room-schedule-read-only.png` |
| 3 (Dòng 4) | Trạng thái lịch: chỉ hiển thị lịch chưa bị hủy (SQLite `cancelled_at IS NULL` và client loại bỏ mọi bản ghi có `cancelledAt`/`cancelled_at`). | Đạt | Test tự động truyền bản ghi có `cancelledAt` và `cancelled_at`; test API thật tạo rồi `PATCH /cancel`; kiểm tra live bằng cách hủy `"Lịch sẽ hủy kiểm thử"` và `"Demo cho khách"` ở `Lịch của tôi`, quay lại `Lịch theo phòng` xác nhận cả hai biến mất, đối chiếu cột `cancelled_at` bằng `npm run show:bookings`. | `tests/RoomSchedule.test.jsx`, `tests/api.bookings.test.js`, `evidence/04-room-schedule-cancelled-filtered.png`, `evidence/05-room-schedule-empty.png` |
| 4 (Dòng 5) | Thứ tự hiển thị: lịch trong từng phòng luôn sắp xếp tăng dần theo `date` (`YYYY-MM-DD`), sau đó tăng dần theo `startTime` (`HH:MM`). | Đạt | Test unit với danh sách xáo trộn nhiều ngày/giờ; test API thật tạo lịch muộn trước lịch sớm; kiểm tra live trên `Phòng Sen` sau khi tạo `2026-12-16 15:00` trước `2026-12-14 08:00`, xác nhận hiển thị đúng thứ tự `14/12 08:00` → `14/12 09:00` → `14/12 11:00` → `16/12 15:00`. | `tests/RoomSchedule.test.jsx` (`sorts bookings...`), `tests/api.bookings.test.js`, `evidence/03-room-schedule-with-data.png` |
| 5 (Dòng 6) | Chọn phòng: khi đổi phòng trong bộ chọn, danh sách lịch phải cập nhật đúng các lịch thuộc phòng đang chọn, không lẫn phòng khác. | Đạt | Test chuyển đổi tuần tự `Phòng Sen` (`1`) → `Phòng Trúc` (`2`) → `Phòng Mai` (`3`) cả trong Vitest và trên trình duyệt thật `http://localhost:5190`. | `tests/RoomSchedule.test.jsx`, `evidence/02-room-schedule-selector.png`, `evidence/03-room-schedule-with-data.png`, `evidence/06-room-schedule-read-only.png`, `evidence/05-room-schedule-empty.png` |
| 6 (Dòng 7) | Phòng chưa có lịch: khi phòng đã chọn không có lịch chưa hủy nào, hiển thị khối `.empty-state` thông báo rõ ràng và không kèm nút thao tác. | Đạt | Test unit với phòng chỉ có lịch đã hủy; kiểm tra live trên `Phòng Mai` sau khi hủy lịch duy nhất `"Demo cho khách"`, xác nhận `.empty-state` hiện `"Phòng này hiện chưa có lịch đặt nào."` và `0` nút bên trong. | `tests/RoomSchedule.test.jsx` (`displays an appropriate empty message...`), `evidence/05-room-schedule-empty.png` |
| 7 (Dòng 8) | Định dạng ngày giờ: hiển thị đúng mẫu `"<Thứ tiếng Việt>, DD/MM · HH:MM–HH:MM"` (dấu `·` U+00B7, dấu `–` U+2013, 24h) khớp `MyBookings.jsx`. | Đạt | So sánh mã `formatDate` giữa `RoomSchedule.jsx` và `MyBookings.jsx`; assert chuỗi chính xác (`Thứ Hai, 14/12 · 09:00–10:00`, `Chủ Nhật, 20/12 · 14:30–16:00`) trong Vitest; đối chiếu ảnh chụp live giữa `Lịch theo phòng` và `Lịch của tôi`. | `tests/RoomSchedule.test.jsx`, `evidence/03-room-schedule-with-data.png`, `evidence/09-regression-my-bookings.png` |
| 8 (Dòng 9) | Chế độ chỉ đọc: màn Lịch theo phòng không chứa nút/form/request ghi (`POST`, `PATCH`, `DELETE`) để sửa, đổi giờ, tạo hoặc hủy đặt phòng. | Đạt | Assert DOM trong Vitest (`0` button, `0` form, `0` input, mọi `fetch` đều là GET); kiểm tra DOM live trên `http://localhost:5190` xác nhận `.room-schedule` có `buttons = 0`, `forms = 0`, `inputs = 0`. | `tests/RoomSchedule.test.jsx` (`is strictly read-only...`), `evidence/06-room-schedule-read-only.png`, `evidence/03-room-schedule-with-data.png` |
| 9 (Dòng 10) | Giao diện thống nhất: dùng lại biến màu và class có sẵn trong `src/styles.css` (`.booking-list`, `.booking-card`, `.booking-time`, `.empty-state`, `.status-text`, `.error-text`). | Đạt | Kiểm tra JSX trong `RoomSchedule.jsx`, CSS trong `styles.css`, assert selector trong Vitest và đối chiếu trực quan 4 màn hình qua ảnh chụp thật. | `src/RoomSchedule.jsx`, `src/styles.css`, `evidence/03-room-schedule-with-data.png`, `evidence/09-regression-my-bookings.png` |
| 10 (Dòng 11) | Trạng thái tải và lỗi: khi gọi API phải hiển thị `.status-text` lúc đang tải, `.error-text` khi lỗi và chặn cập nhật state sau khi unmount/đổi phòng. | Đạt | Chạy các test Vitest cho trạng thái đang tải phòng, lỗi HTTP 500 ở `/api/rooms` & `/api/bookings`, danh sách phòng rỗng và test race-condition khi đổi phòng nhanh (`ignores stale booking responses...`). | `tests/RoomSchedule.test.jsx` (10/10 PASS) |
| 11 (Dòng 12) | Phạm vi chức năng: màn Lịch theo phòng chỉ chọn phòng và xem lịch; không thêm lọc ngày, tìm kiếm, xuất file hay hồ sơ người dùng ngoài yêu cầu. | Đạt | Rà soát toàn bộ JSX `src/RoomSchedule.jsx` và kiểm tra trực quan giao diện live trên trình duyệt: chỉ có bộ chọn phòng + thông tin phòng đang chọn + danh sách lịch chỉ đọc. | `src/RoomSchedule.jsx`, `evidence/02-room-schedule-selector.png`, `evidence/03-room-schedule-with-data.png` |
| 12 (Dòng 13) | Bảo toàn màn cũ: không sửa `Rooms.jsx`, `BookingForm.jsx`, `MyBookings.jsx` và `server/` khi không có lỗi thực tế; điều hướng giữ state `screen` trong `src/main.jsx`. | Đạt | So sánh mã băm SHA-256 của 6 file (`src/Rooms.jsx`, `src/BookingForm.jsx`, `src/MyBookings.jsx`, `server/db.js`, `server/index.js`, `server/show-bookings.js`) với `starter-booking-app` gốc: cả 6 file `IDENTICAL`. | Log kiểm tra SHA-256, `tests/AppNavigation.test.jsx`, `evidence/07-regression-rooms.png`, `evidence/08-regression-booking-form.png`, `evidence/09-regression-my-bookings.png` |
| 13 (Dòng 14) | Quy trình kiểm chứng: viết test trước khi code (RED → GREEN); trước khi bàn giao phải chạy `npm test`, `npm run build` và mở kiểm trực tiếp cả 4 màn trên cổng `5190`/`5191`. | Đạt | Thực hiện đầy đủ RED (`2 failed | 1 passed`) → GREEN (`14/14 PASS`) → `npm run build` (`2.23s`) → chạy thật `npm run server` (`5191`) + `npm run dev` (`5190`) và kiểm tra live đủ 4 màn với `0` lỗi console. | `ai-log.md`, `verification-report.md`, toàn bộ 9 ảnh trong `evidence/` |

## 5. Kết quả kiểm tra hồi quy 3 màn hình cũ (mở trực tiếp trên `http://localhost:5190`)

1. **Phòng họp (`src/Rooms.jsx` — không chỉnh sửa):**
   - Tải đúng 3 phòng thật từ `GET /api/rooms` (`Phòng Sen` 6 người, `Phòng Trúc` 10 người, `Phòng Mai` 20 người).
   - Bấm `"Đặt phòng này"` tại `Phòng Sen` chuyển sang `Đặt phòng họp` với dropdown tự chọn đúng `Phòng Sen` (`value="1"`).
   - Ảnh bằng chứng: `evidence/07-regression-rooms.png`.
2. **Đặt phòng họp (`src/BookingForm.jsx` — không chỉnh sửa):**
   - Tạo thật thành công 3 lịch mới trên `Phòng Sen` (`Họp tổng kết dự án`, `Họp buổi sáng sớm`, `Lịch sẽ hủy kiểm thử`), mỗi lượt `POST /api/bookings` trả HTTP `201` và hiện `"Đã đặt phòng"`.
   - Ảnh bằng chứng: `evidence/08-regression-booking-form.png`.
3. **Lịch của tôi (`src/MyBookings.jsx` — không chỉnh sửa):**
   - Hiển thị đầy đủ các lịch của `Nam` từ `GET /api/bookings?owner=Nam`, giữ nguyên nút `"Đổi giờ"` và `"Hủy lịch"`.
   - Kiểm tra thao tác `"Đổi giờ"` cho `"Họp tổng kết dự án"` từ `15:00–16:00` sang `15:30–16:30` thành công (cập nhật ngay sang `Thứ Tư, 16/12 · 15:30–16:30`).
   - Kiểm tra thao tác `"Hủy lịch"` → `"Chắc chắn hủy"` cho `"Lịch sẽ hủy kiểm thử"` và `"Demo cho khách"` thành công, đồng thời phản ánh chính xác trong SQLite (`cancelled_at` được ghi timestamp) và biến mất khỏi `Lịch theo phòng`.
   - Ảnh bằng chứng: `evidence/09-regression-my-bookings.png`.
4. **Kiểm tra dữ liệu SQLite (`npm run show:bookings`) sau phiên kiểm thử live:**
   - Tổng 7 bản ghi trong bảng `bookings`: 4 bản ghi đang hoạt động (`cancelled_at = null`: id `1, 3, 5, 7`) và 3 bản ghi đã hủy mềm (`cancelled_at != null`: id `2` bị hủy trực tiếp, id `4` bị thay thế khi đổi giờ sang id `7`, id `6` bị hủy kiểm thử). Không phát sinh lỗi console trình duyệt.
   - Sau khi kết thúc phiên kiểm thử và chụp ảnh bằng chứng, đã xóa tệp tạm `server/data.db` để dữ liệu khởi tạo lại sạch ở lần chạy tiếp theo.

## 6. Danh mục bằng chứng thực tế (`evidence/`)

1. `evidence/01-agents-md-line-count.png` — Nội dung đầy đủ `starter-booking-app/AGENTS.md` và xác nhận số dòng (`14 / 15`).
2. `evidence/02-room-schedule-selector.png` — Màn `Lịch theo phòng` ở trạng thái chọn phòng ban đầu (`-- Chọn phòng --`).
3. `evidence/03-room-schedule-with-data.png` — Màn `Lịch theo phòng` có dữ liệu (`Phòng Sen`, 4 lịch sắp xếp tăng dần theo ngày và giờ, định dạng thống nhất).
4. `evidence/04-room-schedule-cancelled-filtered.png` — Màn `Lịch theo phòng` sau khi hủy `"Lịch sẽ hủy kiểm thử"` (lịch hủy biến mất, còn 3 lịch hoạt động và cập nhật giờ mới `15:30–16:30`).
5. `evidence/05-room-schedule-empty.png` — Màn `Lịch theo phòng` khi chọn `Phòng Mai` không còn lịch hoạt động nào (`.empty-state`, không có nút thao tác).
6. `evidence/06-room-schedule-read-only.png` — Màn `Lịch theo phòng` khi đổi sang `Phòng Trúc`, xác nhận chỉ hiển thị lịch của `Phòng Trúc` ở chế độ chỉ đọc (không có nút sửa/hủy).
7. `evidence/07-regression-rooms.png` — Hồi quy màn cũ 1: `Phòng họp`.
8. `evidence/08-regression-booking-form.png` — Hồi quy màn cũ 2: `Đặt phòng họp` (đặt phòng thành công).
9. `evidence/09-regression-my-bookings.png` — Hồi quy màn cũ 3: `Lịch của tôi` (đổi giờ thành công, còn đầy đủ nút `Đổi giờ` / `Hủy lịch`).
