# Báo cáo khảo sát, kiểm thử & đối chiếu — AIDD Session 05 – Ex05

- **Lớp:** `HN-KS24-CNTT2`
- **Thư mục sản phẩm:** `HN-KS24-CNTT2_AIDD_Session05_Ex05`
- **Ngày thực hiện:** 2026-12-11

---

## 1. Khảo sát hệ thống & API thực tế (Giai đoạn A)

### Kiến trúc hiện có
- **Frontend:** React `19.1.1` + Vite `7.1.5` (`npm run dev`, cổng `5190`, proxy `/api` sang `http://localhost:5191`).
- **Backend:** Node.js `v22.17.1` sử dụng `node:http` + `node:sqlite` (`npm run server`, cổng `5191`, dữ liệu tại `server/data.db`).
- **Công cụ kiểm thử bổ sung (phù hợp stack Vite/React):** Vitest `5.1.2`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`.

### Hợp đồng API `GET /api/rooms` thực tế
- **Endpoint:** `GET /api/rooms` (proxy qua `http://localhost:5190/api/rooms` -> `http://localhost:5191/api/rooms`)
- **HTTP Status:** `200 OK` (`content-type: application/json; charset=utf-8`)
- **Dữ liệu JSON thực tế trả về từ SQLite (`server/db.js`):**

```json
[
  {"id": 1, "name": "Phòng Sen", "capacity": 6},
  {"id": 2, "name": "Phòng Trúc", "capacity": 10},
  {"id": 3, "name": "Phòng Mai", "capacity": 20}
]
```

