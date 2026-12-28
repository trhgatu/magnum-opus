# 02 · Memory — Giữ lại câu chuyện, kể cả khi quên ngày

28/12/2026 · [Mã nguồn e35ea43](https://github.com/trhgatu/magnum-opus/commit/e35ea43) · [Memory V1](../../features/memory.md) · [Bằng chứng](evidence.md) · [Ca nghiệm thu](acceptance.md)

**Đề xuất cho Cycle #6.** Trong Weekly Reflection, tách “Đã lưu tuần này” và “Đã xảy ra tuần này”. Một ký ức có thể thuộc cả hai góc nhìn. Hiển thị một lần theo ID khi gộp danh sách, kèm cả hai nhãn nếu đúng. Không dùng ngày đặt đèn hay mốc sắp xếp làm bằng chứng cho ngày xảy ra.

## Một chuyến đi được kể lại ba lần

Ngày 28/12/2026, người viết nhớ chuyến tàu đầu tiên cùng bố vào năm 2018. Từ một bài nhật ký hôm nay, họ tạo ký ức “Chuyến tàu đêm”. Một tháng sau, người nhà tìm thấy tấm vé ghi ngày 17/08/2018.

1. **Lúc lưu.** Hiển thị “Năm 2018” và “Lưu ngày 28/12/2026”. Bài nhật ký kể chuyện hôm nay, ký ức kể về chuyến đi. Người dùng có thể viết hai nội dung khác nhau.
2. **Nhìn lại tuần.** Ký ức có mặt trong những gì vừa lưu. Chưa có căn cứ gán chuyến đi vào một tuần cụ thể của năm 2018. Người dùng vẫn được tìm và chọn nó làm nguồn cho nhận xét.
3. **Tìm thấy vé.** Sửa thời gian trên cùng ký ức. Giữ ngày lưu và danh tính. Đèn đổi vị trí theo ngày mới. Khi tính lại theo ngày xảy ra, chuyến đi thuộc tuần chứa 17/08/2018. Không thêm một chuyến đi thứ hai.
4. **Đổi cách nhìn.** Viết nhận xét “Điều đáng nhớ nhất là thời gian bên bố”. Lời tự viết thuộc Insight dự kiến. Sửa ngày ký ức không tự viết lại nhận xét.

## Ranh giới nghiệp vụ

| Câu hỏi                                        | Nơi chịu trách nhiệm  | Hệ quả thiết kế                                                                             |
| ---------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------- |
| Lúc viết, điều gì đang diễn ra trong suy nghĩ? | Journal               | Một bài có thể dẫn tới nhiều ký ức. Xóa bài không xóa nội dung ký ức độc lập                |
| Điều gì đáng giữ lại?                          | Memory                | Câu chuyện có tiêu đề, nội dung và độ chính xác thời gian riêng. Có thể tạo trực tiếp       |
| Cảm giác hôm nay hay lúc ở trên tàu?           | Mood gắn với bài viết | Không tự lấy tâm trạng ngày kể lại làm cảm xúc của năm 2018                                 |
| Vì sao ký ức có ý nghĩa bây giờ?               | Insight dự kiến       | Nhiều nhận xét có thể dẫn về cùng một ký ức. Mở ngược cần kiểm tra quyền hai đầu            |
| Đã lưu bao nhiêu ký ức?                        | Chronicle             | Tính theo ngày lưu khi tổng hợp mới. Không dùng số lượng này để suy ra số sự kiện đã xảy ra |
| Đèn ở đâu và sáng khi nào?                     | Garden                | Vị trí và lần gặp lại phục vụ cảnh. Memory quyết định nội dung và độ chính xác              |

## Quy tắc chọn tuần đề xuất

Tính đầu tuần theo thứ Hai ở múi giờ tài khoản đến trước thứ Hai kế tiếp. Đổi thời điểm lưu sang ngày địa phương. So ngày xảy ra như ngày lịch, không đổi qua múi giờ thiết bị. Chỉ xét nguồn ACTIVE của chủ nhân.

| Thời gian người dùng nhớ | Nhãn ví dụ        | Vào nhóm xảy ra trong tuần? |
| ------------------------ | ----------------- | --------------------------- |
| DAY                      | 17/08/2018        | Có nếu ngày nằm trong tuần  |
| MONTH                    | Tháng 8/2018      | Không tự chọn tuần          |
| YEAR                     | Năm 2018          | Không tự chọn tuần          |
| UNKNOWN                  | Chưa rõ thời gian | Không lấy ngày lưu thay thế |

Mọi hàng vẫn có thể vào nhóm đã lưu theo createdAt. Ngày gặp lại là hoạt động riêng. Nếu chọn cả bài nhật ký lẫn ký ức phát sinh từ đó, giữ hai nguồn và không suy ra hai trải nghiệm độc lập.

## Tiến hóa sau Cycle #6

| Nhu cầu                   | Thử nhỏ nhất trước khi mở rộng                                                                              | Điều cần bảo vệ                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Nhớ người và nơi          | Thử tìm “chuyến đi cùng bố” qua tên gọi và địa danh do người viết tự nhập                                   | Không nhập danh bạ, suy vị trí từ ảnh hay hợp nhất người trùng tên                                  |
| Lưu ảnh, giọng nói, video | Thử một tệp có lời chú thích và nguồn. Tách thời gian chụp, tải lên và xảy ra                               | Xem trước siêu dữ liệu, kiểm soát quyền đọc, xác định cách gỡ tệp dùng chung                        |
| Kết nối ký ức             | Người viết chọn “cùng chuyến đi” hoặc “gợi nhớ đến”. Thử nhóm thành một chương có thể chồng lấn chương khác | Gỡ quan hệ hoặc xóa chương giữ nguyên các câu chuyện thành viên                                     |
| Từ đèn tới Memory Lake    | Cho chọn một đèn và mở cùng ID từ danh sách, không cần điều khiển 3D                                        | Không hiện trích đoạn trong cảnh chung. Giữ lối đọc bằng bàn phím và chế độ giảm chuyển động        |
| Chủ động lãng quên        | Nghiên cứu “đừng gợi lại” riêng với ẩn khỏi cảnh, thùng rác và xóa hẳn                                      | Tôn trọng lựa chọn khi đổi ngày xem, phục hồi và đồng bộ lại                                        |
| Digital Legacy            | Thử một gói ngoại tuyến có câu chuyện, độ chính xác thời gian và tệp được chọn                              | Xem trước những gì rời ứng dụng. Không tự xuất bài gốc, người liên quan, vị trí hoặc nhận xét riêng |

Chỉ mở rộng khi nhu cầu tìm lại, kể lại hoặc bảo tồn không được đáp ứng bằng luồng hiện có. Những hướng trên chưa phải tính năng đã phát hành.
