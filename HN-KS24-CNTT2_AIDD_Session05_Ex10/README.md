# HN-KS24-CNTT2 — AIDD Session 05 – Ex10 (Gỡ một hội thoại làm ba việc)

Bài tập **Ex10 (Session 05)** thực hiện bóc tách hội thoại gốc đang rối ba việc của Nam (`ex10/docs/chat-log.md`) thành ba công việc độc lập, so sánh hai phương án tổ chức hội thoại theo 4 tiêu chí, viết ba lời giao độc lập, **chỉ triển khai duy nhất một công việc** theo quy trình **TDD (Test trước, Code sau)** và bàn giao đầy đủ hai công việc còn lại trong `docs/handoff.md`.

## Phân tách phạm vi thực hiện trong Ex10

| Công việc | Trạng thái trong Ex10 | Chi tiết |
|---|---|---|
| **Việc 1:** Thêm ô tìm kiếm theo nội dung ở màn "Lịch của tôi" | **Đã triển khai & kiểm thử (TDD RED → GREEN)** | Sửa duy nhất `src/MyBookings.jsx` và `src/styles.css` (lọc ngay khi gõ theo `title`, không phân biệt hoa/thường tiếng Việt, hiển thị `'Không tìm thấy lịch phù hợp'` theo yêu cầu chị Linh). |
| **Việc 2:** Hiển thị số lịch của mỗi phòng theo ngày chọn được ở màn "Phòng họp" | **Chưa triển khai — Đã bàn giao** | Bàn giao đầy đủ 12 mục (gồm yêu cầu chị Linh: không đếm lịch đã hủy, ngày mặc định `14/12/2026`) tại [`docs/handoff.md`](docs/handoff.md). |
| **Việc 3:** Đổi tiêu đề màn "Đặt phòng" thành `'Đặt phòng mới'` | **Chưa triển khai — Đã bàn giao** | Bàn giao đầy đủ 12 mục tại [`docs/handoff.md`](docs/handoff.md); tiêu đề hiện tại trong `src/main.jsx` vẫn giữ nguyên `'Đặt phòng họp'`. |

## Cấu trúc thư mục sản phẩm

```text
HN-KS24-CNTT2_AIDD_Session05_Ex10/
├── docs/
│   ├── analysis.md               # Phân tích 3 việc, yêu cầu chị Linh, bảng so sánh 2 phương án & 3 lời giao
│   ├── handoff.md                # Bàn giao đầy đủ 12 mục cho Việc 2 và Việc 3 (chưa triển khai)
│   └── chat-log.md               # Bản sao nguyên văn tài liệu nguồn ex10/docs/chat-log.md
├── starter-booking-app/          # Bản sao độc lập của ứng dụng đặt phòng (chỉ triển khai Việc 1)
│   ├── server/                   # Backend Node.js + SQLite (giữ nguyên 100% SHA-256)
│   ├── src/
│   │   ├── MyBookings.jsx        # Triển khai Việc 1: ô tìm kiếm theo nội dung
│   │   ├── styles.css            # Bổ sung style tối giản cho .booking-search
│   │   ├── Rooms.jsx             # Giữ nguyên 100% (Việc 2 chưa triển khai)
│   │   ├── BookingForm.jsx       # Giữ nguyên 100%
│   │   └── main.jsx              # Giữ nguyên 100% (Việc 3 chưa triển khai)
│   ├── tests/
│   │   ├── setup.js
│   │   ├── MyBookingsSearch.test.jsx
│   │   └── RegressionScopeIsolation.test.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── vitest.config.js
├── evidence/                     # 7 ảnh chụp thực tế: sản phẩm, TDD/build và bảng so sánh
├── ai-log.md                     # Nhật ký giao việc đúng mẫu templates/ai-log.md
├── .gitignore
└── README.md
```

## Yêu cầu môi trường

- Node.js `>= 22.13` (đã kiểm chứng trên `v22.17.1`, `npm 11.6.0`).

## Hướng dẫn cài đặt và chạy ứng dụng

Mở terminal tại thư mục `HN-KS24-CNTT2_AIDD_Session05_Ex10/starter-booking-app`:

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

Truy cập ứng dụng tại: `http://localhost:5190`.

## Lệnh kiểm thử, build và kiểm tra dữ liệu

