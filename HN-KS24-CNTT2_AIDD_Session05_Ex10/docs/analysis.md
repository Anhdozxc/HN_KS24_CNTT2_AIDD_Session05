# Phân tích, Bóc tách Công việc & Lời giao — AIDD Session 05 – Ex10

- **Lớp:** `HN-KS24-CNTT2`
- **Bài tập:** S05 Bài 10 — Gỡ một hội thoại làm ba việc (`HN-KS24-CNTT2_AIDD_Session05_Ex10`)
- **Tài liệu nguồn:** `ex10/docs/chat-log.md` (bản sao nguyên văn lưu tại [`docs/chat-log.md`](chat-log.md)) và mã nguồn sạch `starter-booking-app`

---

## 1. Tóm tắt diễn biến hội thoại gốc (`ex10/docs/chat-log.md`)

Hội thoại gốc của Nam gồm 10 lượt, bị đan xen liên tục giữa ba công việc độc lập và vẫn đang dở dang, chưa commit:

| Lượt | Người nói | Nội dung trích dẫn | Thuộc công việc |
|---|---|---|---|
| 1 | Nam | `"Thêm ô tìm theo nội dung ở màn Lịch của tôi."` | **Việc 1** |
| 2 | Agent | `"Đã thêm ô tìm, lọc ngay khi gõ."` *(Nam chưa mở web xem)* | **Việc 1** |
| 3 | Nam | `"À, màn Phòng họp cần hiện số lịch của mỗi phòng trong một ngày chọn được."` | **Việc 2** |
| 4 | Chị Linh *(nhắn Nam)* | `"Lịch đã hủy không được đếm. Ngày mặc định là 14/12/2026."` | **Việc 2** *(còn hiệu lực)* |
| 5 | Agent | `"Đang sửa server/index.js để trả thêm số lịch."` | **Việc 2** |
| 6 | Nam | `"Đổi tiêu đề màn Đặt phòng thành 'Đặt phòng mới' luôn."` | **Việc 3** |
| 7 | Nam | `"Mà ô tìm không cần phân biệt chữ hoa chữ thường."` | **Việc 1** |
| 8 | Chị Linh | `"Tìm không ra lịch nào thì hiện 'Không tìm thấy lịch phù hợp'."` | **Việc 1** *(còn hiệu lực)* |
| 9 | Nam | `"Làm tiếp đi."` | Mơ hồ (không rõ việc nào) |
| 10 | Agent | `"Bạn muốn làm tiếp phần nào?"` | Bế tắc do lẫn 3 việc |

**Tổng hợp yêu cầu của chị Linh vẫn còn hiệu lực (không được bỏ sót):**
1. **Lượt 4 (thuộc Việc 2):** `"Lịch đã hủy không được đếm. Ngày mặc định là 14/12/2026."`
2. **Lượt 8 (thuộc Việc 1):** `"Tìm không ra lịch nào thì hiện 'Không tìm thấy lịch phù hợp'."`

---

## 2. Phân tích chi tiết ba công việc độc lập

### Việc 1: Thêm ô tìm kiếm theo nội dung ở màn "Lịch của tôi"

- **Tên công việc:** Thêm ô tìm kiếm theo nội dung ở màn "Lịch của tôi"
- **Mục tiêu:** Cho phép Nam tìm nhanh lịch đặt phòng của mình theo nội dung (`title`) ngay trên màn hình **Lịch của tôi** mà không phải cuộn tìm thủ công.
- **Yêu cầu chức năng:**
  - Hiển thị một ô nhập tìm kiếm theo nội dung trên màn hình **Lịch của tôi** (`src/MyBookings.jsx`).
  - Lọc danh sách lịch đặt phòng của Nam **ngay khi gõ** (real-time, không cần bấm nút tìm) dựa trên trường nội dung (`booking.title`).
  - Việc đối chiếu từ khóa **không phân biệt chữ hoa chữ thường**.
  - Khi gõ từ khóa mà không khớp lịch nào trong danh sách, hiển thị chính xác thông báo `'Không tìm thấy lịch phù hợp'`.
  - Khi xóa trống từ khóa tìm kiếm, hiển thị lại đầy đủ danh sách lịch của Nam.
