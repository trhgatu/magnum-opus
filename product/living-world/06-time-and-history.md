# Một cây qua ba thời điểm

Tách ngày sự việc xảy ra, lúc hệ thống nhận dữ liệu và ngày người dùng đang xem. Một điểm trên dòng thời gian cần cho biết đang dùng múi giờ nào và dữ liệu được cập nhật đến đâu.

Ví dụ nghiệm thu với dữ liệu giả định theo Asia/Bangkok.

| Ngày xem | Sự việc                              | Kỳ vọng khi dựng lại                             |
| -------- | ------------------------------------ | ------------------------------------------------ |
| 01/01    | Chưa tạo thói quen                   | Không có cây                                     |
| 02/01    | Đặt tên “Đọc sách”, ghi nhận một lần | Một cây, đúng tên và một lần ghi nhận            |
| 03/01    | Đổi tên thành “Đọc buổi tối”         | Cùng cây, tên mới. Xem 02/01 vẫn thấy tên cũ     |
| 04/01    | Bắt đầu tạm nghỉ                     | Hiển thị trạng thái nghỉ và giữ lịch sử trước đó |

**Giới hạn cần chốt.** Nếu ngày 05/01 người dùng hoàn tác lần ghi ngày 02/01, có hai câu hỏi khác nhau. Bản lịch sử đã sửa cho thấy ngày đó còn bao nhiêu lần? Màn hình ngày ấy từng hiển thị gì? Cycle #6 ưu tiên lịch sử nghiệp vụ đã hiệu chỉnh. Phải kiểm tra khả năng tái dựng trước khi cung cấp chế độ xem nguyên trạng quá khứ.

V5.9.2 cần thử qua nửa đêm, đổi múi giờ, ngày nhuận, sự kiện lặp và thay phiên bản mô phỏng. So định danh, tên, kỳ và số lần. Độ giống từng điểm ảnh là vấn đề riêng. Luôn áp dụng quyền xem hiện tại, kể cả khi chọn ngày cũ.
