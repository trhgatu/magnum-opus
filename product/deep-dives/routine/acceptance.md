# Routine · Ca kiểm tra xuyên module

[Tuần mẫu và các phép tính đã chạy](evidence.md) · [Hướng phát triển](README.md). Dùng tài khoản giả, hai tab, ngày nghiệp vụ Asia/Bangkok và đồng hồ kiểm soát được. Đối chiếu ID, trạng thái, thứ tự, thời hạn thành viên và số liệu trước/sau khi xử lý sự kiện. Các ca dưới đây chưa được chạy xuyên hệ thống trong đợt phân tích.

## V5.9.2–4 · Nghiệp vụ hiện có

| Ca  | Thử                                                                                              | Điều cần xác nhận                                                                                        |
| --- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| R01 | Tạo nhóm rỗng, thêm BUILD hoạt động, thử thêm lại, thử QUIT và Habit lưu trữ                     | Chỉ có một liên kết hợp lệ. Không sinh phiên cho nhóm rỗng                                               |
| R02 | Thêm cùng một Habit vào hai nhóm, đánh dấu từ nhóm thứ nhất, hoàn tác trong ngày từ nhóm thứ hai | Cả hai vị trí đồng bộ theo ID, chỉ một dấu gốc. Không nhân đôi cây                                       |
| R03 | Đổi thứ tự trên hai tab cùng revision, kiểm tra lại Today                                        | Giữ thứ tự đã lưu khi tab cũ gặp xung đột. Không mở khoảng thành viên mới chỉ vì đổi thứ tự              |
| R04 | Lưu trữ nhóm có A dùng chung và B chỉ ở nhóm đó, cả hai đến hạn                                  | A vẫn ở nhóm đang hoạt động, B xuất hiện riêng. Khôi phục không cần check-in lại                         |
| R05 | Lưu trữ Habit duy nhất đang đến hạn rồi khôi phục ngày sau                                       | Ngày nghỉ không có phiên. Nhóm không bị lưu trữ theo Habit                                               |
| R06 | Rút B đúng ngày đến hạn rồi so với rút vào hôm sau                                               | Dùng hai biến thể cuối của tuần mẫu. Kiểm tra cả API và dữ liệu lịch sử, nhất là ngày removedOn          |
| R07 | Thêm, rút và thêm lại trong ngày, đã có dấu trước lần rút                                        | Không nhân đôi thành viên đang mở. Ghi rõ quy tắc cuối ngày, không tự dựng trình tự từ mốc ngày          |
| R08 | Thêm A vào Sáng rồi Tối, đổi tên Sáng và rút A khỏi Sáng                                         | Đường đọc hiện tại chỉ còn Tối. Cây giữ luống đầu. Đối chiếu tên luống và thứ tự sự kiện khi đồng bộ trễ |
| R09 | So ngày cuối năm ở hai múi giờ thiết bị với cùng múi giờ tài khoản                               | Số phiên cùng ngày nhất quán. Dùng cận cuối loại trừ. Không cộng trực tiếp hai tỷ lệ tháng               |
| R10 | Đưa Habit vào thùng rác, khôi phục rồi xóa hẳn. Kiểm tra từ tài khoản khác                       | Ghi lại thay đổi thành viên ở từng bước. Không hiển thị dữ liệu của chủ cũ trong nhóm, lịch sử hay cảnh  |

## V6.0 và nghiên cứu trải nghiệm

| Ca  | Thử                                                                      | Tiêu chí đề xuất                                                                                                |
| --- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| R11 | So nhóm không có lượt, nhóm 0/3, ngày hôm nay chưa kết thúc và lỗi tải   | Hiển thị bốn trạng thái riêng, mở được các ngày tạo nên 0/3                                                     |
| R12 | Mở lịch sử nhóm từ ngày cũ, chọn hai cây trùng tên qua danh sách và cảnh | Đối chiếu ID và ngày. Không suy thành viên hiện tại từ vị trí luống                                             |
| R13 | Đưa hai tình huống đọc một lần linh hoạt và đọc hai lần bắt buộc         | Người dùng dự đoán được dấu nào dùng chung trước khi bấm. Ghi nhận khi họ mong hai lần độc lập                  |
| R14 | Mô phỏng buổi sáng chỉ có 15 phút, hôm sau trở lại bình thường           | Hỏi người dùng muốn đổi lịch lâu dài hay chỉ thay đổi hôm nay. Không sửa dữ liệu tuần cũ để tạo kết quả đẹp hơn |

Ưu tiên lỗi mất dấu, lộ dữ liệu hoặc tính sai thành viên trước khi mở rộng. Nếu vấn đề chính là không hiểu dấu dùng chung, thử sửa lời giải thích trước khi tạo hệ thống lượt chạy. Nếu cần hai lần độc lập, kiểm chứng nhu cầu đó riêng với yêu cầu rút gọn Routine.