- **Quy tắc nghiệp vụ:**
  - Chỉ lọc theo **nội dung** (`booking.title`), không tự thêm quy tắc lọc theo tên phòng hay giờ họp.
  - Chỉ lọc trên dữ liệu lịch hiện có của màn **Lịch của tôi** (`GET /api/bookings?owner=Nam`, vốn đã loại lịch đã hủy ở server).
  - Không phân biệt chữ hoa chữ thường (kể cả ký tự tiếng Việt có dấu như `Họp` / `họp`, `DEMO` / `demo`).
  - Nếu người dùng thực sự chưa có lịch nào (`bookings.length === 0`), vẫn giữ nguyên trạng thái rỗng ban đầu (`"Bạn chưa có lịch đặt phòng nào."` kèm nút `"Đặt phòng"`), không hiển thị nhầm thông báo tìm kiếm.
  - Các chức năng hiện có trên màn **Lịch của tôi** (`Đổi giờ`, `Hủy lịch`, `Chắc chắn hủy` / `Giữ lại`, trạng thái `loading` và `error`) phải tiếp tục hoạt động bình thường.
- **Những gì đã thống nhất:**
  - Thêm ô tìm theo nội dung ở màn **Lịch của tôi** (lượt 1).
  - Lọc ngay khi gõ (lượt 2 — Nam không phản đối, chỉ bổ sung chi tiết ở lượt 7).
  - Không phân biệt chữ hoa chữ thường (lượt 7).
  - Không tìm thấy lịch nào thì hiện `'Không tìm thấy lịch phù hợp'` (lượt 8).
- **Những yêu cầu của chị Linh vẫn còn hiệu lực:**
  - **Lượt 8:** `"Tìm không ra lịch nào thì hiện 'Không tìm thấy lịch phù hợp'."`
- **Trạng thái hiện tại:**
  - Trong hội thoại gốc: Agent báo đã thêm ô tìm ở lượt 2 nhưng Nam chưa mở web kiểm tra; sau đó phát sinh thêm hai yêu cầu ở lượt 7 và lượt 8 chưa được thực hiện; toàn bộ chưa commit.
  - Trên mã nguồn sạch `starter-booking-app`: `src/MyBookings.jsx` chưa có ô tìm kiếm hay logic lọc nào.
  - **Trong bài Ex10 này:** **Được chọn để triển khai** theo quy trình TDD (RED → GREEN).
- **Những file hoặc chức năng liên quan:**
  - `starter-booking-app/src/MyBookings.jsx` (màn hình **Lịch của tôi**, đang gọi `GET /api/bookings?owner=Nam`).
  - `starter-booking-app/src/styles.css` (style đồng bộ cho ô tìm kiếm dùng biến màu sẵn có).
  - Không cần thay đổi `server/index.js`, `server/db.js`, `src/Rooms.jsx`, `src/BookingForm.jsx`, `src/main.jsx`.
- **Điều kiện để nghiệm thu:**
  1. Màn **Lịch của tôi** có ô tìm kiếm theo nội dung hiển thị rõ ràng khi người dùng có lịch.
  2. Gõ một phần nội dung (ví dụ `"họp"`, `"HỌP"`, `"demo"`, `"KHÁCH"`) lọc danh sách ngay lập tức theo `booking.title`, không phân biệt hoa/thường.
  3. Gõ từ khóa không khớp lịch nào hiển thị đúng chuỗi `'Không tìm thấy lịch phù hợp'`.
  4. Xóa từ khóa tìm kiếm trả lại đầy đủ các lịch của Nam.
  5. Khi Nam chưa có lịch nào (`[]`), vẫn giữ nguyên `"Bạn chưa có lịch đặt phòng nào."` và nút `"Đặt phòng"`.
  6. Các thao tác `Đổi giờ`, `Hủy lịch` trên danh sách (kể cả khi đang lọc) vẫn chạy đúng; màn **Phòng họp** và **Đặt phòng** không bị thay đổi.

---

### Việc 2: Hiển thị số lịch của mỗi phòng theo ngày chọn được ở màn "Phòng họp"

- **Tên công việc:** Hiển thị số lịch của mỗi phòng theo ngày chọn được ở màn "Phòng họp"
- **Mục tiêu:** Giúp người dùng xem ngay mỗi phòng họp đang có bao nhiêu lịch đặt còn hiệu lực trong một ngày cụ thể do người dùng chọn trên màn hình **Phòng họp**.
- **Yêu cầu chức năng:**
  - Thêm bộ chọn ngày (`<input type="date">`) trên màn hình **Phòng họp** (`src/Rooms.jsx`), mặc định là ngày `14/12/2026` (`2026-12-14`).
  - Mở rộng backend `server/index.js` để trả thêm số lịch của từng phòng theo ngày được chọn (ví dụ `GET /api/rooms?date=YYYY-MM-DD`, đồng thời vẫn giữ tương thích ngược khi `BookingForm.jsx` gọi `GET /api/rooms` không có tham số `date`).
  - Hiển thị số lịch tương ứng trên mỗi thẻ phòng (`.room-card`) của màn **Phòng họp**, tự động cập nhật khi đổi ngày.
