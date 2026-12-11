# Tài liệu Bàn giao Công việc (Handoff) — AIDD Session 05 – Ex10

- **Lớp:** `HN-KS24-CNTT2`
- **Bài tập:** S05 Bài 10 — Gỡ một hội thoại làm ba việc (`HN-KS24-CNTT2_AIDD_Session05_Ex10`)
- **Trạng thái tổng quan:**
  - **Đã triển khai trong Ex10:** **Việc 1** — Thêm ô tìm kiếm theo nội dung ở màn "Lịch của tôi" (`starter-booking-app/src/MyBookings.jsx`, `starter-booking-app/src/styles.css`).
  - **Chưa triển khai (bàn giao trong tài liệu này):** **Việc 2** và **Việc 3**.
- **Mục đích tài liệu:** Cung cấp đầy đủ ngữ cảnh, quyết định đã chốt, yêu cầu còn hiệu lực của chị Linh, phạm vi mã nguồn, tiêu chí nghiệm thu và danh sách test cần viết để một agent khác có thể tiếp tục từng việc độc lập mà **không cần đọc lại toàn bộ `ex10/docs/chat-log.md`**.

> [!IMPORTANT]
> Cả hai công việc dưới đây đều đang ở trạng thái **CHƯA TRIỂN KHAI (Pending)**. Không có dòng mã nguồn sản phẩm nào của Việc 2 hoặc Việc 3 được thực hiện trong `starter-booking-app` của Ex10. Agent tiếp nhận nên thực hiện từng việc trong một hội thoại riêng theo quy trình **TDD (viết test RED trước, sửa code GREEN sau)**.

---

## Bàn giao 1 — Việc 2: Hiển thị số lịch của mỗi phòng theo ngày chọn được ở màn "Phòng họp"

- **Trạng thái hiện tại:** **Chưa triển khai (Chờ thực hiện)**

### 1. Tên công việc
Hiển thị số lịch của mỗi phòng theo ngày chọn được ở màn "Phòng họp".

### 2. Mục tiêu
Giúp người dùng mở màn hình **Phòng họp** có thể chọn một ngày bất kỳ (mặc định `14/12/2026`) và nhìn thấy ngay mỗi phòng họp hiện có bao nhiêu lịch đặt còn hiệu lực trong ngày đó.

### 3. Các quyết định đã thống nhất
- Màn hình **Phòng họp** (`src/Rooms.jsx`) có bộ chọn ngày (`<input type="date">`) và hiển thị số lịch tương ứng trên mỗi thẻ phòng.
- Phía backend (`server/index.js`) trả thêm số lịch của từng phòng theo ngày được chọn (hướng đã chốt ở lượt 5 hội thoại gốc).
- Lịch đã hủy (`cancelled_at IS NOT NULL`) **không được đếm**.
- Ngày mặc định khi mở màn hình là **`14/12/2026`** (giá trị ISO cho input date: `'2026-12-14'`).
- Đếm toàn bộ lịch hợp lệ của phòng trong ngày (không giới hạn theo `owner = 'Nam'`; tính tất cả người đặt như Nam, Hà...).

### 4. Yêu cầu của chị Linh liên quan (còn hiệu lực)
- **Trích nguyên văn (lượt 4):** `"Lịch đã hủy không được đếm. Ngày mặc định là 14/12/2026."`

### 5. Tài liệu nguồn
- Hội thoại gốc: `ex10/docs/chat-log.md` (bản sao tại `HN-KS24-CNTT2_AIDD_Session05_Ex10/docs/chat-log.md`, lượt 3–5).
- Tài liệu phân tích & lời giao độc lập: `HN-KS24-CNTT2_AIDD_Session05_Ex10/docs/analysis.md` (mục 2 – Việc 2 và mục 4 – Lời giao cho Việc 2).

