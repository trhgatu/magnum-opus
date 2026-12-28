# Memory · Kịch bản cần nghiệm thu

[Quy tắc đề xuất](README.md) · [Đối chiếu mã nguồn](evidence.md)

Dùng tài khoản thử A và B, hai tab của A, múi giờ tài khoản Asia/Bangkok. Ghi lại phiên bản, ngày hiển thị, ID thử, độ chính xác, thời điểm xử lý và sai khác. Kiểm tra cả trước và sau khi sự kiện đã được xử lý. Không lấy nội dung cá nhân từ production. Các ca dưới đây chưa chạy xuyên hệ thống trong đợt phân tích.

## V5.9.2–4 · Đối chiếu hành vi

| Ca  | Thao tác                                                                                             | Điều cần chứng minh                                                                                                                                                                                                                             |
| --- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M01 | Tạo bốn bản DAY 01/01/2018, MONTH 01/2018, YEAR 2018 và UNKNOWN                                      | Ba bản đầu có cùng ngày chuẩn hóa nhưng ba nhãn khác nhau. Đèn lần lượt xếp 01/01, 15/01, 01/07 và không ngày. Chỉ DAY đủ điều kiện về độ chính xác cho On This Day                                                                             |
| M02 | Đổi YEAR thành DAY 01/01 cùng năm rồi 17/08                                                          | Đổi precision dù mốc lưu ban đầu trùng nhau vẫn phải đổi vị trí đèn. Không nhân đôi đèn hoặc ký ức. Đối chiếu ngày cũ trên Timeline                                                                                                             |
| M03 | Đổi múi giờ thiết bị từ Bangkok sang Los Angeles khi xem M01                                         | Ngày lịch thực không được lùi sang năm trước. Ghi riêng nơi nào hiển thị giờ giả hoặc tự suy ra ngày                                                                                                                                            |
| M04 | Lưu UNKNOWN ngay trước giao thừa, trì hoãn xử lý sự kiện đến sau giao thừa trong môi trường kiểm thử | Đối chiếu tháng tạo, mốc Timeline và cụm đèn chưa rõ ngày. Thời điểm xử lý không được gọi là ngày xảy ra                                                                                                                                        |
| M05 | Tạo hai ký ức từ một bài. Đưa bài vào thùng rác, khôi phục, rồi xóa hẳn                              | Kiểm tra khả năng mở bài ở mỗi bước. Sau xóa, giữ hai ký ức độc lập, không còn liên kết mở bài                                                                                                                                                  |
| M06 | A sửa ngày, tab khác sửa nội dung bằng revision cũ                                                   | Hiện xung đột và giữ phần đang gõ. Không âm thầm ghi đè ngày mới                                                                                                                                                                                |
| M07 | Đưa Memory vào thùng rác, khôi phục, sau đó xóa vĩnh viễn                                            | Kiểm tra danh sách thường, Search, Timeline, kỷ niệm, đèn và liên kết trực tiếp. Không lộ tiêu đề qua đường đọc thông thường khi đã ẩn trong thùng rác. Sau khôi phục chỉ một đèn. Sau xóa, xử lý lại sự kiện trễ không được phục sinh nội dung |
| M08 | Chuyển từ A sang B lúc đang tải chi tiết hoặc mở đèn                                                 | B không thấy tiêu đề, ngày hay nội dung của A qua cache, kết quả trễ hoặc URL trực tiếp                                                                                                                                                         |
| M09 | Xem Garden trước ngày lưu, sau ngày lưu và trước lần mở kỷ niệm                                      | Ghi riêng danh sách đèn, vị trí và lần sáng theo ngày xem. Chốt ý nghĩa lịch sử trước khi coi khác biệt là lỗi                                                                                                                                  |

## V6.0.0–1 · Luồng mới dự kiến

| Ca  | Thao tác                                                                            | Kỳ vọng                                                                                                    |
| --- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| M10 | Xem tuần 28/12/2026–03/01/2027, lưu ký ức năm 2018 và một việc đúng ngày 28/12/2026 | Hai ký ức đã lưu, một việc xảy ra trong tuần, hai ID khi gộp. Bản tạo đúng 00:00 ngày 04/01 thuộc tuần sau |
| M11 | Chọn bài gốc và ký ức có cùng tiêu đề cho một nhận xét                              | Mở đúng nguồn theo loại và ID. Không suy ra hai sự kiện. Xóa bài vẫn giữ lời tự viết và nguồn Memory       |
| M12 | Sửa ngày hoặc đưa ký ức vào thùng rác giữa lúc chọn nguồn và lưu                    | Kiểm tra lại quyền và phiên bản. Giữ phần tự viết, cho chọn lại. Không giữ bản xem trước đã mất quyền      |

Ưu tiên xử lý lộ dữ liệu hoặc mất nội dung trước khi mở rộng luồng. Với ngày không xác định, ưu tiên nhãn trung thực hơn việc buộc mọi ký ức phải có vị trí chính xác trên lịch.