- **Quy tắc nghiệp vụ:**
  - **Lịch đã hủy không được đếm** (`cancelled_at IS NULL`).
  - **Ngày mặc định là `14/12/2026`** (`2026-12-14`).
  - Đếm toàn bộ lịch hợp lệ trong ngày của mỗi phòng (của mọi người đặt `owner`, không giới hạn riêng Nam). Ví dụ với dữ liệu khởi tạo (`server/db.js`) ngày `2026-12-14`: Phòng Sen có `1` lịch (Nam), Phòng Trúc có `1` lịch (Hà), Phòng Mai có `0` lịch.
  - Phòng không có lịch trong ngày được chọn vẫn phải hiển thị trong danh sách với số lịch là `0` (dùng `LEFT JOIN`, không làm mất phòng).
  - Không làm vỡ `BookingForm.jsx` (cũng đang gọi `GET /api/rooms`).
- **Những gì đã thống nhất:**
  - Màn **Phòng họp** hiển thị số lịch của mỗi phòng trong một ngày chọn được (lượt 3).
  - Lịch đã hủy không được đếm; ngày mặc định là `14/12/2026` (lượt 4).
  - Hướng sửa phía server đang nêu ở lượt 5: sửa `server/index.js` để trả thêm số lịch.
- **Những yêu cầu của chị Linh vẫn còn hiệu lực:**
  - **Lượt 4:** `"Lịch đã hủy không được đếm. Ngày mặc định là 14/12/2026."`
- **Trạng thái hiện tại:**
  - Trong hội thoại gốc: Agent mới đang dở ở lượt 5 (`"Đang sửa server/index.js để trả thêm số lịch."`), bị ngắt quãng bởi lượt 6–9, chưa hoàn thiện backend lẫn frontend, chưa kiểm tra, chưa commit.
  - Trên mã nguồn sạch `starter-booking-app`: `GET /api/rooms` chỉ chạy `SELECT * FROM rooms` và `src/Rooms.jsx` chưa có bộ chọn ngày hay số lịch.
  - **Trong bài Ex10 này:** **Chưa triển khai — bàn giao đầy đủ trong [`docs/handoff.md`](handoff.md).**
- **Những file hoặc chức năng liên quan:**
  - `starter-booking-app/server/index.js` (`GET /api/rooms`).
  - `starter-booking-app/server/db.js` (chỉ đọc schema bảng `rooms`, `bookings` và seed data — không cần đổi schema).
  - `starter-booking-app/src/Rooms.jsx` (bộ chọn ngày và hiển thị số lịch từng phòng).
  - `starter-booking-app/src/styles.css` (style tối giản cho bộ chọn ngày và nhãn số lịch).
  - `starter-booking-app/src/BookingForm.jsx` (chỉ đọc và kiểm tra hồi quy).
- **Điều kiện để nghiệm thu:**
  1. Mở màn **Phòng họp**, bộ chọn ngày có giá trị mặc định là `2026-12-14` (`14/12/2026`).
  2. Ngày `2026-12-14` (dữ liệu seed): Phòng Sen hiện `1`, Phòng Trúc hiện `1`, Phòng Mai hiện `0`.
  3. Đổi sang ngày `2026-12-15`: Phòng Sen hiện `0`, Phòng Trúc hiện `0`, Phòng Mai hiện `1`.
  4. Hủy một lịch trong ngày đang chọn → số lịch của phòng đó giảm đi 1 (lịch đã hủy không được đếm).
  5. Tạo lịch mới trong ngày đang chọn → số lịch của phòng đó tăng thêm 1.
  6. Nút `"Đặt phòng này"`, `BookingForm.jsx` và `MyBookings.jsx` vẫn hoạt động bình thường.

---

### Việc 3: Đổi tiêu đề màn "Đặt phòng" thành "Đặt phòng mới"

- **Tên công việc:** Đổi tiêu đề màn "Đặt phòng" thành "Đặt phòng mới"
- **Mục tiêu:** Cập nhật tiêu đề hiển thị (`<h1>`) khi người dùng đứng ở màn hình **Đặt phòng** từ `'Đặt phòng họp'` sang `'Đặt phòng mới'`.
- **Yêu cầu chức năng:**
  - Khi `screen === 'book'` trong `src/main.jsx`, tiêu đề `<h1>` hiển thị chính xác chuỗi `'Đặt phòng mới'`.