### 6. Các file hoặc khu vực code cần đọc
- `HN-KS24-CNTT2_AIDD_Session05_Ex10/starter-booking-app/server/db.js` — xem cấu trúc bảng `rooms` (`id`, `name`, `capacity`), bảng `bookings` (`room_id`, `date`, `cancelled_at`) và dữ liệu seed mặc định:
  - `2026-12-14`: Phòng Sen (`id=1`, Nam), Phòng Trúc (`id=2`, Hà); Phòng Mai (`id=3`) có `0` lịch.
  - `2026-12-15`: Phòng Mai (`id=3`, Nam); Phòng Sen và Phòng Trúc có `0` lịch.
- `HN-KS24-CNTT2_AIDD_Session05_Ex10/starter-booking-app/server/index.js` — dòng 24–26: hiện tại `GET /api/rooms` mới chỉ chạy `SELECT * FROM rooms`.
- `HN-KS24-CNTT2_AIDD_Session05_Ex10/starter-booking-app/src/Rooms.jsx` — hiện gọi `fetch('/api/rooms')`, render `.room-grid` / `.room-card` gồm tên phòng, sức chứa và nút `"Đặt phòng này"`.
- `HN-KS24-CNTT2_AIDD_Session05_Ex10/starter-booking-app/src/BookingForm.jsx` — dòng 10–12: cũng gọi `fetch('/api/rooms')` không có query param; phải đọc để bảo đảm tương thích ngược.
- `HN-KS24-CNTT2_AIDD_Session05_Ex10/starter-booking-app/src/styles.css` — xem các token màu và class `.room-card`, `.rooms-subtitle` để giữ giao diện thống nhất.

### 7. Phạm vi được phép sửa
- `starter-booking-app/server/index.js` — mở rộng `GET /api/rooms` hỗ trợ query `?date=YYYY-MM-DD` (mặc định `2026-12-14` hoặc trả `bookingCount` theo `date`, dùng `LEFT JOIN` và điều kiện `b.cancelled_at IS NULL AND b.date = ?`).
- `starter-booking-app/src/Rooms.jsx` — thêm state `selectedDate = '2026-12-14'`, input chọn ngày, gọi `GET /api/rooms?date=${selectedDate}`, hiển thị số lịch trên từng `.room-card`, xử lý loading/error và tránh race condition khi đổi ngày nhanh.
- `starter-booking-app/src/styles.css` — bổ sung style tối giản cho bộ chọn ngày và dòng hiển thị số lịch.
- `starter-booking-app/tests/` — thêm test mới cho API `GET /api/rooms?date=...` và UI `Rooms.jsx`, đồng thời cập nhật lại kiểm tra cô lập phạm vi nếu trước đó có test khẳng định Việc 2 chưa triển khai.

### 8. Phạm vi không được sửa
- **Không sửa `starter-booking-app/src/MyBookings.jsx`** (đã hoàn thành Việc 1, tránh làm hỏng tính năng tìm kiếm theo nội dung).
- **Không sửa `starter-booking-app/src/main.jsx`** (thuộc phạm vi Việc 3 — đổi tiêu đề màn Đặt phòng).
- **Không sửa `starter-booking-app/src/BookingForm.jsx`**.
- **Không thay đổi schema bảng hoặc dữ liệu seed trong `starter-booking-app/server/db.js`**.
- Không thêm tính năng ngoài yêu cầu (ví dụ: hiển thị danh sách chi tiết lịch trên thẻ phòng, lọc sức chứa, hủy lịch ngay ở màn Phòng họp).

### 9. Acceptance criteria
1. Khi mở màn **Phòng họp**, bộ chọn ngày (`input[type="date"]`) có giá trị mặc định là `'2026-12-14'` (`14/12/2026`).
2. Với dữ liệu khởi tạo ở ngày `2026-12-14`:
   - `Phòng Sen` hiển thị `1` lịch.
   - `Phòng Trúc` hiển thị `1` lịch.
   - `Phòng Mai` hiển thị `0` lịch.
