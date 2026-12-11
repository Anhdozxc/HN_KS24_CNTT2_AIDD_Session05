# Nhật ký giao việc

- **Thư mục bài nộp:** `D24TXCN09-B_AIDD_Session05_Ex07`
- **Bài tập:** AIDD Session 05 – Ex07 (Quy ước `AGENTS.md` & màn `Lịch theo phòng` chỉ đọc)

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `Khảo sát starter-booking-app, giữ nguyên tài nguyên gốc bằng cách sao chép sang D24TXCN09-B_AIDD_Session05_Ex07/starter-booking-app, phân tích 3 màn hình hiện có, API và định dạng ngày giờ rồi soạn starter-booking-app/AGENTS.md tối đa 15 dòng kiểm chứng được.` | Đọc đầy đủ `server/db.js`, `server/index.js`, `src/main.jsx`, `src/Rooms.jsx`, `src/BookingForm.jsx`, `src/MyBookings.jsx`, `src/styles.css`; sao chép độc lập vào `D24TXCN09-B_AIDD_Session05_Ex07/starter-booking-app`; soạn `AGENTS.md` gồm 14 dòng (1 tiêu đề + 13 quy ước cụ thể về nguồn API, lọc `roomId`, trạng thái hủy, sắp xếp, định dạng ngày giờ, chỉ đọc, phạm vi, bảo toàn màn cũ và kiểm chứng). | Kiểm tra lại số dòng thực tế bằng `(Get-Content -Encoding UTF8 .\AGENTS.md \| Measure-Object -Line).Lines` cho kết quả **14 dòng (≤ 15)**, rà từng dòng bảo đảm đều có tiêu chí kiểm tra được và lưu ảnh `evidence/01-agents-md-line-count.png`. |
| 2 | `Làm theo TDD: viết bộ test tự động cho màn Lịch theo phòng, điều hướng/hồi quy 3 màn cũ và hợp đồng API thật trước khi viết code; chạy npm test để xác nhận RED thực tế.` | Tạo 3 file test (`tests/RoomSchedule.test.jsx`, `tests/AppNavigation.test.jsx`, `tests/api.bookings.test.js`) và cấu hình Vitest + React Testing Library + jsdom. Chạy `npm test` ghi nhận RED thật: `tests/api.bookings.test.js` pass 3/3, còn `RoomSchedule.test.jsx` lỗi thiếu file `../src/RoomSchedule.jsx` và `AppNavigation.test.jsx` lỗi `Target container is not a DOM element.` ở `src/main.jsx:58`. | Đọc log output thực tế của `npm test` (exit code `1`, `2 failed \| 1 passed (3)`), đối chiếu từng ca test với đủ 7 yêu cầu tối thiểu của màn `Lịch theo phòng`. |
| 3 | `Triển khai màn Lịch theo phòng chỉ đọc trên kiến trúc hiện tại mà không sửa 3 màn cũ và server/, sau đó chạy npm test, npm run build và mở ứng dụng thật trên cổng 5190/5191 để kiểm tra toàn bộ chức năng, hồi quy 3 màn cũ và chụp ảnh bằng chứng.` | Tạo `src/RoomSchedule.jsx`, thêm màn `schedule` và export `App` (có guard `rootElement`) trong `src/main.jsx`, bổ sung CSS tối giản trong `src/styles.css`. Chạy `npm test` đạt 13/13 rồi bổ sung test race-condition đạt **14/14 PASS**, `npm run build` thành công trong `2.23s`. Mở ứng dụng thật trên `http://localhost:5190` + backend `5191`, thực hiện đầy đủ kịch bản đặt lịch, kiểm tra sắp xếp, đổi giờ, hủy lịch, kiểm tra phòng trống, xác nhận chỉ đọc và hồi quy 3 màn cũ, chụp đủ 9 ảnh vào `evidence/`. | Kiểm tra SHA-256 xác nhận 6 file cũ (`Rooms.jsx`, `BookingForm.jsx`, `MyBookings.jsx`, `server/db.js`, `server/index.js`, `server/show-bookings.js`) hoàn toàn giống bản gốc (`IDENTICAL`); xem trực tiếp cả 9 ảnh trong `evidence/`; đối chiếu dữ liệu SQLite qua `npm run show:bookings` xác nhận đúng 4 lịch hoạt động và 3 lịch có `cancelled_at`. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- **Lệch gì:**
  1. Ở lần chạy GREEN đầu tiên (`13/13 PASS`), bộ test `tests/RoomSchedule.test.jsx` đã kiểm tra loading và lỗi HTTP nhưng **chưa có ca test riêng cho tình huống đổi phòng nhanh (race condition)** dù quy ước dòng 10 trong `AGENTS.md` yêu cầu *"chặn cập nhật state sau khi unmount/đổi phòng"*.
  2. Khi thử mở trực tiếp `http://localhost:5190/AGENTS.md` trên trình duyệt để chụp ảnh bằng chứng `AGENTS.md`, Vite trả `content-type: text/markdown` không kèm `charset=utf-8` nên chữ tiếng Việt bị lỗi mã hóa (mojibake) trên trình duyệt; tương tự khi chạy `Get-Content` mặc định của Windows PowerShell 5.1 không có `-Encoding UTF8`.
  3. Đường dẫn workspace chứa dấu ngoặc vuông `[AI Driven Software Development]` khiến lệnh `Set-Location` thông thường không vào đúng thư mục dự án do PowerShell diễn giải `[...]` là ký tự đại diện wildcard.
- **Phát hiện bằng cách nào:**
  1. Đối chiếu ngược từng dòng trong `AGENTS.md` với danh sách test trong `tests/RoomSchedule.test.jsx` trước khi lập bảng kiểm.
  2. Kiểm tra phản hồi thực tế từ phiên trình duyệt (`01-agents-md-raw.png`) và output PowerShell ngay sau khi chạy lệnh.
  3. Quan sát output `Get-Location` trả về `C:\WINDOWS\System32\WindowsPowerShell\v1.0` và lỗi `fatal: not a git repository` ở bước khảo sát ban đầu.
- **Đã xử lý và kiểm lại ra sao:**
  1. Bổ sung thêm ca test `ignores stale booking responses when switching rooms rapidly` vào `tests/RoomSchedule.test.jsx` (dùng promise trễ cho phòng 1 giải quyết sau khi đã chuyển sang phòng 2) và chạy lại `npm test` xác nhận **14/14 PASS (3/3 file)**.
  2. Đọc và đếm dòng `AGENTS.md` bằng `-Encoding UTF8` kết hợp `Measure-Object -Line`, đồng thời xuất ảnh kiểm chứng UTF-8 rõ nét tại `evidence/01-agents-md-line-count.png` và kiểm tra trực quan từng dòng tiếng Việt không bị lỗi dấu hay cắt chữ.
  3. Sử dụng thống nhất `Set-Location -LiteralPath` và `-LiteralPath` cho mọi thao tác PowerShell, xác minh lại `git status`, `npm test`, `npm run build` và `npm run show:bookings` đều chạy đúng thư mục dự án.
