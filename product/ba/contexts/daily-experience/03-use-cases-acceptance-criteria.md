# Phase 1 — Kịch bản nghiệm thu

Đây là các ca cần kiểm chứng sau triển khai, chưa phải kết quả chạy test. Mã ca tương ứng với [quy tắc nghiệp vụ](02-requirements-business-rules.md).

## Chuẩn bị

Dùng hai tài khoản thử nghiệm A và B. A đặt múi giờ Asia/Ho_Chi_Minh, thiết bị hiển thị UTC. B có nhật ký riêng chứa từ khóa trùng với A. Dùng dữ liệu giả. Kiểm tra cả bàn phím trên desktop và màn hình 360 × 800. Với ca phụ thuộc thời gian, cố định đồng hồ thử nghiệm.

## 1A — Hôm nay

| Mã  | Tình huống và thao tác                                                                                                     | Kết quả phải quan sát được                                                                                                                                                  |
| --- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T01 | Lần lượt mở Hôm nay với A mới, A chỉ có Habit đến hạn ngày mai, A đã hoàn thành hết hôm nay                                | Ba trạng thái riêng. Tài khoản mới có lối viết và tạo Habit. Ngày nghỉ không thúc tạo thêm. Hoàn thành hết vẫn hoàn tác được                                                |
| T02 | Đưa cùng Habit vào hai Routine. Ghi dấu ở Routine thứ nhất, hoàn tác ở thứ hai, thử lại khi mạng lỗi                       | Tổng thay đổi đúng một đơn vị mỗi lần. Hai nơi đồng bộ, lỗi không giữ dấu thành công giả                                                                                    |
| T03 | Lần lượt làm lỗi Ký ức, Ngày này năm xưa, Project, nguồn hoạt động, Nhật ký và danh sách Habit. Sau đó phục hồi từng nguồn | Vẫn ghi được nhật ký khi Ký ức lỗi. Khi Nhật ký lỗi vẫn xem được Habit. Khi Habit lỗi không hiện lời mời tạo Habit vì tưởng tài khoản trống. Thử lại không làm mất nội dung |
| T04 | Mở lúc 16:59 UTC, quay lại lúc 17:01 UTC cùng ngày. Lặp lại bằng cách đổi múi giờ tài khoản khi tab đang mở                | Ngày địa phương và lịch được cập nhật. Bấm trên lịch cũ không tạo dấu cho ngày mới. Nội dung đang nhập còn nguyên                                                           |
| T05 | Tạo hai bài trong ngày, đóng bài thứ hai rồi chuyển bài đó vào thùng rác                                                   | Trước khi bỏ vào thùng rác, mở bài thứ hai ở trạng thái đã đóng. Sau đó mở bài thứ nhất. Không tự tạo bài thứ ba                                                            |

## 1B — Ghi nhanh

| Mã  | Tình huống và thao tác                                                                                                           | Kết quả phải quan sát được                                                                                        |
| --- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Q01 | Đã có bài hôm nay. Từ Project mở Ghi nhanh, nhập hai dòng và lưu                                                                 | Thêm một bản nháp riêng tư có đủ hai dòng. Bài cũ không đổi. Liên kết thành công mở đúng bản mới                  |
| Q02 | Thử nội dung toàn khoảng trắng, sau đó nhập chữ, nhấn Escape, chọn tiếp tục viết, rồi bỏ có xác nhận                             | Không lưu chuỗi trống. Khi tiếp tục viết nội dung còn nguyên. Không có bài rỗng sau khi bỏ                        |
| Q03 | Nhấn lưu liên tiếp. Giả lập mất phản hồi sau khi máy chủ đã ghi rồi thử lại. Cuối cùng chủ động mở lần ghi mới với cùng nội dung | Lần đầu và các lần thử lại có cùng mã bài. Lần ghi mới có mã khác. Tổng cộng đúng hai bài                         |
| Q04 | Ngắt mạng trước khi gửi, kết nối lại, sau đó đăng xuất A và đăng nhập B                                                          | Không báo đã lưu, không tự gửi. B không thấy nội dung của A trong ô nhập, kết quả hoặc khi quay lại bằng nút Back |
| Q05 | Ở giữa danh sách dài, mở bằng bàn phím rồi lưu. Lặp lại khi đang chỉnh sửa một biểu mẫu và khi có hộp thoại khác                 | Trả đúng tiêu điểm và vị trí cuộn. Không mất bản sửa. Không có hai hộp thoại cùng giữ tiêu điểm                   |

## 1C — Tìm kiếm

| Mã  | Tình huống và thao tác                                                                                               | Kết quả phải quan sát được                                                                                                 |
| --- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| S01 | A có một nháp, một bài đã đóng, một ký ức và một bài trong thùng rác cùng chứa “mưa đầu mùa”. B cũng có một bài khớp | A thấy đúng ba kết quả, gồm hai Nhật ký và một Ký ức. Không lộ bài B hoặc bài trong thùng rác trong tổng số hay đoạn trích |
| S02 | Gõ nhưng chưa gửi, tìm “ MƯA đầu mùa ”, đổi bộ lọc, rồi xóa từ khóa                                                  | Chỉ tìm sau khi gửi. Bộ lọc giữ từ khóa. Xóa trả về trạng thái chờ nhập                                                    |
| S03 | Tạo đủ kết quả qua hai trang, gồm hai bản cùng thời điểm và một bài không tiêu đề. Chuyển trang rồi mở bài           | Không lặp hoặc mất bản ghi khi dữ liệu không thay đổi. Nhãn loại, ngày tạo và dòng đầu dẫn đến đúng bản gốc                |
| S04 | Cho Ký ức lỗi khi Nhật ký rỗng. Thử lại rồi xóa kết quả ở tab khác trước khi mở                                      | Phân biệt thiếu dữ liệu với không khớp. Khi mở bài đã xóa không hiển thị lại nội dung cũ                                   |

## X01 — Đi trọn hành trình

Từ Project, A ghi nhanh “mưa đầu mùa”, trở về đúng công việc, tìm lại bản nháp từ Hôm nay, viết tiếp và đóng bài. Mở Timeline và đối chiếu với bài gốc. Đạt khi chỉ có một bài với cùng mã xuyên suốt, không mất công việc đang dở và B không tìm thấy bài đó.