- **Quy tắc nghiệp vụ:**
  - Chỉ đổi tiêu đề màn **Đặt phòng** (`TITLES.book` trong `src/main.jsx`).
  - Giữ nguyên tiêu đề hai màn còn lại (`'Phòng họp'`, `'Lịch của tôi'`), giữ nguyên nhãn nút điều hướng (`"Đặt phòng"`) và nhãn nút gửi biểu mẫu (`"Đặt phòng"` trong `BookingForm.jsx`) vì hội thoại gốc không yêu cầu đổi các thành phần đó.
  - Không thay đổi hành vi gửi form đặt phòng hay API.
- **Những gì đã thống nhất:**
  - Đổi tiêu đề màn Đặt phòng thành `'Đặt phòng mới'` (lượt 6).
- **Những yêu cầu của chị Linh vẫn còn hiệu lực:**
  - Không có yêu cầu nào của chị Linh thuộc về công việc này *(hai yêu cầu của chị Linh ở lượt 4 và lượt 8 thuộc về Việc 2 và Việc 1)*.
- **Trạng thái hiện tại:**
  - Trong hội thoại gốc: Nam mới nêu ở lượt 6, ngay sau đó chuyển về Việc 1 ở lượt 7–8; Agent chưa thực hiện và chưa phản hồi.
  - Trên mã nguồn sạch `starter-booking-app`: `src/main.jsx` dòng 10 đang là `book: 'Đặt phòng họp'`.
  - **Trong bài Ex10 này:** **Chưa triển khai — bàn giao đầy đủ trong [`docs/handoff.md`](handoff.md).**
- **Những file hoặc chức năng liên quan:**
  - `starter-booking-app/src/main.jsx` (`const TITLES = { rooms: 'Phòng họp', book: 'Đặt phòng họp', my: 'Lịch của tôi' };`).
  - `starter-booking-app/src/BookingForm.jsx` (chỉ đọc để kiểm tra hồi quy).
- **Điều kiện để nghiệm thu:**
  1. Bấm tab `"Đặt phòng"` hoặc bấm `"Đặt phòng này"` từ màn Phòng họp → tiêu đề `<h1>` hiển thị chính xác `'Đặt phòng mới'`.
  2. Màn **Phòng họp** vẫn giữ tiêu đề `'Phòng họp'`, màn **Lịch của tôi** vẫn giữ tiêu đề `'Lịch của tôi'`.
  3. Luồng chọn sẵn phòng và gửi đặt phòng ở `BookingForm.jsx` không bị ảnh hưởng.

---

## 3. So sánh hai cách tổ chức hội thoại

Để tránh lặp lại tình trạng bế tắc ở lượt 9–10 trong `ex10/docs/chat-log.md`, dưới đây là so sánh hai phương án tổ chức hội thoại thực tế:

- **Phương án 1:** **Một hội thoại dài**, quản lý bằng checkpoint và phân chia từng công việc rõ ràng (chốt xong từng việc, kiểm tra, ghi checkpoint rồi mới sang việc kế tiếp trong cùng một phiên chat).
- **Phương án 2:** **Mỗi công việc một hội thoại độc lập**, ngữ cảnh và phạm vi riêng, có lời giao gọn và tài liệu handoff giữa các việc.

### Bảng so sánh theo 4 tiêu chí bắt buộc

| Tiêu chí | Phương án 1 (Một hội thoại dài có checkpoint) | Phương án 2 (Mỗi công việc một hội thoại độc lập + handoff) |
|---|---|---|
| **Dễ kiểm tra** | **Trung bình – Khó.** Lịch sử chat chứa nhiều checkpoint đan xen; nếu phải quay lại sửa Việc 1 (như lượt 7–8 của Nam & chị Linh) sau khi đã sang Việc 2, diff và lịch sử thay đổi dễ chồng lên nhau, khó đối chiếu từng phần khi kiểm web. | **Rất dễ.** Mỗi hội thoại ứng với đúng 1 công việc, 1 tập file hẹp và 1 bộ tiêu chí nghiệm thu; mở web kiểm tra và commit xong từng việc rồi mới sang hội thoại mới, tránh hẳn lỗi "chưa mở web xem" như lượt 2. |
| **Dễ bỏ một việc** | **Khó.** Khi muốn tạm dừng hoặc hủy một việc giữa chừng (ví dụ dừng Việc 2 đang sửa dở `server/index.js` ở lượt 5), các trao đổi và thay đổi dở của việc đó vẫn nằm trong ngữ cảnh hội thoại và working tree, dễ làm nhiễu những việc còn lại. | **Rất dễ.** Chỉ cần đóng/tạm dừng hội thoại của việc bị hoãn (hoặc giữ nguyên mô tả trong `handoff.md`) mà không ảnh hưởng gì tới code, test hay ngữ cảnh của hai việc kia. |
| **Số lần phải giải thích lại** | **Ít ở lúc mở đầu (1 lần giải thích dự án), nhưng dễ tăng về sau.** Khi bị nhảy việc như lượt 3 → 6 → 7 → 9, Nam lại phải giải thích lại xem câu `"Làm tiếp đi"` đang ám chỉ phần nào và nhắc lại yêu cầu cũ của chị Linh ở lượt 4 để agent không quên. | **Nhiều hơn ở bước khởi tạo (3 lần nạp bối cảnh gọn — mỗi hội thoại 1 lần qua lời giao/handoff).** Tuy nhiên trong suốt từng hội thoại, hầu như **0 lần** phải đính chính xem đang nói tới việc nào. |
| **Nguy cơ lẫn việc** | **Cao đến trung bình.** Dù đặt checkpoint, chỉ cần một tin nhắn đột xuất từ chị Linh (lượt 4, lượt 8) hoặc câu ngắn kiểu `"Làm tiếp đi"` (lượt 9) là agent dễ chạm nhầm file của việc khác hoặc bỏ sót ràng buộc nằm ở đoạn chat xa phía trên. | **Rất thấp.** Ranh giới hội thoại kết hợp mục "Những gì không được phép thay đổi" trong từng lời giao khóa cứng phạm vi; tin nhắn bổ sung của chị Linh cho Việc 1 được đưa thẳng vào hội thoại Việc 1, không chạm tới `server/index.js` của Việc 2. |

