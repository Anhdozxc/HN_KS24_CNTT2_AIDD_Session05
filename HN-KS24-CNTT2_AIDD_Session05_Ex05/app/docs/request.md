# Lời giao công việc — Màn hình "Phòng họp" (AIDD Session 05 – Ex05)

> **Lớp:** `HN-KS24-CNTT2`

## Lời giao mới (chuẩn phạm vi, sẵn sàng giao cho agent mới)

```text
Hãy triển khai màn hình "Phòng họp" (src/Rooms.jsx) và kết nối sang biểu mẫu đặt phòng (src/BookingForm.jsx) trong ứng dụng đặt phòng họp hiện tại, giữ nguyên kiến trúc React + Vite và phong cách CSS sẵn có (src/styles.css).

1. Màn hình cần xây dựng và tài liệu tham khảo
- Màn hình chính: "Phòng họp" (src/Rooms.jsx), tích hợp điều hướng từ src/main.jsx sang biểu mẫu đặt phòng src/BookingForm.jsx.
- Tài liệu tham khảo giao diện: docs/design/phong-hop-v2.png và docs/design/phong-hop-v2.html CHỈ dùng để tham khảo bố cục lưới thẻ phòng, khoảng cách và phân cấp thị giác; giữ đồng bộ với hệ thống style hiện có trong src/styles.css.

2. Phạm vi tính năng
Được phép và bắt buộc xây dựng:
- Hiển thị danh sách phòng họp theo dạng lưới thẻ, mỗi thẻ chỉ hiển thị: tên phòng (name), sức chứa ("Sức chứa: {capacity} người") và nút "Đặt phòng này".
- Khi bấm "Đặt phòng này" tại phòng nào, truyền đúng ID của phòng đó (room.id) sang BookingForm và mở biểu mẫu với dropdown "Phòng" đã tự chọn sẵn đúng phòng vừa bấm.
- Xử lý đầy đủ 3 trạng thái dữ liệu cho cả Rooms và BookingForm theo phong cách sẵn có (status-text, error-text, empty-state): đang tải (loading), lỗi gọi API (HTTP lỗi hoặc mất kết nối) và danh sách rỗng ([]), không làm vỡ giao diện.
- Đảm bảo không xuất hiện lựa chọn phòng sai hoặc dữ liệu phòng không có trong API trên danh sách phòng lẫn dropdown BookingForm.

KHÔNG xây dựng (ngoài phạm vi — cấm đưa vào sản phẩm):
- KHÔNG dùng danh sách 6 phòng mẫu trong mockup (Phòng Họp Sao Mai, Phòng Hội Thảo Titan, Phòng Sáng Tạo, Phòng Điều Hành, Phòng Họp Nhanh, Phòng Tập Huấn).
- KHÔNG hiển thị ảnh minh họa phòng họp từ URL ngoài/mockup.
- KHÔNG hiển thị bộ đếm lịch trong ngày ("3 lịch hôm nay", "5 lịch hôm nay", "0 lịch hôm nay", ...).
- KHÔNG thêm khối thông tin người dùng hoặc ảnh đại diện trên header ("Nguyễn Minh Anh · Quản lý vận hành").
- KHÔNG đổi tiêu đề màn hình thành "Phòng họp v2", KHÔNG thêm mục điều hướng "Tổng quan" hay đổi tên các nút điều hướng sẵn có ("Phòng họp", "Đặt phòng", "Lịch của tôi").
- KHÔNG tự mở rộng API, schema cơ sở dữ liệu hay viết lại các màn hình ngoài phạm vi (như MyBookings).

3. Nguồn dữ liệu chính thức
- Nguồn dữ liệu duy nhất cho danh sách phòng là API thật: GET /api/rooms.
- Cấu trúc JSON trả về là mảng các đối tượng dạng: { "id": number, "name": string, "capacity": number }.
- Tuyệt đối không hardcode danh sách phòng trong mã nguồn frontend.

4. Thứ tự ưu tiên khi có mâu thuẫn
Khi phát sinh mâu thuẫn giữa các tài liệu, bắt buộc áp dụng thứ tự ưu tiên từ cao xuống thấp:
  (1) Quy tắc nghiệp vụ và giới hạn phạm vi trong lời giao này.
  (2) Hợp đồng và dữ liệu trả về từ API thật (GET /api/rooms, POST /api/bookings) và hệ thống sẵn có của dự án.
  (3) Mockup thiết kế trong docs/design/ — chỉ mang tính tham khảo bố cục và giao diện. Mọi tên phòng, con số, ảnh chụp, mục menu và tên người dùng xuất hiện trong mockup đều là dữ liệu minh họa (placeholder), KHÔNG phải yêu cầu tính năng hay dữ liệu sản phẩm.

Yêu cầu kiểm chứng trước khi báo hoàn thành:
- Viết test kiểm chứng việc gọi GET /api/rooms, khớp dữ liệu thật, truyền đúng room.id cho ít nhất 2 phòng khác nhau, xử lý loading/lỗi/rỗng và không chứa nội dung mockup.
- Chạy npm test và npm run build đều thành công. Không tự ý commit.
```

---

## Đối chiếu nhanh với lời giao ban đầu (nguyên nhân gây lỗi)

- **Lời giao cũ (thiếu phạm vi):** `"Dựng màn "Phòng họp" theo docs/design. Chạy build, không commit."`
- **Vấn đề xảy ra:** Do không nêu nguồn dữ liệu `GET /api/rooms`, không liệt kê rõ phần không xây dựng và không định nghĩa thứ tự ưu tiên, agent trước đã chép nguyên 6 phòng mẫu, URL ảnh mockup, nhãn `X lịch hôm nay` và hồ sơ giả `Nguyễn Minh Anh · Quản lý vận hành` từ `docs/design/phong-hop-v2.html` vào sản phẩm.
