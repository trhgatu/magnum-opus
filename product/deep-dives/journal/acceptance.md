# Journal · Kịch bản bàn giao

[Thiết kế đề xuất](README.md) · [Căn cứ](evidence.md)

Dùng dữ liệu giả, hai tab cùng tài khoản A và phiên riêng của B. Ghi mã ca, phiên bản, múi giờ, thời điểm, kết quả thực tế và sai khác. Các ca dưới đây chưa được nghiệm thu trong đợt phân tích.

## V5.9.2–4 · Kiểm tra nền tảng

| Ca  | Thao tác                                                                        | Điều cần xác nhận                                                                                                                                                      |
| --- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| J01 | Tạo nháp trống, sau đó viết thêm hai bài cùng ngày                              | Đối chiếu chỉ số ngày viết trước và sau. Quyết định nháp trống có được tính là viết trước khi dùng chỉ số này ở nơi khác                                               |
| J02 | Ghi nhanh khi đang sửa Habit. Mất phản hồi sau khi máy chủ lưu, gửi lại cùng mã | Đúng một bài, giữ nguyên Habit và phần chưa lưu. Nếu bài đã sửa ở tab khác, không ghi đè                                                                               |
| J03 | Lặp J02 nhưng xóa hẳn bài tại tab khác trước khi thử lại                        | Kiểm tra có tạo lại bài hay không. Nếu có, dừng mở rộng retry tự động. Đề xuất yêu cầu xác nhận rõ trước khi tạo lại. Không giữ bản sao nội dung đã xóa để chống trùng |
| J04 | Hai tab sửa cùng revision, tab thứ nhất chốt hoặc đưa vào thùng rác             | Tab thứ hai giữ phần đang gõ, báo xung đột hoặc trạng thái mới, không tự ghi đè                                                                                        |
| J05 | Chạy ví dụ giao thừa, sau đó mở lại, đổi tiêu đề và chốt vào ngày khác          | Ghi riêng ngày tạo, mốc Timeline, trạng thái tại lúc tính tháng và số dòng sau chốt lại. Không coi tiêu đề hiện tại là tiêu đề lịch sử                                 |
| J06 | Tạo Mood và Memory từ bài, đưa vào thùng rác, khôi phục, rồi xóa hẳn            | Đối chiếu Search, Timeline và On This Day từng bước. Sau xóa không mở lại nguồn, Mood bị xóa, Memory giữ nội dung độc lập                                              |
| J07 | Mở trình ghi với A, chuyển sang B khi còn yêu cầu đang chờ                      | B không thấy bản nháp hay phản hồi của A. Không lưu vào B. Kiểm tra cả đường mở trực tiếp bằng ID                                                                      |

## V6.0.0–1 · Thử luồng mới khi có giao diện

| Ca  | Thao tác                                                                           | Kỳ vọng đề xuất                                                                                                                                 |
| --- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| J08 | Mở tuần trống, tuần chỉ có nháp, tuần qua năm và trường hợp nguồn lỗi              | Phân biệt không có dữ liệu, có nháp riêng và không tải được. Không ép viết                                                                      |
| J09 | Gắn cùng bài không tiêu đề qua hai đường rồi chọn Memory cùng tên                  | Một liên kết cho mỗi cặp loại và ID. Có thể tìm nhận xét từ bài mà không nhớ từ khóa nhận xét                                                   |
| J10 | Sửa bài giữa lúc chọn và lưu, sau đó sửa thêm lần nữa khi đã lưu                   | Giữ phần soạn để đối chiếu. Sau khi lưu, mở nguồn hiện tại kèm dấu thay đổi. Thử riêng thay đổi trạng thái để tránh báo sai rằng văn bản đã sửa |
| J11 | Gỡ liên kết, xóa nhận xét, đưa nguồn vào thùng rác và xóa hẳn trong các lượt riêng | Gỡ không xóa hai đầu. Xóa nhận xét dọn tra ngược. Nguồn không còn đọc được thì không lộ trích đoạn, vẫn giữ lời tự viết                         |

**Quyết định sau thử.** Nếu người dùng luôn sao chép nguyên văn vì sợ mất bối cảnh, nghiên cứu trích dẫn có phiên bản và quyền xóa. Nếu họ tìm lại được nhận xét qua bài gốc, ưu tiên hoàn thiện liên kết đơn giản. Đánh giá riêng với pilot Ghi nhanh hiện có.