### Phân tích ưu điểm và nhược điểm dựa trên `chat-log.md`

**Phương án 1 — Một hội thoại dài có checkpoint:**
- *Ưu điểm:* Không mất công mở nhiều phiên chat và lặp lại bối cảnh nền của `starter-booking-app` (stack React/Vite/SQLite, 3 màn hình). Phù hợp nếu chỉ có một người làm tuần tự từng bước, không bị chen ngang và các thay đổi bám chặt chung một luồng dữ liệu.
- *Nhược điểm (thấy rõ từ `chat-log.md`):*
  - Phụ thuộc nặng vào kỷ luật cá nhân của Nam — trong khi thực tế Nam có thói quen chưa kiểm web ở lượt 2 đã nhảy sang Việc 2 (lượt 3), rồi chen Việc 3 (lượt 6), rồi mới nhớ bổ sung Việc 1 (lượt 7).
  - Yêu cầu của chị Linh đến rải rác theo từng tin nhắn (lượt 4 cho Việc 2, lượt 8 cho Việc 1). Trong một hội thoại dài, quy tắc của chị Linh ở lượt 4 rất dễ bị trôi khỏi sự chú ý khi hội thoại kéo dài tới lượt 8–10.
  - Câu lệnh ngắn kiểu `"Làm tiếp đi."` (lượt 9) ngay lập tức gây mơ hồ vì có tận 3 nhánh dở dang trong cùng bộ nhớ hội thoại.

**Phương án 2 — Mỗi công việc một hội thoại độc lập + handoff:**
- *Ưu điểm (giải quyết đúng điểm nghẽn trong `chat-log.md`):*
  - Ba công việc trong `chat-log.md` tách bạch hoàn toàn về màn hình và tệp nguồn (`MyBookings.jsx` cho Việc 1; `server/index.js + Rooms.jsx` cho Việc 2; `main.jsx` cho Việc 3). Tách thành 3 hội thoại giúp cô lập hoàn toàn phạm vi sửa đổi.
  - Khi chị Linh nhắn bổ sung quy tắc `'Không tìm thấy lịch phù hợp'` ở lượt 8, Nam chỉ cần quay đúng hội thoại Việc 1 để bổ sung mà không cắt ngang việc sửa `server/index.js` của Việc 2 (lượt 5).
  - Ranh giới mỗi hội thoại tạo nhịp nghiệm thu tự nhiên: test → mở web xem → commit Việc 1 rồi mới chuyển sang Việc 2 hoặc bàn giao qua `handoff.md`.
- *Nhược điểm thực tế:*
  - Phải tốn thêm chút thời gian viết 3 lời giao ngắn (hoặc đọc file handoff) và nhắc lại bối cảnh dự án 3 lần. Với một việc rất nhỏ như Việc 3 (đổi 1 chuỗi trong `main.jsx`), cảm giác khởi tạo hội thoại mới hơi mất thêm một bước thủ tục.

### Phương án được chọn cho tình huống của Nam

**Chọn: Phương án 2 — Mỗi công việc một hội thoại độc lập, có lời giao riêng và handoff giữa các việc.**

