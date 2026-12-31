# 11 · Ca nghiệm thu đề xuất

[Phân tích](README.md) · [Bằng chứng](evidence.md)

Bao gồm hành vi cần bảo toàn và khả năng tương lai. Chưa chạy trọn bộ.

| Ca  | Thao tác                                    | Kết quả mong đợi                                                        |
| --- | ------------------------------------------- | ----------------------------------------------------------------------- |
| 01  | Mở tháng hiện tại rồi thêm dữ liệu hợp lệ   | Lần đọc mới phản ánh thay đổi, chưa tạo snapshot                        |
| 02  | Hai tab cùng mở tháng cũ lần đầu            | Chỉ một snapshot cho cùng chủ sở hữu và kỳ                              |
| 03  | Đổi múi giờ sau khi lưu tháng               | Phần bổ sung vẫn dùng ranh giới của bản đã lưu                          |
| 04  | Mở tuần 28/12–03/01 vào ngày 01/01          | Bảy ngày duy nhất, hai ngày tương lai chưa tính                         |
| 05  | Đặt mốc đúng lúc đầu và cuối tuần           | Nhận mốc đầu, mốc cuối thuộc tuần kế tiếp                               |
| 06  | Mở tuần khi chưa từng xem tháng 12          | Không tạo hay sửa snapshot tháng 12                                     |
| 07  | Niêm phong muộn sau lần xem tháng cũ        | Bản cũ giữ 0, đối chiếu hiện tại theo ngày tạo trả 1, có nhãn phân biệt |
| 08  | Tạo trang và niêm phong trong cùng tuần     | Hai vai trò thời gian, một định danh trang                              |
| 09  | Lưu ký ức chỉ nhớ năm 2018                  | Tính một lần lưu trong tuần, không bịa ngày trải nghiệm                 |
| 10  | Không có Habit đến hạn so với bỏ lỡ toàn bộ | Phân biệt không có mẫu số với tỷ lệ 0 trên mẫu số dương                 |
| 11  | Hai phần tuần đạt 3/4 và 0/1                | Toàn tuần đạt 3/5                                                       |
| 12  | Đổi lịch và chuyển Routine giữa tuần        | Không áp dụng lịch và thành viên mới cho ngày cũ                        |
| 13  | Hai nhãn Mood cùng tần suất                 | Cho thấy phân bố và đồng hạng, không kết luận tâm trạng cả tuần         |
| 14  | Một Project hoạt động rồi hoàn thành        | Có thể xuất hiện cả hai nhóm, tổng riêng biệt vẫn là một                |
| 15  | Một nguồn lỗi khi mở tuần                   | Các nguồn còn lại dùng được, thử lại không làm mất bản nháp             |
| 16  | Lưu hai nhận định trái chiều từ cùng mốc    | Đọc được cả hai lời kể, thời điểm viết và liên kết về nguồn             |
| 17  | Nguồn đổi tiêu đề, bị xóa hoặc mất quyền    | Phân biệt nguồn thay đổi và không còn truy cập. Không lộ nội dung bị gỡ |
| 18  | Thử gắn nguồn của tài khoản khác            | Từ chối cả lúc liên kết và đọc, không lộ tiêu đề hoặc số liệu           |
