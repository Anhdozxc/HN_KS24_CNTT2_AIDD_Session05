# D24TXCN09-B — AIDD Session 05 – Ex07 (Quy ước & màn Lịch theo phòng)

Bài tập **Ex07 (Session 05)** xây dựng bộ quy ước kỹ thuật `AGENTS.md` (≤ 15 dòng) và triển khai màn hình **Lịch theo phòng** ở chế độ chỉ đọc theo quy trình TDD nghiêm ngặt (RED → GREEN), giữ nguyên kiến trúc React + Vite + Node.js/SQLite và bảo toàn toàn bộ 3 màn hình cũ.

## Cấu trúc thư mục sản phẩm

```text
D24TXCN09-B_AIDD_Session05_Ex07/
├── starter-booking-app/         # Bản sao độc lập của ứng dụng đặt phòng + AGENTS.md & bộ test TDD
│   ├── AGENTS.md                # Quy ước dự án (14 dòng <= 15 dòng, kiểm chứng được từng dòng)
│   ├── server/                  # Backend Node.js + SQLite (giữ nguyên 100% so với bản gốc)
│   ├── src/
│   │   ├── main.jsx             # Thêm tab điều hướng "Lịch theo phòng" (state screen='schedule')
│   │   ├── RoomSchedule.jsx     # Màn Lịch theo phòng chỉ đọc (mới)
│   │   ├── Rooms.jsx            # Màn cũ 1 (giữ nguyên)
│   │   ├── BookingForm.jsx      # Màn cũ 2 (giữ nguyên)
│   │   ├── MyBookings.jsx       # Màn cũ 3 (giữ nguyên)
│   │   └── styles.css           # Dùng lại token/class sẵn có, thêm style tối giản cho bộ chọn phòng
│   ├── tests/
│   │   ├── setup.js
│   │   ├── RoomSchedule.test.jsx
│   │   ├── AppNavigation.test.jsx
│   │   └── api.bookings.test.js
│   ├── package.json
│   ├── vite.config.js
│   └── vitest.config.js
├── evidence/                    # 9 ảnh chụp thực tế từ ứng dụng & kiểm chứng AGENTS.md
├── verification-report.md       # Báo cáo khảo sát, TDD RED/GREEN, bảng đối chiếu & hồi quy
├── ai-log.md                    # Nhật ký giao việc đúng mẫu templates/ai-log.md
└── README.md                    # Hướng dẫn chạy và kiểm chứng Ex07
```

## Yêu cầu môi trường

- Node.js `>= 22.13` (đã kiểm chứng trên `v22.17.1`).

## Hướng dẫn cài đặt và chạy ứng dụng

Mở terminal tại thư mục `D24TXCN09-B_AIDD_Session05_Ex07/starter-booking-app`:

```powershell
npm install
```

Chạy backend và frontend ở **hai cửa sổ terminal**:

- **Terminal 1 (Backend API — cổng `5191`):**
  ```powershell
  npm run server
  ```
- **Terminal 2 (Frontend Vite — cổng `5190`):**
  ```powershell
  npm run dev
  ```

Truy cập ứng dụng tại `http://localhost:5190` và chọn tab **Lịch theo phòng**.

## Lệnh kiểm thử, build và đối chiếu dữ liệu

```powershell
# Chạy toàn bộ bộ test tự động (unit + integration/regression + real API)
npm test

# Chạy build production
npm run build

# Xem toàn bộ bảng bookings (gồm cột cancelled_at) trong SQLite
npm run show:bookings

# Đếm số dòng thực tế của AGENTS.md (phải <= 15)
(Get-Content -Encoding UTF8 .\AGENTS.md | Measure-Object -Line).Lines
```

> Muốn đưa dữ liệu SQLite về trạng thái mặc định ban đầu: tắt server, xóa tệp `starter-booking-app/server/data.db`, rồi chạy lại `npm run server`.

## Bảng đối chiếu `AGENTS.md` (14 / 15 dòng)