**Lý do chọn (dựa trên hoàn cảnh thực tế của Nam, không chọn theo cảm tính):**
1. **Nguồn yêu cầu bị phân mảnh theo thời gian:** Chị Linh nhắn bổ sung quy tắc bất chợt cho các màn khác nhau (lượt 4 cho Việc 2, lượt 8 quay lại Việc 1). Tách hội thoại theo việc là cách thực tế nhất để cập nhật đúng chỗ mà không làm trôi yêu cầu trước đó.
2. **Thói quen giao việc của Nam cần hàng rào chống lẫn việc:** Nam vừa chưa kịp kiểm web ở lượt 2 đã chuyển sang Việc 2 và Việc 3, lại dùng câu ngắn `"Làm tiếp đi."` ở lượt 9. Phương án 1 đòi hỏi Nam tự giữ kỷ luật checkpoint trong cùng một luồng chat — điều mà chính `chat-log.md` cho thấy Nam rất dễ phá vỡ. Phương án 2 dùng chính cấu trúc hội thoại tách biệt để chặn nguy cơ lẫn việc ngay từ đầu.
3. **Ba việc độc lập về mã nguồn:** Việc 1 chỉ ở `MyBookings.jsx`, Việc 2 ở `server/index.js` + `Rooms.jsx`, Việc 3 chỉ ở `main.jsx`. Chi phí "giải thích lại bối cảnh" của Phương án 2 rất nhỏ (chỉ cần vài dòng trong lời giao/handoff), hoàn toàn xứng đáng đổi lấy khả năng kiểm tra gọn, bỏ/hoãn việc an toàn và không làm mất yêu cầu nào của chị Linh.

---

## 4. Ba lời giao độc lập (sẵn sàng giao thẳng cho từng agent)

### Lời giao cho Việc 1: Thêm ô tìm kiếm theo nội dung ở màn "Lịch của tôi"

> **Mục tiêu:** Thêm chức năng tìm kiếm lịch đặt phòng theo nội dung (`title`) ngay trên màn hình **Lịch của tôi** để người dùng lọc nhanh lịch của mình khi gõ.
>
> **Phạm vi:** Chỉ sửa giao diện màn **Lịch của tôi** (`starter-booking-app/src/MyBookings.jsx`), bổ sung style tối giản nếu cần trong `starter-booking-app/src/styles.css`, và viết bộ test tự động tương ứng.
>
> **Tài liệu và code nguồn cần đọc:**
> - `starter-booking-app/src/MyBookings.jsx`
> - `starter-booking-app/src/styles.css`
> - `starter-booking-app/server/index.js` (chỉ đọc endpoint `GET /api/bookings?owner=Nam` để nắm định dạng trường `title`)
>
> **Quy tắc nghiệp vụ:**
> - Lọc trên danh sách lịch của Nam hiện có theo trường nội dung (`booking.title`), không lọc theo trường khác.
> - Lọc **ngay khi gõ** (không cần nút bấm tìm).
> - Tìm kiếm **không phân biệt chữ hoa chữ thường** (hỗ trợ cả tiếng Việt có dấu).
> - Khi danh sách gốc có lịch nhưng không có lịch nào khớp từ khóa tìm kiếm, hiển thị đúng thông báo `'Không tìm thấy lịch phù hợp'`.
> - Khi danh sách gốc của Nam rỗng (`bookings.length === 0`), vẫn hiển thị trạng thái rỗng cũ (`"Bạn chưa có lịch đặt phòng nào."` + nút `"Đặt phòng"`).
> - Khi xóa trống ô tìm kiếm, hiển thị lại toàn bộ danh sách lịch của Nam.
>
> **Các quyết định đã chốt:**
> - Ô tìm đặt tại màn **Lịch của tôi**, lọc ngay khi gõ theo nội dung (`title`), không phân biệt chữ hoa chữ thường.
>
> **Các yêu cầu của chị Linh:**
> - Tìm không ra lịch nào thì phải hiển thị chính xác chuỗi `'Không tìm thấy lịch phù hợp'`.
>
> **Tiêu chí nghiệm thu:**
> 1. Có ô tìm kiếm theo nội dung rõ ràng trên màn **Lịch của tôi**.
> 2. Gõ một phần nội dung (chữ hoa/thường bất kỳ) lọc danh sách tức thì theo `title`.
> 3. Không có lịch khớp → hiển thị chính xác `'Không tìm thấy lịch phù hợp'`.
> 4. Xóa từ khóa → khôi phục toàn bộ lịch của Nam.
> 5. Trạng thái rỗng ban đầu (`bookings.length === 0`), thao tác `Đổi giờ`, `Hủy lịch`, trạng thái `loading`/`error` vẫn hoạt động bình thường.
> 6. Viết test trước khi sửa code (RED → GREEN), `npm test` và `npm run build` đều đạt.
>
> **Những gì không được phép thay đổi:**
> - Không sửa `server/index.js`, `server/db.js`.
> - Không sửa `src/Rooms.jsx` (không thêm chọn ngày hay số lịch mỗi phòng).
> - Không sửa `src/main.jsx` (không đổi tiêu đề màn Đặt phòng) và không sửa `src/BookingForm.jsx`.
> - Không thêm tính năng ngoài yêu cầu (lọc theo ngày, lọc theo phòng, sắp xếp lại, nút xuất file...).

