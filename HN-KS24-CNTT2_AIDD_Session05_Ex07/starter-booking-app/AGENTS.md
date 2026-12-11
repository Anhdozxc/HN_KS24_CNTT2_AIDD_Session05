# AGENTS.md — Quy ước dự án đặt phòng họp (Ex07)
1. Nguồn dữ liệu: mọi danh sách phòng và lịch phải lấy từ GET /api/rooms và GET /api/bookings; cấm hardcode hoặc dùng dữ liệu mẫu.
2. Hợp đồng API: GET /api/bookings chỉ hỗ trợ lọc ?owner= ở server (chưa có ?roomId=); màn Lịch theo phòng lọc client theo trường roomId.
3. Trạng thái lịch: chỉ hiển thị lịch chưa bị hủy (SQLite cancelled_at IS NULL và client loại bỏ mọi bản ghi có cancelledAt/cancelled_at).
4. Thứ tự hiển thị: lịch trong từng phòng luôn sắp xếp tăng dần theo date (YYYY-MM-DD), sau đó tăng dần theo startTime (HH:MM).
5. Chọn phòng: khi đổi phòng trong bộ chọn, danh sách lịch phải cập nhật đúng các lịch thuộc phòng đang chọn, không lẫn phòng khác.
6. Phòng chưa có lịch: khi phòng đã chọn không có lịch chưa hủy nào, hiển thị khối .empty-state thông báo rõ ràng và không kèm nút thao tác.
7. Định dạng ngày giờ: hiển thị đúng mẫu "<Thứ tiếng Việt>, DD/MM · HH:MM–HH:MM" (dấu · U+00B7, dấu – U+2013, 24h) khớp MyBookings.jsx.
8. Chế độ chỉ đọc: màn Lịch theo phòng không chứa nút/form/request ghi (POST, PATCH, DELETE) để sửa, đổi giờ, tạo hoặc hủy đặt phòng.
9. Giao diện thống nhất: dùng lại biến màu và class có sẵn trong src/styles.css (.booking-list, .booking-card, .booking-time, .empty-state, .status-text, .error-text).
10. Trạng thái tải và lỗi: khi gọi API phải hiển thị .status-text lúc đang tải, .error-text khi lỗi và chặn cập nhật state sau khi unmount/đổi phòng.
11. Phạm vi chức năng: màn Lịch theo phòng chỉ chọn phòng và xem lịch; không thêm lọc ngày, tìm kiếm, xuất file hay hồ sơ người dùng ngoài yêu cầu.
12. Bảo toàn màn cũ: không sửa Rooms.jsx, BookingForm.jsx, MyBookings.jsx và server/ khi không có lỗi thực tế; điều hướng giữ state screen trong src/main.jsx.
13. Quy trình kiểm chứng: viết test trước khi code (RED -> GREEN); trước khi bàn giao phải chạy npm test, npm run build và mở kiểm trực tiếp cả 4 màn trên cổng 5190/5191.