```powershell
# Chạy toàn bộ bộ test tự động (Việc 1 + Hồi quy & Cô lập phạm vi)
npm test

# Chạy build production
npm run build

# Xem danh sách lịch đặt phòng hiện có trong SQLite
npm run show:bookings
```

> Muốn đưa dữ liệu SQLite về trạng thái khởi tạo ban đầu: tắt server, xóa tệp `starter-booking-app/server/data.db`, rồi chạy lại `npm run server`.

## Các điểm kiểm tra thực tế

1. **Màn Lịch của tôi (Việc 1 — đã triển khai):**
   - Hiển thị ô nhập `"Tìm theo nội dung"` phía trên danh sách lịch của Nam (`Họp nhóm tuần`, `Demo cho khách`).
   - Gõ `"HỌP"` hoặc `"demo"` lọc ngay khi gõ, không phân biệt chữ hoa chữ thường (kể cả tiếng Việt có dấu).
   - Gõ từ khóa không khớp (ví dụ `"không tồn tại"` hoặc `"Phòng Sen"`) hiển thị chính xác thông báo của chị Linh: **`Không tìm thấy lịch phù hợp`**.
   - Xóa trống ô tìm kiếm khôi phục đầy đủ danh sách; các thao tác `Đổi giờ`, `Hủy lịch` và trạng thái rỗng gốc `"Bạn chưa có lịch đặt phòng nào."` vẫn hoạt động đúng.
2. **Cô lập phạm vi (Việc 2 & Việc 3 — chưa triển khai):**
   - Màn **Phòng họp** giữ nguyên hiện trạng (không có bộ chọn ngày, không có bộ đếm lịch).
   - Màn **Đặt phòng** giữ nguyên tiêu đề gốc `Đặt phòng họp` (chưa đổi sang `'Đặt phòng mới'`).
   - Toàn bộ 7 tệp ngoài phạm vi (`server/index.js`, `server/db.js`, `server/show-bookings.js`, `src/Rooms.jsx`, `src/BookingForm.jsx`, `src/main.jsx`, `index.html`) khớp **100% SHA-256** với `starter-booking-app` gốc.

## Bằng chứng kiểm chứng (`evidence/`)

| Tệp ảnh | Nội dung xác minh |
|---|---|
| [`evidence/01-my-bookings-search-initial.png`](evidence/01-my-bookings-search-initial.png) | Màn **Lịch của tôi** với ô `"Tìm theo nội dung"` và danh sách lịch thật của Nam từ SQLite |
| [`evidence/02-my-bookings-search-case-insensitive.png`](evidence/02-my-bookings-search-case-insensitive.png) | Gõ `"HỌP"` lọc tức thì không phân biệt hoa/thường chỉ còn `"Họp nhóm tuần"` |
| [`evidence/03-my-bookings-search-not-found.png`](evidence/03-my-bookings-search-not-found.png) | Gõ `"không tồn tại"` hiển thị đúng thông báo chị Linh yêu cầu: `'Không tìm thấy lịch phù hợp'` |
| [`evidence/04-scope-isolation-rooms-untouched.png`](evidence/04-scope-isolation-rooms-untouched.png) | Màn **Phòng họp** giữ nguyên bản gốc (chưa làm Việc 2) |
| [`evidence/05-scope-isolation-booking-title-untouched.png`](evidence/05-scope-isolation-booking-title-untouched.png) | Màn **Đặt phòng** giữ nguyên tiêu đề `'Đặt phòng họp'` (chưa làm Việc 3) |
| [`evidence/06-tdd-red-green-build.png`](evidence/06-tdd-red-green-build.png) | Kết quả thực tế **TDD RED** (`8 failed \| 2 passed`) → **TDD GREEN** (`10/10 passed`) và **Production Build** (`2.19s`) |
| [`evidence/07-conversation-comparison.png`](evidence/07-conversation-comparison.png) | Bảng so sánh 2 phương án tổ chức hội thoại theo 4 tiêu chí và lựa chọn cho tình huống của Nam |

## Tài liệu liên quan

- Phân tích 3 việc, so sánh 2 phương án & 3 lời giao độc lập: [`docs/analysis.md`](docs/analysis.md)
- Bàn giao 2 việc chưa triển khai (Việc 2 & Việc 3): [`docs/handoff.md`](docs/handoff.md)
- Hội thoại gốc của Nam: [`docs/chat-log.md`](docs/chat-log.md)
- Nhật ký giao việc: [`ai-log.md`](ai-log.md)