---

### Lời giao cho Việc 2: Hiển thị số lịch của mỗi phòng theo ngày chọn được ở màn "Phòng họp"

> **Mục tiêu:** Cho phép người dùng chọn một ngày trên màn hình **Phòng họp** và xem số lượng lịch đặt còn hiệu lực của từng phòng trong ngày đó.
>
> **Phạm vi:** Mở rộng `GET /api/rooms` trong `starter-booking-app/server/index.js` để trả thêm số lịch theo ngày, cập nhật `starter-booking-app/src/Rooms.jsx` (và style tối giản trong `starter-booking-app/src/styles.css`) để thêm bộ chọn ngày và hiển thị số lịch trên từng thẻ phòng, kèm test tự động cho cả API và UI.
>
> **Tài liệu và code nguồn cần đọc:**
> - `starter-booking-app/server/db.js` (xem schema `rooms`, `bookings` và seed data)
> - `starter-booking-app/server/index.js` (xem endpoint `GET /api/rooms` và cách lọc `cancelled_at IS NULL`)
> - `starter-booking-app/src/Rooms.jsx`
> - `starter-booking-app/src/BookingForm.jsx` (đọc để bảo đảm gọi `GET /api/rooms` không bị vỡ)
> - `starter-booking-app/src/styles.css`
>
> **Quy tắc nghiệp vụ:**
> - **Lịch đã hủy không được đếm** (`cancelled_at IS NULL`).
> - **Ngày mặc định là `14/12/2026`** (`2026-12-14`).
> - Đếm số lịch của mỗi phòng trong đúng ngày được chọn, tính mọi người đặt (`owner`).
> - Phòng có `0` lịch trong ngày đó vẫn phải xuất hiện trong danh sách với số lịch bằng `0`.
> - `GET /api/rooms` phải giữ tương thích ngược (trả mảng đối tượng có `id`, `name`, `capacity` và số lịch) để `BookingForm.jsx` không bị lỗi.
>
> **Các quyết định đã chốt:**
> - Bổ sung số lịch theo ngày chọn được từ phía `server/index.js` và hiển thị tại màn **Phòng họp** (`src/Rooms.jsx`).
> - Ngày mặc định là `2026-12-14` (`14/12/2026`); không đếm lịch đã hủy.
>
> **Các yêu cầu của chị Linh:**
> - `"Lịch đã hủy không được đếm. Ngày mặc định là 14/12/2026."`
>
> **Tiêu chí nghiệm thu:**
> 1. Mở màn **Phòng họp**, ô chọn ngày mặc định là `2026-12-14`.
> 2. Với dữ liệu khởi tạo ngày `2026-12-14`: Phòng Sen hiện `1` lịch, Phòng Trúc hiện `1` lịch, Phòng Mai hiện `0` lịch.
> 3. Đổi ngày sang `2026-12-15`: Phòng Sen `0`, Phòng Trúc `0`, Phòng Mai `1`.
> 4. Sau khi hủy một lịch trong ngày đang chọn, số lịch của phòng đó giảm đi 1 (không đếm lịch đã hủy).
> 5. Sau khi đặt thêm lịch trong ngày đang chọn, số lịch tăng thêm 1.
> 6. Nút `"Đặt phòng này"`, màn `BookingForm.jsx` và màn `MyBookings.jsx` không bị ảnh hưởng.
> 7. Viết test trước khi sửa code (RED → GREEN), `npm test` và `npm run build` đều đạt.
>
> **Những gì không được phép thay đổi:**
> - Không sửa `src/MyBookings.jsx` (không làm/đụng vào ô tìm kiếm của Việc 1).
> - Không sửa `src/main.jsx` (không đổi tiêu đề màn Đặt phòng của Việc 3).
> - Không sửa `src/BookingForm.jsx` và không đổi schema bảng trong `server/db.js`.
> - Không thêm chức năng ngoài yêu cầu (như danh sách chi tiết lịch trong phòng, bộ lọc sức chứa, nút hủy lịch ở màn Phòng họp).

---

### Lời giao cho Việc 3: Đổi tiêu đề màn "Đặt phòng" thành "Đặt phòng mới"

