# Quy ước dự án Đặt phòng họp

1. Màu chủ đạo là đỏ `#b3121b` (dùng cho tiêu đề `"Đặt phòng họp"`, gạch chân mục menu đang chọn và nút chính `"Đặt phòng này"`).
2. Thanh điều hướng trên cùng có tiêu đề `"Đặt phòng họp"` bên trái và các mục `"Đặt phòng"`, `"Phòng họp"`, `"Lịch của tôi"` (mục đang chọn có viền/gạch chân `#b3121b`).
3. Danh sách ở mọi màn hình trình bày bằng thẻ (card), tuyệt đối không dùng thẻ `<table>`.
4. Ngày hiển thị cho người dùng viết dạng `DD/MM/YYYY` (ví dụ `14/12/2026`), dữ liệu trong SQLite giữ nguyên dạng `YYYY-MM-DD` (`2026-12-14`).
5. Khoảng giờ hiển thị bằng dấu gạch ngang `–` không khoảng trắng, dạng `09:00–10:00`.
6. Màn `"Phòng họp"` cho chọn ngày xem (mặc định `2026-12-14`, hiển thị `14/12/2026`), mỗi thẻ phòng hiện tên phòng, sức chứa (`Sức chứa: X người`), các khung giờ đã đặt (`09:00–10:00 đã đặt`) hoặc `Còn trống cả ngày`, và nút `"Đặt phòng này"` chuyển sang màn `"Đặt phòng"` với phòng đó được chọn sẵn.
7. Màn `"Lịch của tôi"` chỉ hiển thị lịch của người dùng `"Nam"`, giữ lại cả lịch đã hủy để cuối tháng đếm được, kèm nhãn trạng thái `"Đã đặt"` hoặc `"Đã hủy"`.
8. Chỉ các lịch có trạng thái `"Đã đặt"` mới có nút `"Hủy lịch"` (nút phụ viền đỏ `#b3121b`).
9. Hủy lịch không được xóa dòng trong SQLite (`DELETE`) mà cập nhật trạng thái đã hủy (ví dụ cột `cancelled_at` hoặc `status`), và lịch đã hủy không còn chặn giờ đặt mới của phòng.
10. Trước khi hủy lịch phải hỏi xác nhận lại người dùng (bằng nút xác nhận trên thẻ hoặc hộp thoại xác nhận).
11. Mọi nhãn và thông báo lỗi dùng tiếng Việt; không thêm chức năng thêm, sửa, xóa phòng họp và không thêm màn đăng nhập.
12. Không đưa dữ liệu giả trong ảnh mẫu vào code; chỉ hiển thị dữ liệu thật từ API/SQLite.
