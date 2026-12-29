# Habit · Kịch bản bàn giao

[Dữ liệu mẫu](README.md) · [Quy tắc trong mã](evidence.md). Các ca sau là đề xuất. Dùng tài khoản thử A và B, đồng hồ kiểm soát được và dữ liệu giả. Ghi ID thử, múi giờ, ngày xem, lịch hiệu lực, dấu gốc, kết quả từng màn hình, thời điểm trước và sau xử lý sự kiện. Không ghi lại tên hay lý do cá nhân từ production.

## V5.9.2–4 · Lịch, vòng đời và dữ liệu

| Ca  | Thao tác                                                                                       | Điều cần đối chiếu                                                                                                                          |
| --- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| H01 | Dựng tuần mẫu qua giao thừa, đổi DAILY sang thứ Hai, Tư, Sáu ngày 30/12                        | A có 2/3, B có 6/7, tổng BUILD 8/10, Routine 5/7 trong khoảng thử. Tính hai phần tháng riêng, không cộng tỷ lệ                              |
| H02 | Gửi hai lần cùng ngày, hoàn tác và ghi lại                                                     | Một dấu hiệu lực. Đối chiếu Today, các Routine và lịch sử cây sau khi sự kiện được xử lý                                                    |
| H03 | Kiểm tra thao tác ngày ngoài lịch và đổi lịch sau khi đã có dấu trong ngày                     | Ghi hành vi thực tế ở từng đường đọc. Nếu dấu còn, tách dấu ngoài lịch khỏi tiến độ đúng lịch. Không làm mất dấu mà không giải thích        |
| H04 | Hai Routine cùng chứa A, chỉ một nhóm có thêm B. A có dấu, B thiếu dấu vào ngày cả hai đến hạn | Một dấu của A, hai lượt Habit đến hạn, hai phiên Routine, một phiên đủ. Rút A khỏi nhóm không xóa dấu cũ                                    |
| H05 | Lưu trữ, đưa vào thùng rác, khôi phục rồi mới kích hoạt lại                                    | Khôi phục từ rác trả về lưu trữ. Mốc kích hoạt không tạo check-in. Kiểm tra thêm nhánh đưa trực tiếp từ ACTIVE vào rác                      |
| H06 | Đổi lịch hai lần trong ngày và ở hai tab có revision khác nhau                                 | Từ chối ghi đè cũ. Không có hai phiên bản cùng được tính cho một ngày. Giữ dữ liệu trước mốc                                                |
| H07 | Ghi ngay trước nửa đêm tài khoản, hoàn tác sau nửa đêm, thiết bị khác múi giờ                  | Không hoàn tác nhầm dấu hôm qua. Ghi riêng hành vi khi người dùng đổi múi giờ tài khoản                                                     |
| H08 | QUIT mẫu, sau đó thử không có tái diễn, hai lần cùng ngày và lưu trữ giữa kỳ                   | Kiểm tra 4 ngày và 1 ngày theo hai biến thể mẫu. Đếm số lần riêng với khoảng cách ngày. Phân biệt hai lần chủ động và gửi lại cùng thao tác |
| H09 | Đổi ngày bắt đầu QUIT qua một lần tái diễn cũ, kiểm tra thêm lần sát đầu ngày ở UTC+7          | Đối chiếu dấu trước mốc, dấu đúng ngày đầu và ngày gieo lại cây. Không suy ra xóa dữ liệu chỉ từ việc đổi mốc                               |
| H10 | Xóa hẳn Habit sau khi chốt tháng. Chuyển sang B trong lúc đang mở lịch sử                      | Kiểm tra API, Today, Routine, kết quả tháng, cây và bộ nhớ tạm. Không lộ nội dung của A cho B hoặc tái hiện nguồn đã xóa qua ngày cũ        |

## V6.0 · Hành trình mới

| Ca  | Thao tác                                                                                        | Kỳ vọng đề xuất                                                                                   |
| --- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| H11 | So tuần có 0 lượt, 0/3, hôm nay chưa kết thúc và lỗi tải                                        | Hiện bốn giải thích riêng. Có thể mở các ngày tạo nên 0/3. Không tự gọi ngày chưa ghi là thất bại |
| H12 | Hai cây cùng tên, đổi tên một cây. Chọn từ danh sách rồi đi bộ tới cây ở ngày cũ                | Cùng ID, kỳ và lịch sử. Đóng bảng trả về góc nhìn trước. Không phát sinh dấu khi xem              |
| H13 | Sau kỳ lưu trữ, chủ nhân tự viết lý do quay lại trong Journal và chọn bài làm nguồn cho Insight | Không buộc ghi lý do. Có thể quay về đúng bài. Chỉ thấy nội dung riêng sau khi mở có quyền        |

**Câu hỏi sau thử.** Vì sao 8/10 lượt chỉ có 5/7 phiên đủ? Ngày 03/01 cho biết người dùng đã đi bộ chưa? Nếu người dùng phải đoán, sửa nhãn hoặc đường xem chi tiết trước khi thêm biểu đồ.