> **Mục tiêu:** Đổi tiêu đề hiển thị (`<h1>`) của màn hình **Đặt phòng** từ `'Đặt phòng họp'` thành `'Đặt phòng mới'`.
>
> **Phạm vi:** Chỉ chỉnh sửa tiêu đề màn Đặt phòng trong `starter-booking-app/src/main.jsx` và bổ sung test tự động kiểm tra tiêu đề điều hướng.
>
> **Tài liệu và code nguồn cần đọc:**
> - `starter-booking-app/src/main.jsx`
> - `starter-booking-app/src/BookingForm.jsx` (chỉ đọc để nắm luồng hiển thị khi chuyển sang màn Đặt phòng)
>
> **Quy tắc nghiệp vụ:**
> - Khi đang ở màn **Đặt phòng** (`screen === 'book'`), thẻ `<h1>` trong `.app-header` hiển thị chính xác `'Đặt phòng mới'`.
> - Tiêu đề màn **Phòng họp** (`'Phòng họp'`) và màn **Lịch của tôi** (`'Lịch của tôi'`) giữ nguyên.
> - Giữ nguyên nhãn nút điều hướng và nút gửi biểu mẫu (`"Đặt phòng"`).
>
> **Các quyết định đã chốt:**
> - Đổi tiêu đề màn Đặt phòng thành `'Đặt phòng mới'`.
>
> **Các yêu cầu của chị Linh:**
> - Không có yêu cầu riêng của chị Linh áp dụng cho công việc này.
>
> **Tiêu chí nghiệm thu:**
> 1. Bấm tab `"Đặt phòng"` trên thanh điều hướng → `<h1>` hiển thị đúng `'Đặt phòng mới'`.
> 2. Bấm `"Đặt phòng này"` từ một phòng ở màn **Phòng họp** → chuyển sang màn Đặt phòng với `<h1>` là `'Đặt phòng mới'` và chọn sẵn đúng phòng đó.
> 3. Chuyển qua lại các màn **Phòng họp** và **Lịch của tôi** → tiêu đề lần lượt vẫn là `'Phòng họp'` và `'Lịch của tôi'`.
> 4. Viết test trước khi sửa code (RED → GREEN), `npm test` và `npm run build` đều đạt.
>
> **Những gì không được phép thay đổi:**
> - Không sửa `server/index.js`, `server/db.js`.
> - Không sửa `src/Rooms.jsx`, `src/BookingForm.jsx`, `src/MyBookings.jsx`, `src/styles.css`, `index.html`.
> - Không đổi tiêu đề hai màn còn lại và không làm các công việc khác.

---

## 5. Lựa chọn CHỈ MỘT công việc để triển khai trong Ex10

**Công việc được chọn triển khai:** **Việc 1 — Thêm ô tìm kiếm theo nội dung ở màn "Lịch của tôi".**

**Hai công việc KHÔNG triển khai (chuyển giao qua [`docs/handoff.md`](handoff.md)):**
- **Việc 2:** Hiển thị số lịch của mỗi phòng theo ngày chọn được ở màn "Phòng họp".
- **Việc 3:** Đổi tiêu đề màn "Đặt phòng" thành "Đặt phòng mới".

**Lý do lựa chọn Việc 1:**
1. **Phạm vi rõ ràng và gọn gàng:** Toàn bộ thay đổi chỉ gói gọn ở frontend trong `src/MyBookings.jsx` (kèm vài dòng CSS trong `src/styles.css`), không cần động chạm backend (`server/index.js`), cơ sở dữ liệu hay bất kỳ màn hình nào khác.
2. **Ít phụ thuộc nhất so với Việc 2:** Khác với Việc 2 phải sửa cả API `GET /api/rooms` ở `server/index.js`, đảm bảo tương thích ngược với `BookingForm.jsx` và đồng bộ UI `Rooms.jsx`, Việc 1 dùng nguyên API hiện có `GET /api/bookings?owner=Nam` nên hoàn toàn độc lập.
3. **Kiểm thử độc lập tốt và giàu giá trị nghiệp vụ hơn Việc 3:** Việc 3 chỉ sửa 1 chuỗi chữ tĩnh nên chưa thể hiện rõ quy trình TDD hành vi và bảo toàn yêu cầu chị Linh. Ngược lại, Việc 1 có đủ 4 quy tắc hành vi rõ ràng (lọc theo `title`, lọc ngay khi gõ, không phân biệt hoa/thường, và **yêu cầu còn hiệu lực của chị Linh**: `'Không tìm thấy lịch phù hợp'`), đồng thời xử lý đúng công việc đầu tiên mà Nam tưởng đã xong ở lượt 2 nhưng thực tế còn thiếu 2 yêu cầu ở lượt 7–8.