3. Khi người dùng đổi sang ngày `2026-12-15`:
   - `Phòng Sen` hiển thị `0` lịch.
   - `Phòng Trúc` hiển thị `0` lịch.
   - `Phòng Mai` hiển thị `1` lịch.
4. Khi chọn một ngày không có lịch nào (ví dụ `2026-12-20`), cả 3 phòng vẫn hiển thị đầy đủ với số lịch đều bằng `0`.
5. Khi hủy một lịch thuộc ngày đang chọn (`PATCH /api/bookings/:id/cancel`), API và màn **Phòng họp** giảm số lịch của phòng đó đi `1` (lịch đã hủy không được đếm).
6. Khi tạo mới một lịch vào ngày đang chọn (`POST /api/bookings`), API và màn **Phòng họp** tăng số lịch của phòng đó thêm `1`.
7. Gọi `GET /api/rooms` không kèm `?date` vẫn trả về mảng JSON hợp lệ gồm đủ các phòng với `id`, `name`, `capacity` để `BookingForm.jsx` hoạt động bình thường.
8. Nút `"Đặt phòng này"` vẫn điều hướng sang màn Đặt phòng với đúng `roomId`, và toàn bộ test của Việc 1 (`MyBookings`) vẫn PASS.

### 10. Các bước thực hiện tiếp theo
1. **Mở hội thoại mới chỉ dành cho Việc 2** với lời giao của Việc 2 từ `docs/analysis.md`.
2. **Bước TDD RED:** Viết test API (`tests/api.roomsCount.test.js`) và test UI (`tests/RoomsCount.test.jsx`) kiểm tra đủ 8 acceptance criteria ở trên; chạy `npm test` và xác nhận các test mới đều FAIL.
3. **Bước triển khai backend (`server/index.js`):**
   - Trong nhánh `GET /api/rooms`, đọc `const date = url.searchParams.get('date') || '2026-12-14';` (hoặc chỉ tính theo `date` nếu có truyền; khuyến nghị luôn trả kèm `bookingCount` theo `date` với mặc định `'2026-12-14'` để response đồng nhất và giữ đủ `id`, `name`, `capacity`).
   - Dùng truy vấn `LEFT JOIN bookings b ON b.room_id = r.id AND b.date = ? AND b.cancelled_at IS NULL GROUP BY r.id ORDER BY r.id ASC` để phòng không có lịch vẫn trả `COUNT(b.id) AS bookingCount = 0`.
   - Kiểm tra định dạng `date` hợp lệ (`YYYY-MM-DD`) nếu cần xử lý đầu vào xấu.
4. **Bước triển khai frontend (`src/Rooms.jsx` + `src/styles.css`):**
   - Thêm state `date` mặc định `'2026-12-14'`.
   - Thêm `<label>` + `<input type="date" value={date} onChange={...} />`.
   - Gọi `fetch(\`/api/rooms?date=${encodeURIComponent(date)}\`)` trong `useEffect` phụ thuộc `[date]`, có biến cờ `active` chống stale state khi đổi ngày nhanh.
   - Hiển thị số lịch trên từng `.room-card` (ví dụ: `{room.bookingCount} lịch`).
5. **Bước kiểm thử GREEN & hồi quy:** Chạy `npm test`, `npm run build`, sau đó chạy server (`npm run server`) và web (`npm run dev`), kiểm tra thực tế trên trình duyệt tại `http://localhost:5190` (đổi ngày, hủy 1 lịch ở `Lịch của tôi` rồi quay lại `Phòng họp` kiểm tra số lịch giảm).

