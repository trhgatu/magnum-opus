# 06 · Routine — Một ngày mình muốn sống

31/12/2026 · [Mốc mã nguồn 2daebbc](https://github.com/trhgatu/magnum-opus/commit/2daebbc) · [Bằng chứng và tuần mẫu](evidence.md) · [Ca nghiệm thu](acceptance.md)

**Đề xuất cho Cycle #6.** Khi người dùng mở một ngày, cho họ xem những việc thuộc Routine hôm đó, việc nào đến hạn, dấu nào dùng chung và vì sao một phiên được tính đủ. Kiểm chứng người dùng hiểu các con số trước khi xây chế độ chạy từng bước.

## Câu hỏi làm thay đổi thiết kế

“Đọc sách” nằm trong cả “Buổi sáng” và “Trước khi ngủ”. Sau bữa sáng người dùng đọc 10 phút và đánh dấu. Tối đến, họ thấy mục đọc sách đã có dấu. Hệ thống đang trả lời đúng câu hỏi nào?

| Ý định                                         | Cách hiện tại đáp ứng                               | Quyết định                                                                                                                           |
| ---------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Đọc một lần trong ngày, sáng hoặc tối đều được | Một dấu Habit trong ngày xuất hiện ở cả hai Routine | Giữ hành vi. Cho biết dấu dùng chung trước khi hoàn tác                                                                              |
| Đọc hai lần, sáng và tối                       | Một dấu không chứng minh hai lần đọc                | Nếu cần ngay, dùng hai Habit có ý nghĩa riêng và giải thích chi phí tách lịch sử. Nghiên cứu lần thực hiện riêng nếu nhu cầu lặp lại |
| Chỉ đọc sau khi đi bộ                          | Thứ tự trong nhóm chỉ thể hiện kế hoạch             | Không khẳng định đúng trình tự từ thứ tự hiển thị hoặc thời điểm bấm                                                                 |
| Dành 30 phút đọc từ 20 giờ                     | Tên Routine không đặt khung giờ hay đo thời lượng   | Calendar quản lý khoảng dự kiến. Ghi thời lượng thực tế là một nhu cầu khác                                                          |

Một **phiên** trong số liệu hiện tại là một cặp Routine và ngày đủ điều kiện. Không có bằng chứng người dùng đã bấm bắt đầu, đi hết từng bước hay hoàn thành trong một khung giờ.

## Từ Today đến nhìn lại tuần

1. **Sắp xếp.** Khi thêm Habit đã có ở nơi khác, giải thích “Đánh dấu một lần sẽ cập nhật cả hai nếp sinh hoạt”. Khi đổi thứ tự, chỉ thay cách trình bày.
2. **Thực hiện.** Giữ check-in một chạm. Hiện lựa chọn xem các nhóm dùng chung. Khi hoàn tác, nêu rõ những nhóm bị ảnh hưởng và cập nhật tất cả vị trí của cùng ID.
3. **Tạm dừng.** Lưu trữ nhóm không dừng từng Habit. Habit còn nhóm khác tiếp tục hiện ở đó. Habit đến hạn không còn nhóm hoạt động xuất hiện riêng. Phân biệt một nhóm đang nghỉ với một ngày nhóm không có gì đến hạn.
4. **Nhìn lại.** Đề xuất “5 ngày có việc đến hạn · 4 ngày đủ dấu”. Chọn ngày còn lại để xem thành viên và lịch ở ngày đó. Không dùng thứ tự hiện tại để kể lại trình tự cũ. Nếu hôm nay chưa kết thúc, ghi “đang diễn ra”.
5. **Điều chỉnh.** Cho người dùng suy ngẫm “Bước nào phù hợp với buổi sáng ngắn nhất của mình?”. Có thể viết vào Journal và chọn bài cho Insight. Chưa cần tạo thêm loại nguồn.

## Khi hoàn cảnh thay đổi

Xét nhóm “Buổi sáng” gồm uống nước, đi bộ và đọc. Ngày có 15 phút, người dùng chỉ muốn uống nước và đi bộ. Nếu đọc vẫn đến hạn, hôm đó chưa đủ dấu theo quy tắc hiện tại. Không âm thầm xóa bước đọc khỏi lịch sử để cải thiện tỷ lệ.

| Hoàn cảnh                     | Thử trước                                                                           | Cần chốt trước khi tự động hóa                                                              |
| ----------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Buổi sáng ngắn, ít năng lượng | Hỏi người dùng muốn rút gọn hôm nay hay thay đổi lâu dài                            | Ai chọn phiên bản, áp dụng từ ngày nào, bước tùy chọn có vào mẫu số không                   |
| Buổi tối qua nửa đêm          | Ghi rõ ngày tài khoản của từng dấu                                                  | Phiên kéo dài qua hai ngày cần định danh riêng nếu muốn giữ chung ngày bắt đầu              |
| Làm việc tập trung            | Dùng Project cho đầu việc, Routine cho hành vi lặp, Calendar dự kiến cho khoảng giờ | Không coi đóng Work Item là một lần check-in hoặc bằng chứng đã tập trung                   |
| Đi xa hoặc đổi mùa            | Thử lưu trữ, khôi phục và xem lại lịch nhóm                                         | Lưu trữ không lên lịch tự quay lại. Tránh suy đoán vị trí, thời tiết hay Mood               |
| Một bước chỉ để nhắc          | Thử diễn đạt bằng lời hướng dẫn                                                     | Chỉ thêm loại bước ngoài Habit nếu cần xem trong trình tự mà không tạo nghĩa vụ hay cây mới |

## Đường tiến hóa

- **Gần nhất.** Giải thích nguồn của từng dấu và ngày nào được tính. Kiểm tra với [Habit](../habit/README.md) và Weekly Reflection. Đây là phần có thể thử mà không cần lưu lượt chạy.
- **Nếu thường xuyên phải sửa nhóm rồi sửa lại.** Thử hai phiên bản đầy đủ và rút gọn. Lưu lựa chọn theo ngày nếu được triển khai. Phiên cũ giữ quy tắc tại ngày chọn. Không tự đổi theo cảm xúc.
- **Nếu cần hai lần thực hiện độc lập.** Phân biệt định nghĩa Routine, lần thực hiện, bước và dấu Habit. Chốt quy tắc khi bỏ dở, tiếp tục, hoàn tác hoặc trùng ngày trước khi thiết kế schema.
- **Living World.** Từ luống mở lịch sử từng cây. Từ một Routine hiện hành, làm nổi các cây liên quan dù ở nhiều luống. Giữ một cây cho một Habit. Cung cấp cùng đường đọc bằng danh sách.

Chưa có thay đổi giao diện, lịch tự động, dữ liệu phiên hoặc quy tắc tính điểm trong đợt này.
