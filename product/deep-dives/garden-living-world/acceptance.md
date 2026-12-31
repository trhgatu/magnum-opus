# 14 · Ca nghiệm thu đề xuất

[Phân tích](README.md) · [Bằng chứng](evidence.md) · [Ngân sách trải nghiệm](../../living-world/09-performance-strategy.md)

Dùng hai tài khoản dữ liệu giả. Các ca gồm hành vi hiện tại cần bảo toàn và thiết kế tương lai, chưa chạy trọn bộ.

| Ca  | Thao tác                                                 | Quan sát cần có                                                                                 |
| --- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 01  | Xem trước, đúng và sau ngày gieo                         | Không có cây trước ngày gieo. Định danh ổn định từ ngày gieo                                    |
| 02  | Hai cây cùng tên, đổi tên một cây                        | Mở đúng subjectId, tên theo ngày nếu có lịch sử, báo giới hạn khi thiếu                         |
| 03  | Đổi luống và xem ngày trước đó                           | Không trình bày luống hiện tại như dữ kiện lịch sử khi chưa đủ nguồn                            |
| 04  | Ghi dấu rồi hoàn tác trong ví dụ giao năm                | Cỏ 1 → 0 → 1, trạng thái tuần khớp sau đồng bộ                                                  |
| 05  | Tuần không có lịch và không chăm xen giữa hai đợt nghỉ   | SKIPPED ngắt chuỗi, không tăng cỏ                                                               |
| 06  | QUIT có nhiều lần tái phạm trong tuần còn hoạt động      | Cho thấy cả CARED và một cờ sẹo tuần, không suy ra số lần                                       |
| 07  | Memory chỉ nhớ năm, tháng hoặc chưa rõ                   | Nhãn đúng độ chính xác, không đọc vị trí đèn thành ngày thật                                    |
| 08  | Tạo đèn muộn, sửa ngày rồi xem vườn cũ                   | Phân biệt ngày sự việc, ngày lưu và ngày gặp lại. Chốt chính sách hiện đèn trước khi nghiệm thu |
| 09  | Ẩn đèn, mở lại, đưa nguồn vào thùng rác                  | Ẩn cảnh không xóa nguồn. Mất quyền thì không còn đường đọc qua cảnh cũ                          |
| 10  | F, Esc và trình duyệt từ chối toàn màn hình              | Giữ camera và lựa chọn, không tự bật đi bộ                                                      |
| 11  | Bắt đầu đi bộ khi tour đang chạy                         | Dừng tour, một bộ điều khiển, điểm xuất phát trên lối an toàn                                   |
| 12  | Giữ W rồi chuyển tab hoặc mất thu chuột                  | Trở lại đứng yên, không tự thu chuột                                                            |
| 13  | Từ chối thu chuột hoặc đang nhập liệu                    | Danh sách vẫn mở đúng cây, phím nhập không làm di chuyển                                        |
| 14  | Đến hai tán chồng nhau, chọn bằng E và nút               | Có thể phân biệt hai cây. Hai thao tác mở cùng lịch sử                                          |
| 15  | Mở bảng, đóng, tiếp tục và thoát                         | Khi đọc không di chuyển. Trả đúng vị trí, góc máy và tiêu điểm theo từng bước                   |
| 16  | Đổi ngày, xóa cây hoặc đổi tài khoản khi đang tải        | Dữ liệu đến muộn không mở lại cây cũ, không lộ nhãn hoặc lịch sử                                |
| 17  | WebGL không khởi tạo được hoặc mất ngữ cảnh              | Danh sách giữ ngày và đường mở lịch sử, không bắt tải lại toàn trang                            |
| 18  | Dùng bàn phím, giảm chuyển động và màn hình cảm ứng thật | Tìm được cùng cây mà không cần điều khiển camera hay hoạt ảnh dài                               |
| 19  | Lỗi mạng hoặc sự kiện đến chậm                           | Phân biệt chờ đồng bộ, lỗi và chưa có tuần. Có đường thử lại                                    |
| 20  | Vào và thoát mười lần rồi rời trang                      | Không còn phím kẹt, listener hoặc vòng vẽ dư. So bộ nhớ sau các lượt                            |
| 21  | Chạy vườn trống, 12 cây × 12 tuần và 12 cây × 261 tuần   | Ghi trung vị, p95, khựng, thời gian mở bảng và chất lượng gần xa trên cùng thiết bị             |
| 22  | Đi lại cùng đường qua tán, hồ và cỏ                      | Đo trên GPU thật, kiểm tra xuyên vật cản, che khuất, phản hồi khi dừng và chọn                  |
| 23  | Mở tuần giao năm rồi lưu Insight và tra ngược            | Tìm đúng Journal hoặc Memory bằng giao diện văn bản kể cả khi cảnh không hoạt động              |