### 11. Test cần viết
- **API tests (trên SQLite thật / server thật hoặc tách handler test được):**
  - `GET /api/rooms?date=2026-12-14` trả về `Phòng Sen: 1`, `Phòng Trúc: 1`, `Phòng Mai: 0`.
  - `GET /api/rooms?date=2026-12-15` trả về `Phòng Sen: 0`, `Phòng Trúc: 0`, `Phòng Mai: 1`.
  - `GET /api/rooms?date=2026-12-20` trả về đủ 3 phòng với `bookingCount: 0`.
  - Sau khi `PATCH /api/bookings/:id/cancel` một lịch ngày `2026-12-14`, `GET /api/rooms?date=2026-12-14` giảm `bookingCount` của phòng đó xuống `0` (xác minh yêu cầu chị Linh: lịch đã hủy không được đếm).
  - Sau khi `PATCH /api/bookings/:id/reschedule` (tạo bản ghi mới + hủy bản ghi cũ trong cùng ngày), `bookingCount` vẫn không bị đếm đúp thành `2`.
  - `GET /api/rooms` (không truyền `date`) vẫn trả mảng phòng hợp lệ có `id`, `name`, `capacity`.
- **Frontend UI tests (`Vitest + React Testing Library`):**
  - Màn `Rooms` render `<input type="date">` với giá trị mặc định `'2026-12-14'` và gọi `/api/rooms?date=2026-12-14`.
  - Hiển thị đúng số lịch tương ứng cho từng phòng (gồm cả `0`).
  - Khi người dùng đổi ngày trên input sang `'2026-12-15'`, component gọi `/api/rooms?date=2026-12-15` và cập nhật số lịch hiển thị.
  - Chặn race condition khi đổi ngày liên tiếp (response cũ đến muộn không ghi đè ngày mới).
  - Xử lý lỗi API và trạng thái đang tải mà không vỡ giao diện.
  - Regression: `BookingForm` vẫn tải được danh sách phòng từ `GET /api/rooms`; bộ test `MyBookings` của Việc 1 vẫn PASS.

### 12. Rủi ro và phụ thuộc
- **Rủi ro đếm sai lịch đã đổi giờ (`reschedule`):** Xem `server/index.js` dòng 94–104 — khi đổi giờ, hệ thống set `cancelled_at` cho bản ghi cũ và `INSERT` bản ghi mới. Nếu quên điều kiện `b.cancelled_at IS NULL` khi đếm, một lịch vừa đổi giờ sẽ bị đếm thành 2!
- **Rủi ro mất phòng khi dùng `INNER JOIN` hoặc đặt điều kiện `b.date = ?` trong `WHERE`:** Nếu đặt `b.date = ?` ở mệnh đề `WHERE` thay vì trong điều kiện `ON` của `LEFT JOIN`, những phòng có `0` lịch trong ngày đó (như `Phòng Mai` ngày `2026-12-14`) sẽ biến mất khỏi màn Phòng họp.
- **Phụ thuộc `BookingForm.jsx`:** `BookingForm.jsx` đang gọi `fetch('/api/rooms')` không truyền `date`. Endpoint phải vẫn trả về mảng JSON (không đổi cấu trúc thành `{date, rooms: [...]}`) để không làm gãy `rooms.map(...)` trong `BookingForm.jsx`.
- **Phụ thuộc múi giờ / định dạng ngày:** Chị Linh viết `14/12/2026` theo định dạng Việt Nam (`DD/MM/YYYY`), nhưng SQLite `bookings.date` và HTML `<input type="date">` dùng chuẩn ISO `YYYY-MM-DD` (`'2026-12-14'`). Phải chuyển đổi/nhất quán dùng `'2026-12-14'` ở code và API.
- **Lưu ý dữ liệu DB khi test thủ công:** Khi chạy server thật rồi hủy/tạo lịch, tệp `starter-booking-app/server/data.db` bị thay đổi; cần xóa `server/data.db` và khởi động lại server nếu muốn kiểm tra lại trên bộ seed gốc.

---

## Bàn giao 2 — Việc 3: Đổi tiêu đề màn "Đặt phòng" thành "Đặt phòng mới"

- **Trạng thái hiện tại:** **Chưa triển khai (Chờ thực hiện)**

### 1. Tên công việc
Đổi tiêu đề màn "Đặt phòng" thành "Đặt phòng mới".

