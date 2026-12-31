# 08 · Ca nghiệm thu đề xuất

[Phân tích](README.md) · [Bằng chứng](evidence.md)

Các ca dưới đây gồm hành vi cần bảo toàn và thử nghiệm tương lai. Chưa chạy trọn bộ.

| Ca  | Thao tác                                                | Mong đợi                                                                          |
| --- | ------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 01  | Thử TODO → DONE trực tiếp                               | Từ chối, giữ thẻ và thứ tự                                                        |
| 02  | Chuyển sang BLOCKED không nhập lý do                    | Cho phép, không suy đoán nguyên nhân                                              |
| 03  | Đổi lý do A thành B khi vẫn chờ                         | Một khoảng chờ. Nếu bật lịch sử lý do, đọc lại được cả hai mốc                    |
| 04  | Rời BLOCKED, quay về TODO                               | Lý do hiện tại trống, thẻ ở cuối backlog                                          |
| 05  | Hủy rồi khôi phục                                       | Về TODO với cùng định danh, không tính là hoàn thành                              |
| 06  | Hai tab sửa cùng thẻ                                    | Bảo vệ bản mới, giữ bản nháp để đối chiếu                                         |
| 07  | Kéo đổi thứ tự khi tab khác vừa thêm thẻ                | Phát hiện backlog đã đổi, không làm mất thẻ                                       |
| 08  | Lưu mô tả thành công, lưu lý do thất bại                | Báo đúng phần còn lỗi, thử lại với revision mới                                   |
| 09  | Chọn phạm vi kỳ 1, hoàn thành kỳ 2, mở lại và xong kỳ 3 | Một thẻ, hai lần xong. Kế hoạch kỳ 1 vẫn đọc được                                 |
| 10  | Rút khỏi phạm vi giữa kỳ                                | Giữ dấu vết kế hoạch ban đầu và thời điểm rút                                     |
| 11  | Sự kiện đúng lúc kỳ trước đóng và kỳ sau mở             | Chỉ tính vào kỳ sau theo quy ước đề xuất                                          |
| 12  | Chọn thẻ cho Today rồi bỏ chọn                          | Không đổi trạng thái, thứ tự hay phạm vi                                          |
| 13  | Đến ngày xem lại nhưng chưa có giấy phép                | Nhắc kiểm tra, vẫn BLOCKED                                                        |
| 14  | Mở thẻ từ Today sau khi Project đã hoàn thành           | Cho đọc, không cho sửa qua đường dẫn khác                                         |
| 15  | Thu hồi quyền xem nguồn Journal                         | Không lộ tiêu đề hoặc đoạn trích qua Today và Chronicle                           |
| 16  | Trở lại sau bảy ngày                                    | Tìm đúng bản thảo và nêu được hành động tiếp theo. Đo thời gian và số lần mở nhầm |
