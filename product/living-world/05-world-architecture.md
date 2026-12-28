# Ranh giới của thế giới

[Kiến trúc hiện tại](../../docs/01-architecture.md) và [luồng Garden](../../docs/modules/garden.md) là điểm xuất phát. Với Habit, sự kiện nghiệp vụ được ghi vào lịch sử Garden, từ đó mô phỏng dựng trạng thái cây để giao diện hiển thị. Đèn ký ức có liên kết riêng với Memory.

## Quyết định cho Cycle #6

- Giữ nghiệp vụ ghi nhận ở module sở hữu. Di chuyển camera, mở lịch sử hay tải lại cảnh đều là thao tác đọc. Không tạo bản sao độc lập của Habit.
- Khi chọn cây, giao diện gửi định danh và ngày đang xem. Máy chủ xác nhận chủ sở hữu trước khi trả dữ liệu tối thiểu. Lịch sử phải dùng cùng kỳ với cảnh.
- Nếu sự kiện chưa đến, cho biết đang chờ cập nhật. Khi tải lỗi, giữ lối về và cho thử lại. Không thay dữ liệu lỗi bằng một tuần trống.
- Tách vị trí quan sát tạm thời khỏi lịch sử cá nhân. Chỉ lưu vị trí lâu dài khi có nhu cầu đã kiểm chứng.

## Câu hỏi cho V5.9.2

Lập sơ đồ một lần check-in và hoàn tác, chỉ rõ điểm lưu, xử lý lặp, thứ tự, cách khôi phục và nguồn xác nhận cuối cùng. Kiểm tra API hiện có trả đủ lịch sử theo ngày hay cần bổ sung. Chỉ chia sẻ phần mô phỏng giữa các vùng khi vùng thứ hai có nhu cầu cụ thể.