### 2. Mục tiêu
Cập nhật tiêu đề hiển thị (`<h1>`) của màn hình **Đặt phòng** từ `'Đặt phòng họp'` thành `'Đặt phòng mới'` đúng theo yêu cầu của Nam.

### 3. Các quyết định đã thống nhất
- Khi người dùng ở màn hình **Đặt phòng** (`screen === 'book'`), tiêu đề chính `<h1>` hiển thị đúng chuỗi `'Đặt phòng mới'`.
- Không thay đổi tiêu đề hai màn hình còn lại (`'Phòng họp'`, `'Lịch của tôi'`), không thay đổi nhãn các nút điều hướng hoặc nút gửi biểu mẫu (`"Đặt phòng"`).

### 4. Yêu cầu của chị Linh liên quan
- **Không có.** Hai yêu cầu của chị Linh trong hội thoại gốc thuộc về Việc 2 (lượt 4) và Việc 1 (lượt 8), không có yêu cầu nào gắn với Việc 3.

### 5. Tài liệu nguồn
- Hội thoại gốc: `ex10/docs/chat-log.md` (bản sao tại `HN-KS24-CNTT2_AIDD_Session05_Ex10/docs/chat-log.md`, lượt 6).
- Tài liệu phân tích & lời giao độc lập: `HN-KS24-CNTT2_AIDD_Session05_Ex10/docs/analysis.md` (mục 2 – Việc 3 và mục 4 – Lời giao cho Việc 3).

### 6. Các file hoặc khu vực code cần đọc
- `HN-KS24-CNTT2_AIDD_Session05_Ex10/starter-booking-app/src/main.jsx` — xem hằng số `TITLES` (dòng 8–12) và `<h1>{TITLES[screen]}</h1>` (dòng 26):
  ```js
  const TITLES = {
    rooms: 'Phòng họp',
    book: 'Đặt phòng họp',
    my: 'Lịch của tôi',
  };
  ```
- `HN-KS24-CNTT2_AIDD_Session05_Ex10/starter-booking-app/src/BookingForm.jsx` — chỉ đọc để nắm các trường form khi kiểm tra hồi quy màn Đặt phòng.

### 7. Phạm vi được phép sửa
- `starter-booking-app/src/main.jsx` — sửa giá trị `TITLES.book` từ `'Đặt phòng họp'` thành `'Đặt phòng mới'` (có thể export `App` hoặc tách nhẹ nếu cần test trực tiếp component mà không làm đổi hành vi mount).
- `starter-booking-app/tests/` — thêm test kiểm tra tiêu đề `<h1>` của màn Đặt phòng là `'Đặt phòng mới'` và giữ nguyên tiêu đề 2 màn còn lại (đồng thời cập nhật test cô lập phạm vi của Ex10 nếu trước đó có assertion giữ nguyên `'Đặt phòng họp'`).

### 8. Phạm vi không được sửa
- **Không sửa `starter-booking-app/server/index.js` và `starter-booking-app/server/db.js`**.
- **Không sửa `starter-booking-app/src/MyBookings.jsx`** (đã hoàn thành Việc 1).
- **Không sửa `starter-booking-app/src/Rooms.jsx`** (thuộc Việc 2).
- **Không sửa `starter-booking-app/src/BookingForm.jsx`**, **`starter-booking-app/src/styles.css`**, và **`starter-booking-app/index.html`** (không tự ý đổi `<title>` trình duyệt hay nhãn nút `"Đặt phòng"`).

