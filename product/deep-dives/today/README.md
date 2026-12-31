# 09 · Today — Hôm nay mình muốn dành thời gian cho điều gì?

31/12/2026 · [Mốc mã nguồn 2daebbc](https://github.com/trhgatu/magnum-opus/commit/2daebbc) · [Bằng chứng](evidence.md) · [Ca nghiệm thu](acceptance.md)

**Đề xuất cho The Awakening.** Mở Today sau một quãng gián đoạn, người dùng nhận ra điều đã chọn, tiếp tục đúng việc hoặc chủ động dành ngày đó để nghỉ. Đến tối, họ có thể kể lại điều đáng nhớ kể cả khi kế hoạch thay đổi.

## Một ngày của người viết sách

Ví dụ giả định theo Asia/Bangkok. Hôm qua tác giả sửa website. Hôm nay họ muốn gửi bản thảo B. Dự án có hoạt động gần nhất và điều quan trọng nhất hôm nay tình cờ khác nhau.

| Lúc mở Today | Điều người dùng thấy hoặc làm                                                         | Vì sao                                                    |
| ------------ | ------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 07 giờ       | Chọn “Gửi bản B” từ Project viết sách. Xem bước tiếp theo “Kiểm tra thư cấp phép ảnh” | Lựa chọn cá nhân được giữ dù dự án website có commit mới  |
| 09 giờ       | Ghi dấu đọc sách một lần. Cả hai Routine có bước đọc cùng tiến lên                    | Chỉ có một hành động thực tế                              |
| 13 giờ       | Chưa nhận thư. Chuyển thẻ sang BLOCKED ở bảng Project, chọn việc khác hoặc để trống   | Giữ lý do chờ, không nhắc gửi bản B khi chưa thể gửi      |
| 18 giờ       | Mở lại sau khi nhận thư. Người dùng xác nhận gỡ vướng rồi tiếp tục từ thẻ gốc         | Có thư hoặc đến giờ nhắc chưa đủ để tự hoàn tất công việc |
| 22 giờ       | Ghi vào Journal “Độc giả đầu tiên đã nhận bản thảo”. Có thể lưu một Memory nếu muốn   | Người viết tự chọn điều có ý nghĩa                        |
| Sáng hôm sau | Xem lại việc còn mở nếu muốn. Không tự chuyển lựa chọn hôm qua thành nghĩa vụ mới     | Phân biệt công việc còn tồn tại với ý định của ngày mới   |

Các mốc giờ mô tả tình huống, không phải lịch bắt buộc. Phần chọn Work Item là đề xuất. [Hiện trạng](evidence.md) đã có nhịp Habit, Project, Journal và Memory.

## Khoảng trống lớn nhất

Today hiện trả lời tốt câu hỏi “Hôm nay đến lịch làm gì?” và cho biết dự án có hoạt động gần đây. Hai tín hiệu ấy chưa cho biết người dùng muốn dành thời gian cho việc nào. Một ngày viết sách trên giấy có thể quan trọng hơn một ngày có nhiều commit.

### Thử cho phép chọn một việc

1. Thêm thao tác **Chọn cho hôm nay** trên thẻ TODO hoặc IN_PROGRESS của Project đang hoạt động. Cho phép đổi, bỏ chọn hoặc giữ trống. Một chỗ là giới hạn của thử nghiệm để xem có giảm thời gian quyết định hay không.
2. Trên Today, hiển thị tên Project, thẻ đã chọn và đường dẫn trở về đúng nơi làm việc. Khi chưa chọn, để thẻ Project hiện có với lời giải thích vì sao được gợi ý. Cho phép chọn từ dự án khác.
3. Nếu việc chuyển sang BLOCKED, hiển thị lý do hiện tại nếu có và cho đổi lựa chọn. Khi DONE hoặc CANCELED, phản ánh trạng thái gốc. Khi Project đóng hoặc tạm nghỉ, không gợi ý bắt đầu tiếp. Không tự đổi sang việc khác.
4. Chọn hoặc bỏ chọn không kéo thẻ khỏi backlog, sửa thứ tự, đưa vào phạm vi Cycle, ghi check-in hay đổi trạng thái. Khi nguồn không tải được, giữ lựa chọn và cho thử lại. Khi mất quyền, bỏ cả tiêu đề lẫn đoạn trích.

### Một ngày nghỉ vẫn có thể đáng nhớ

Phân biệt chưa tạo Habit, hôm nay không có lịch, đã ghi dấu hết và chưa tải được dữ liệu. Người dùng có thể chỉ viết Journal, xem lại một ký ức hoặc rời trang. Một Habit làm thêm ngoài lịch được ghi nhận riêng. Thói quen QUIT không trở thành việc phải đánh dấu hoàn thành mỗi ngày.

Nếu thử thêm “Hôm nay mình nghỉ”, trước hết chỉ thu gọn gợi ý trong ngày. Không tự ghi hoàn thành, miễn lịch hay sửa chuỗi Habit. Không suy diễn năng lượng, ý định hay nguyên nhân từ Mood. Tránh đưa nội dung nhạy cảm lên màn hình đầu tiên khi người dùng đã chọn ẩn.

## Dữ liệu nào thuộc Today?

| Nguồn                 | Today có thể đọc hoặc dẫn tới                        | Ranh giới                                                                 |
| --------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------- |
| Habit và Routine      | Lịch, bước tiếp, check-in, hoạt động ngoài lịch      | Một Habit dùng chung có một lần ghi dấu. Không cộng tổng của từng Routine |
| Project và Work Item  | Dự án gợi ý, việc được chọn, trạng thái mới nhất     | Giữ một định danh thẻ. Mọi thay đổi nghiệp vụ vẫn qua module gốc          |
| Journal, Memory, Mood | Viết, nhớ lại, ghi nhận cảm xúc nếu muốn             | Không tự tạo ba bản ghi từ một hành động                                  |
| Knowledge             | Mở đúng tài liệu do người dùng gắn với việc đang làm | Chỉ đọc khi có quyền, tránh kéo cả thư viện lên Today                     |
| Timeline và Chronicle | Xem lại diễn biến, mở tổng kết tuần khi có nhu cầu   | Không lấy danh sách hôm nay để dựng lại lịch sử hôm qua                   |
| Garden và Workshop    | Đi từ Habit tới cây hoặc từ thẻ tới công trình       | Luôn có đường quay lại cùng ngữ cảnh bằng giao diện văn bản               |

Nếu cần lưu lựa chọn qua thiết bị, Today chỉ cần giữ chủ sở hữu, ngày địa phương, múi giờ lúc chọn, tham chiếu thẻ, thời điểm và phiên bản để xử lý xung đột. Kiểm tra quyền ở cả lúc chọn và lúc đọc. Với hai tab cùng đổi, tránh ghi đè lựa chọn mới bằng dữ liệu cũ. Khi đổi múi giờ làm đổi ngày, cho xem lại lựa chọn trước và chủ động chọn lại. Nếu muốn trả lời “sáng đó đã dự định gì?”, cần lịch sử chọn, thay và bỏ riêng. Bản ghi cuối ngày không đủ.

## Kiểm chứng trước khi mở rộng

Trong tuần đầu, ghi nhận thời gian từ khi mở Today đến khi tìm đúng việc, số lần mở nhầm dự án và những ngày chủ động nghỉ. Tuần sau thử một lựa chọn tùy ý. So sánh các ngày có ý định làm việc tương tự, hỏi riêng những ngày không chọn vì không cần hay vì khó tìm. Chỉ thu số liệu thử nghiệm khi người dùng đồng ý, không thu nội dung nhật ký.

Giữ tính năng nếu người dùng trở lại đúng việc nhanh hơn và giải thích được vì sao việc đó xuất hiện. Nếu vẫn phải đọc lại toàn bộ trao đổi, thử gợi ý bước tiếp theo ở Work Item. Nếu hay chọn việc ngoài dự án, đánh giá việc cá nhân độc lập. Nếu thường cần nhìn lại cả tuần, thử một lối vào Chronicle. Chưa cần xếp hạng bằng AI hoặc chấm điểm một ngày.
