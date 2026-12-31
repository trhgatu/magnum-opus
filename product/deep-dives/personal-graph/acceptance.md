# 13 · Ca nghiệm thu đề xuất

[Phân tích](README.md) · [Bằng chứng](evidence.md)

Các ca gồm hành vi cần bảo toàn và thiết kế tương lai. Chưa chạy trọn bộ. Dùng ví dụ J, M, I1, I2 trong phân tích và hai tài khoản dữ liệu giả.

| Ca  | Thao tác                                                      | Kết quả mong đợi                                                     |
| --- | ------------------------------------------------------------- | -------------------------------------------------------------------- |
| 01  | Chọn J từ tìm kiếm và từ tuần                                 | Một liên kết và một mục khi tra ngược                                |
| 02  | J và M trùng tiêu đề                                          | Hai nguồn riêng, mở đúng loại và id                                  |
| 03  | Lưu I1 và I2 với quan điểm trái chiều                         | Từ J tìm thấy cả hai, từ M chỉ thấy I1 trực tiếp                     |
| 04  | Tìm I2 từ M qua J                                             | Chỉ rõ bước qua J, không tạo thêm liên kết trực tiếp                 |
| 05  | Tạo Insight mới không có nguồn                                | Có thể thoát. Khi muốn lưu cần chọn ít nhất một nguồn hợp lệ         |
| 06  | J thay đổi giữa lúc chọn và lưu I1                            | Giữ lời đang soạn, không tự lưu thiếu J                              |
| 07  | Revision tăng sau khi mở rồi niêm phong lại                   | Báo phiên bản mới, không khẳng định nội dung đã sửa                  |
| 08  | Hai tab gắn cùng nguồn đồng thời                              | Không trùng, không ghi đè nội dung mới                               |
| 09  | Gỡ J khỏi I1                                                  | I2 vẫn dựa trên J. I1 vẫn dựa trên M. J và M còn nguyên              |
| 10  | Xóa I1                                                        | M không còn dẫn đến I1, J vẫn dẫn tới I2                             |
| 11  | Đưa J vào thùng rác rồi khôi phục                             | Ẩn thông tin J lúc không được đọc. Kiểm tra lại quyền trước khi hiện |
| 12  | Xóa hẳn J trong ví dụ ban đầu                                 | M còn, I1 giữ M, I2 còn lời riêng. Không suy ra đường nối qua J      |
| 13  | Mất mạng lúc đọc một nguồn                                    | Thử lại được, không xóa liên kết                                     |
| 14  | Tra cứu từ tài khoản khác                                     | Không lộ tiêu đề, id, số đếm hay sự tồn tại qua phản hồi             |
| 15  | Đổi tài khoản trong lúc tải                                   | Hủy hoặc bỏ kết quả cũ, xóa nháp gắn phiên trước                     |
| 16  | Tìm ký ức thứ bảy từ J                                        | Xem được phần còn lại và quay lại đúng vị trí bằng bàn phím          |
| 17  | Nhiều mốc trùng giờ gắn, đi hết các trang khi dữ liệu ổn định | Không mất hoặc lặp mục. Kiểm tra truy vấn theo lô                    |
| 18  | Rút Habit khỏi Routine rồi xem ngày trước khi rút             | Đọc đúng quan hệ tại ngày được chọn                                  |
| 19  | Tải lại chỉ mục sau khi nguồn đã xóa                          | Sự kiện đến muộn không khôi phục liên kết hoặc bản xem trước         |
| 20  | Duyệt đường có vòng lặp khi tắt WebGL                         | Có điểm dừng và đường về nguồn bằng văn bản                          |