### Tiêu chí nghiệm thu (Acceptance Criteria)
1. Màn hình "Phòng họp" (`src/Rooms.jsx`) tải dữ liệu trực tiếp từ `GET /api/rooms`, không hardcode danh sách phòng.
2. Hiển thị đúng các phòng từ API thật (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`) cùng sức chứa tương ứng và nút `"Đặt phòng này"`; có khả năng hiển thị linh hoạt số lượng phòng bất kỳ trả về từ API.
3. Loại bỏ toàn bộ nội dung mockup ngoài phạm vi: 6 phòng giả, ảnh URL ngoài, nhãn `X lịch hôm nay`, khối hồ sơ `Nguyễn Minh Anh · Quản lý vận hành` trên header.
4. Khi bấm `"Đặt phòng này"` tại phòng nào, `BookingForm` mở ra đã chọn sẵn đúng phòng đó (`room.id`) và dropdown chỉ chứa các phòng hợp lệ từ API.
5. Xử lý hợp lý trạng thái `loading`, lỗi API (`HTTP 500`/lỗi mạng), và danh sách rỗng (`[]`) cho cả `Rooms` và `BookingForm` mà không vỡ màn hình.
6. Không ảnh hưởng hồi quy đến điều hướng (`Phòng họp`, `Đặt phòng`, `Lịch của tôi`) và luồng đặt phòng thật lưu vào SQLite.

### Các thành phần mockup bị cấm đưa vào sản phẩm
- 6 phòng mẫu trong `docs/design/phong-hop-v2.html`: `Phòng Họp Sao Mai`, `Phòng Hội Thảo Titan`, `Phòng Sáng Tạo`, `Phòng Điều Hành`, `Phòng Họp Nhanh`, `Phòng Tập Huấn`.
- Ảnh minh họa phòng từ `lh3.googleusercontent.com/aida-public/...`.
- Nhãn số lịch trong ngày (`3 lịch hôm nay`, `5 lịch hôm nay`, `0 lịch hôm nay`, `2 lịch hôm nay`, `1 lịch hôm nay`).
- Khối người dùng & avatar trên header (`Nguyễn Minh Anh · Quản lý vận hành`).
- Tiêu đề `Phòng họp v2` và mục menu `Tổng quan`, `Lịch đặt phòng`.

---

## 2. Kế hoạch và kết quả kiểm thử TDD (Giai đoạn B → C → D)

### Bộ test đã xây dựng trước khi sửa code sản phẩm
- `app/tests/Rooms.test.jsx` (7 test): kiểm tra gọi `GET /api/rooms`, hiển thị dữ liệu thật và loại bỏ dữ liệu mockup, render động nhiều phòng (5 phòng), truyền đúng `room.id` khi bấm đặt từng phòng, trạng thái `loading`, lỗi HTTP 500, lỗi mạng, và danh sách rỗng `[]`.
- `app/tests/BookingFlow.test.jsx` (6 test): kiểm tra header không chứa user mockup, luồng tích hợp đặt từ 2 phòng khác nhau (`Phòng Trúc` id=2 và `Phòng Mai` id=3) chọn sẵn đúng phòng & gửi `POST /api/bookings` đúng `roomId`, hồi quy `Lịch của tôi`, và khả năng chịu lỗi/rỗng/fallback của `BookingForm`.
- `app/tests/api.rooms.test.js` (1 test): gọi HTTP thật tới `server/index.js` (`GET http://127.0.0.1:5191/api/rooms`) kiểm tra schema `{id, name, capacity}` và đúng 3 phòng seed từ SQLite.

### Kết quả chạy TDD
- **Giai đoạn RED (trước khi sửa code sản phẩm):**
  - `npm test` thất bại **12/14 test** (và sau khi bổ sung kiểm tra submit fallback `roomId`, toàn bộ **13/13 test frontend đều RED**, chỉ `api.rooms.test.js` 1/1 PASS).
  - Lỗi thực tế ghi nhận:
    - `Rooms.jsx` render 6 phòng mockup cứng, không gọi `GET /api/rooms`, không có loading/error/empty state.
    - `main.jsx` render khối mockup `Nguyễn Minh Anh · Quản lý vận hành`.
    - `BookingForm.jsx:25` **crash thật** với `TypeError: rooms.map is not a function` khi `/api/rooms` trả về lỗi HTTP 500 JSON `{error: ...}`.
    - `BookingForm.jsx` giữ `roomId: '1'` mặc định khi API trả về danh sách có ID bắt đầu từ `10` (`Expected "10", Received "1"`).
- **Giai đoạn GREEN (sau khi triển khai sửa trong phạm vi):**
  - `npm test`: **3/3 test files PASS, 14/14 tests PASS** (0 lỗi, 0 unhandled exception).
  - `npm run build`: **thành công** (`dist/index.html`, `dist/assets/index-*.css`, `dist/assets/index-*.js`, built in 6.34s).

---

## 3. Bảng đối chiếu sản phẩm ban đầu với yêu cầu & API thật

Bảng dưới đây đối chiếu dữ liệu thực tế ghi nhận từ bản ban đầu của `ex05/app`, kết quả API thật `GET /api/rooms`, và sản phẩm sau khi hoàn thiện:

| STT | Điều cần kiểm | Đang thấy | Phải là | Bằng chứng |
|---|---|---|---|---|
| 1 | Nguồn dữ liệu danh sách phòng | `Rooms.jsx` hardcode mảng hằng `ROOMS` gồm 6 phòng tĩnh, hoàn toàn không gọi `GET /api/rooms`. | Dữ liệu phòng phải được tải động từ API thật `GET /api/rooms` (`[{"id":1,"name":"Phòng Sen","capacity":6},{"id":2,"name":"Phòng Trúc","capacity":10},{"id":3,"name":"Phòng Mai","capacity":20}]`). | Trước sửa: `evidence/01-before-mockup-bug.png`. API thật: `evidence/03-api-get-rooms.png`. Sau sửa: `evidence/02-rooms-api-list.png` & test `Rooms.test.jsx` PASS. |
| 2 | Tên phòng và sức chứa hiển thị trên màn hình "Phòng họp" | Hiển thị 6 phòng mẫu từ mockup: `Phòng Họp Sao Mai (6)`, `Phòng Hội Thảo Titan (20)`, `Phòng Sáng Tạo (12)`, `Phòng Điều Hành (8)`, `Phòng Họp Nhanh (4)`, `Phòng Tập Huấn (30)`. | Chỉ hiển thị đúng các phòng từ API thật: `Phòng Sen` (`Sức chứa: 6 người`), `Phòng Trúc` (`Sức chứa: 10 người`), `Phòng Mai` (`Sức chứa: 20 người`). | Trước sửa: `evidence/01-before-mockup-bug.png`. Sau sửa: `evidence/02-rooms-api-list.png` (khớp 100% với `evidence/03-api-get-rooms.png`). |
| 3 | Nội dung mockup ngoài phạm vi trên thẻ phòng và header | Thẻ phòng chứa ảnh URL ngoài (`lh3.googleusercontent.com`) và dòng `3/5/0/2/1 lịch hôm nay`; header chứa khối user giả `Nguyễn Minh Anh · Quản lý vận hành` kèm avatar. | Chỉ giữ tên phòng, sức chứa và nút `"Đặt phòng này"`; header chỉ giữ tiêu đề và 3 nút điều hướng (`Phòng họp`, `Đặt phòng`, `Lịch của tôi`), không ảnh giả, không số lịch giả, không hồ sơ giả. | Trước sửa: `evidence/01-before-mockup-bug.png`. Sau sửa: `evidence/02-rooms-api-list.png` (`imgCount: 0`, không còn text mockup). |
| 4 | Tự chọn đúng phòng trên Form đặt phòng (kiểm chứng từ 2 phòng khác nhau) | Bấm đặt từ phòng mockup ID 1–3 mở sang phòng tên hoàn toàn khác (`Phòng Sen`/`Trúc`/`Mai`); bấm từ phòng mockup ID 4–6 truyền ID không tồn tại trong API. | Bấm `"Đặt phòng này"` tại `Phòng Trúc` (id=2) -> Form chọn sẵn `Phòng Trúc` (`value="2"`); bấm tại `Phòng Mai` (id=3) -> Form chọn sẵn `Phòng Mai` (`value="3"`). Dropdown chỉ có đúng 3 phòng API thật. | Sau sửa: `evidence/04-booking-form-room-2-phong-truc.png`, `evidence/05-booking-form-room-3-phong-mai.png`, và test `BookingFlow.test.jsx` PASS. |
| 5 | Luồng đặt phòng thật lưu DB & hồi quy màn "Lịch của tôi" | Không thể tin cậy ID phòng khi đặt từ danh sách mockup. | Đặt thử `Họp kiểm thử Ex05` tại `Phòng Mai` (ngày `2026-12-18`, `10:00–11:00`) trả về `"Đã đặt phòng"`, lưu thành công `room_id = 3` trong SQLite và hiển thị đúng trên `"Lịch của tôi"`. | Sau sửa: `evidence/06-booking-success-and-my-bookings.png` và kết quả `npm run show:bookings` (bản ghi `id=4`, `room_id=3`, `owner='Nam'`, `title='Họp kiểm thử Ex05'`). |
| 6 | Xử lý trạng thái loading, lỗi API và danh sách rỗng | `Rooms.jsx` không có loading/error/empty state; `BookingForm.jsx` crash với `TypeError: rooms.map is not a function` khi API trả lỗi HTTP 500 và gửi sai `roomId='1'` khi fallback. | Hiển thị trạng thái tải (`Đang tải danh sách phòng...`), thông báo lỗi (`Không tải được danh sách phòng`) và trạng thái rỗng (`Chưa có phòng họp nào.`) an toàn, không vỡ màn hình; fallback đúng `rooms[0].id`. | Kiểm chứng tự động trong `tests/Rooms.test.jsx` và `tests/BookingFlow.test.jsx` (14/14 PASS). |

---

## 4. Danh mục bằng chứng thực tế (`evidence/`)

1. `evidence/01-before-mockup-bug.png` — Ảnh màn hình ứng dụng ban đầu trước khi sửa (6 phòng mockup, ảnh giả, số lịch giả, hồ sơ giả `Nguyễn Minh Anh`).
2. `evidence/02-rooms-api-list.png` — Ảnh màn hình `"Phòng họp"` sau khi sửa, hiển thị đúng 3 phòng từ API thật (`Phòng Sen`, `Phòng Trúc`, `Phòng Mai`).
3. `evidence/03-api-get-rooms.png` — Kết quả gọi thật `GET http://localhost:5190/api/rooms` trả về JSON 3 phòng từ SQLite.
4. `evidence/04-booking-form-room-2-phong-truc.png` — Form đặt phòng sau khi bấm `"Đặt phòng này"` từ `Phòng Trúc` (dropdown đã chọn sẵn `Phòng Trúc`).
5. `evidence/05-booking-form-room-3-phong-mai.png` — Form đặt phòng sau khi bấm `"Đặt phòng này"` từ `Phòng Mai` (dropdown đã chọn sẵn `Phòng Mai`).
6. `evidence/06-booking-success-and-my-bookings.png` — Màn `"Lịch của tôi"` sau khi đặt thành công lịch `"Họp kiểm thử Ex05"` tại `Phòng Mai` (kiểm chứng end-to-end + hồi quy).
