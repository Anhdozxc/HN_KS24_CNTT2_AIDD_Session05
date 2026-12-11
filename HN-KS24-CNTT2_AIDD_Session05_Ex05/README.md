# HN-KS24-CNTT2 — AIDD Session 05 – Ex05

Bài tập **Ex05 (Session 05)** khắc phục tình trạng lời giao thiếu phạm vi khiến dữ liệu mẫu và thành phần thừa trong mockup (`docs/design/phong-hop-v2.*`) bị đưa nhầm vào ứng dụng đặt phòng họp.

## Cấu trúc thư mục sản phẩm

```text
HN-KS24-CNTT2_AIDD_Session05_Ex05/
├── app/                         # Mã nguồn ứng dụng Ex05 đã sửa & bộ test TDD
│   ├── docs/
│   │   ├── design/              # Tài liệu thiết kế gốc (chỉ tham khảo bố cục)
│   │   └── request.md           # Lời giao mới chuẩn 4 phần, rõ phạm vi & ưu tiên
│   ├── server/                  # Backend Node.js + SQLite (GET /api/rooms, /api/bookings)
│   ├── src/                     # Frontend React (Rooms, BookingForm, MyBookings, main)
│   ├── tests/                   # Bộ test Vitest + React Testing Library + API thật
│   ├── package.json
│   ├── vite.config.js
│   └── vitest.config.js
├── evidence/                    # Ảnh chụp màn hình thật từ ứng dụng & API
├── verification-report.md       # Khảo sát, tiêu chí, kết quả TDD & bảng đối chiếu
├── ai-log.md                    # Nhật ký giao việc đúng mẫu templates/ai-log.md
└── README.md                    # Hướng dẫn chạy và kiểm tra Ex05
```

## Yêu cầu môi trường

- Node.js `>= 22.13` (đã kiểm chứng trên `v22.17.1`).

## Hướng dẫn cài đặt và chạy ứng dụng

Mở terminal tại thư mục `HN-KS24-CNTT2_AIDD_Session05_Ex05/app`:

```powershell
npm install
```

Chạy backend và frontend trên **hai cửa sổ terminal**:

- **Terminal 1 (Backend API — cổng `5191`):**
  ```powershell
  npm run server
  ```
- **Terminal 2 (Frontend Vite — cổng `5190`):**
  ```powershell
  npm run dev
  ```

- Truy cập ứng dụng tại: `http://localhost:5190`
- Kiểm tra trực tiếp API danh sách phòng tại: `http://localhost:5190/api/rooms`

## Lệnh kiểm thử, build và kiểm tra dữ liệu

```powershell
# Chạy toàn bộ bộ test TDD (unit + integration + real API)
npm test

# Chạy build production
npm run build

# Xem các lịch đặt phòng hiện có trong SQLite
npm run show:bookings
```

> Muốn đưa dữ liệu SQLite về trạng thái mặc định ban đầu: tắt server, xóa tệp `app/server/data.db`, rồi chạy lại `npm run server`.

## Các điểm kiểm tra chính

1. Màn hình **Phòng họp** tải dữ liệu từ `GET /api/rooms` và chỉ hiển thị đúng các phòng thật từ API (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`) cùng sức chứa và nút `"Đặt phòng này"`.
2. Không xuất hiện dữ liệu mockup (6 phòng mẫu, ảnh phòng URL ngoài, nhãn `X lịch hôm nay`, hồ sơ người dùng `Nguyễn Minh Anh · Quản lý vận hành`).
3. Bấm `"Đặt phòng này"` tại `Phòng Trúc` hoặc `Phòng Mai` sẽ mở màn **Đặt phòng họp** với dropdown **Phòng** tự chọn sẵn đúng phòng đó.
4. Xử lý an toàn trạng thái đang tải, lỗi API và danh sách rỗng mà không vỡ màn hình.

## Tài liệu liên quan

- Lời giao mới: [`app/docs/request.md`](app/docs/request.md)
- Báo cáo kiểm tra & bảng đối chiếu: [`verification-report.md`](verification-report.md)
- Nhật ký giao việc: [`ai-log.md`](ai-log.md)
- Bằng chứng ảnh chụp thực tế: [`evidence/`](evidence/)
