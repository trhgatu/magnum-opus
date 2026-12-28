# Nguyên tắc thiết kế

Áp dụng cùng [ngôn ngữ trải nghiệm](../design.md). Mỗi quyết định dưới đây có thể kiểm tra bằng một tình huống cụ thể.

| Tình huống                             | Hành vi mong đợi                                                          |
| -------------------------------------- | ------------------------------------------------------------------------- |
| Quay lại sau sáu tháng                 | Mở được việc hôm nay ngay. Không bắt bù ngày hay phạt bằng cảnh hoang tàn |
| Tạm nghỉ có chủ đích                   | Ghi đúng khoảng nghỉ. Không gộp với ngày chưa ghi nhận hoặc lần tái phạm  |
| Một tuần chỉ có một ghi chép           | Hiện đúng một nguồn. Cho phép bỏ qua nhận xét và sửa lại sau              |
| Hai người có số lần check-in khác nhau | Không xếp hạng, khóa địa điểm hay suy ra giá trị của họ                   |
| Người dùng giảm chuyển động            | Mở trực tiếp nội dung, tránh tự bay camera và luôn có lối về              |
| Đóng Garden giữa chừng                 | Không ghi thêm tiến độ, không mất bản nháp đang làm                       |
| Cảnh đẹp nhưng che mất cây cần tìm     | Ưu tiên đọc và chọn đúng cây, cho phép dùng danh sách                     |

Khi duyệt tính năng mới, mô tả một việc người dùng muốn làm ngoài đời, nguồn dữ liệu cần thiết và cách hoàn thành việc đó nếu bỏ toàn bộ hiệu ứng.