| STT | Quy ước | Đạt/Chưa đạt | Đã kiểm tra bằng thao tác nào | Bằng chứng |
|---|---|---|---|---|
| 0 (Dòng 1) | Tiêu đề `AGENTS.md` & giới hạn ≤ 15 dòng thực tế | Đạt | Đếm số dòng UTF-8 bằng PowerShell `Measure-Object -Line` = 14 dòng | [`evidence/01-agents-md-line-count.png`](evidence/01-agents-md-line-count.png) |
| 1 (Dòng 2) | Dữ liệu phòng & lịch lấy từ `GET /api/rooms` và `GET /api/bookings`, không dùng dữ liệu mẫu | Đạt | Kiểm tra code + test Vitest + đối chiếu dữ liệu live với `npm run show:bookings` | `tests/RoomSchedule.test.jsx`, [`evidence/03-room-schedule-with-data.png`](evidence/03-room-schedule-with-data.png) |
| 2 (Dòng 3) | `GET /api/bookings` chỉ lọc `?owner=` ở server; màn Lịch theo phòng lọc client theo `roomId` | Đạt | Đối chiếu `server/index.js` với `RoomSchedule.jsx` + test đổi phòng trong Vitest và trình duyệt thật | `tests/RoomSchedule.test.jsx`, [`evidence/06-room-schedule-read-only.png`](evidence/06-room-schedule-read-only.png) |
| 3 (Dòng 4) | Chỉ hiển thị lịch chưa hủy (`cancelled_at IS NULL` & lọc `cancelledAt`/`cancelled_at`) | Đạt | Test unit + test API hủy lịch + hủy thật ở `Lịch của tôi` rồi kiểm lại `Lịch theo phòng` | `tests/api.bookings.test.js`, [`evidence/04-room-schedule-cancelled-filtered.png`](evidence/04-room-schedule-cancelled-filtered.png) |
| 4 (Dòng 5) | Sắp xếp tăng dần theo `date` (`YYYY-MM-DD`), sau đó theo `startTime` (`HH:MM`) | Đạt | Test unit dữ liệu xáo trộn + test API + tạo lịch trái thứ tự trên `Phòng Sen` rồi kiểm tra hiển thị | `tests/RoomSchedule.test.jsx`, [`evidence/03-room-schedule-with-data.png`](evidence/03-room-schedule-with-data.png) |
| 5 (Dòng 6) | Đổi phòng cập nhật đúng lịch phòng đang chọn, không lẫn phòng khác | Đạt | Chuyển đổi liên tục `Phòng Sen` / `Phòng Trúc` / `Phòng Mai` trên Vitest và trình duyệt thật | [`evidence/02-room-schedule-selector.png`](evidence/02-room-schedule-selector.png), [`evidence/06-room-schedule-read-only.png`](evidence/06-room-schedule-read-only.png) |
| 6 (Dòng 7) | Phòng không có lịch hiển thị `.empty-state` rõ ràng, không kèm nút thao tác | Đạt | Test unit + hủy hết lịch `Phòng Mai` rồi chọn `Phòng Mai` kiểm tra thông báo và số nút = 0 | [`evidence/05-room-schedule-empty.png`](evidence/05-room-schedule-empty.png) |
| 7 (Dòng 8) | Định dạng ngày giờ `"<Thứ tiếng Việt>, DD/MM · HH:MM–HH:MM"` khớp `MyBookings.jsx` | Đạt | Assert chuỗi chính xác (dấu `·` và `–`) trong Vitest + đối chiếu trực quan với `Lịch của tôi` | [`evidence/03-room-schedule-with-data.png`](evidence/03-room-schedule-with-data.png), [`evidence/09-regression-my-bookings.png`](evidence/09-regression-my-bookings.png) |
| 8 (Dòng 9) | Chế độ chỉ đọc: không có nút/form/request ghi (`POST`, `PATCH`, `DELETE`) | Đạt | Assert DOM (`0` button/form/input, chỉ gọi GET) trong Vitest + kiểm tra DOM live | [`evidence/06-room-schedule-read-only.png`](evidence/06-room-schedule-read-only.png) |
| 9 (Dòng 10) | Giao diện thống nhất, tái sử dụng biến màu và class trong `src/styles.css` | Đạt | Rà soát CSS/JSX + kiểm tra class trong Vitest + đối chiếu ảnh chụp 4 màn hình | [`evidence/03-room-schedule-with-data.png`](evidence/03-room-schedule-with-data.png), [`evidence/09-regression-my-bookings.png`](evidence/09-regression-my-bookings.png) |
| 10 (Dòng 11) | Xử lý trạng thái tải (`.status-text`), lỗi (`.error-text`) và chặn stale state khi đổi phòng/unmount | Đạt | Chạy 4 ca test Vitest cho loading, lỗi HTTP 500, phòng rỗng và đổi phòng nhanh (race condition) | `tests/RoomSchedule.test.jsx` (10/10 PASS) |
| 11 (Dòng 12) | Không thêm tính năng ngoài yêu cầu (tìm kiếm, lọc ngày, xuất file, hồ sơ giả...) | Đạt | Rà soát `RoomSchedule.jsx` và giao diện live trên trình duyệt | [`evidence/02-room-schedule-selector.png`](evidence/02-room-schedule-selector.png), [`evidence/03-room-schedule-with-data.png`](evidence/03-room-schedule-with-data.png) |
| 12 (Dòng 13) | Không sửa `Rooms.jsx`, `BookingForm.jsx`, `MyBookings.jsx` và `server/`; giữ state `screen` trong `main.jsx` | Đạt | Kiểm tra SHA-256 6 file đều `IDENTICAL` với bản gốc + kiểm tra hồi quy live đủ 3 màn cũ | [`evidence/07-regression-rooms.png`](evidence/07-regression-rooms.png), [`evidence/08-regression-booking-form.png`](evidence/08-regression-booking-form.png), [`evidence/09-regression-my-bookings.png`](evidence/09-regression-my-bookings.png) |
| 13 (Dòng 14) | TDD RED → GREEN, chạy `npm test`, `npm run build` và mở kiểm tra live cả 4 màn trên cổng `5190`/`5191` | Đạt | RED (`2 failed \| 1 passed`) → GREEN (`14/14 PASS`) → build `2.23s` → kiểm tra trình duyệt thật `0` lỗi console | [`verification-report.md`](verification-report.md), [`ai-log.md`](ai-log.md) |

## Tài liệu liên quan

- Quy ước dự án (`14` dòng): [`starter-booking-app/AGENTS.md`](starter-booking-app/AGENTS.md)
- Báo cáo kiểm chứng & hồi quy chi tiết: [`verification-report.md`](verification-report.md)
- Nhật ký giao việc: [`ai-log.md`](ai-log.md)
- Ảnh bằng chứng thực tế: [`evidence/`](evidence/)