### 9. Acceptance criteria
1. Khi bấm nút điều hướng `"Đặt phòng"`, thẻ `<h1>` hiển thị chính xác `'Đặt phòng mới'`.
2. Khi bấm `"Đặt phòng này"` từ một phòng trên màn **Phòng họp**, ứng dụng chuyển sang màn Đặt phòng với thẻ `<h1>` là `'Đặt phòng mới'` và dropdown `Phòng` chọn sẵn đúng phòng đã bấm.
3. Khi ở màn **Phòng họp**, thẻ `<h1>` vẫn là `'Phòng họp'`.
4. Khi ở màn **Lịch của tôi**, thẻ `<h1>` vẫn là `'Lịch của tôi'`.
5. Nút điều hướng vẫn giữ nhãn `"Đặt phòng"` và luồng gửi form đặt phòng (`POST /api/bookings`) hoạt động bình thường.

### 10. Các bước thực hiện tiếp theo
1. **Mở hội thoại mới chỉ dành cho Việc 3** với lời giao của Việc 3 từ `docs/analysis.md`.
2. **Bước TDD RED:** Viết test kiểm tra điều hướng tới màn Đặt phòng (qua tab `"Đặt phòng"` và qua nút `"Đặt phòng này"`) phải thấy heading cấp 1 là `'Đặt phòng mới'`, trong khi hai màn còn lại giữ nguyên `'Phòng họp'` và `'Lịch của tôi'`. Chạy `npm test` xác nhận FAIL (vì hiện đang hiển thị `'Đặt phòng họp'`).
3. **Bước triển khai (`src/main.jsx`):** Sửa dòng `book: 'Đặt phòng họp'` thành `book: 'Đặt phòng mới'`.
4. **Bước kiểm thử GREEN & hồi quy:** Chạy `npm test`, `npm run build`, sau đó mở trình duyệt tại `http://localhost:5190` kiểm tra đủ 3 màn hình và chụp ảnh xác nhận tiêu đề `'Đặt phòng mới'`.

### 11. Test cần viết
- Render ứng dụng chính (`App` từ `src/main.jsx`):
  - Mặc định ở màn Phòng họp: `getByRole('heading', {level: 1})` có nội dung `'Phòng họp'`.
  - Bấm nút điều hướng `"Đặt phòng"`: `getByRole('heading', {level: 1})` có nội dung `'Đặt phòng mới'`.
  - Quay lại màn Phòng họp rồi bấm `"Đặt phòng này"` ở `Phòng Trúc`: `getByRole('heading', {level: 1})` có nội dung `'Đặt phòng mới'` và dropdown phòng chọn đúng `Phòng Trúc`.
  - Bấm nút điều hướng `"Lịch của tôi"`: `getByRole('heading', {level: 1})` có nội dung `'Lịch của tôi'`.
  - Bộ test tìm kiếm `MyBookings` của Việc 1 vẫn PASS đầy đủ.

### 12. Rủi ro và phụ thuộc
- **Rủi ro sửa quá phạm vi (scope creep):** Dễ nhầm lẫn giữa tiêu đề màn hình (`TITLES.book` trong `<h1>`), nhãn tab điều hướng (`"Đặt phòng"`), nhãn nút submit form (`"Đặt phòng"`) và `<title>` của `index.html` (`"Đặt phòng họp"`). Hội thoại gốc chỉ yêu cầu `"Đổi tiêu đề màn Đặt phòng thành 'Đặt phòng mới' luôn."` nên chỉ sửa `TITLES.book`.
- **Rủi ro ảnh hưởng đến test cô lập phạm vi của Ex10:** Trong Ex10 (khi Việc 3 chưa triển khai), có thể có test kiểm tra hồi quy xác nhận `<h1>` màn Đặt phòng chưa bị sửa sớm (`'Đặt phòng họp'`). Khi chính thức triển khai Việc 3 ở phiên làm việc tiếp theo, cần cập nhật assertion đó sang `'Đặt phòng mới'`.
- **Phụ thuộc:** Hầu như không có phụ thuộc vào Việc 1 hay Việc 2; có thể thực hiện trước hoặc sau Việc 2 đều an toàn vì không chung tệp sửa đổi (`src/main.jsx` hoàn toàn tách biệt với `MyBookings.jsx`, `Rooms.jsx` và `server/index.js`).
