# 07 · Project — Vì sao mình đã đổi hướng?

31/12/2026 · [Mốc mã nguồn 2daebbc](https://github.com/trhgatu/magnum-opus/commit/2daebbc) · [Bằng chứng](evidence.md) · [Ca nghiệm thu](acceptance.md)

**Đề xuất cho The Awakening.** Sau nhiều tháng, người dùng mở lại một dự án, tìm được điều mình từng muốn làm, lý do đổi ý và thứ thực sự đã tạo ra. Từ đó họ có thể quyết định tiếp tục, đổi cách làm hoặc giữ nguyên điểm dừng.

## Thử với một cuốn sách

Ví dụ giả định, không kết nối dịch vụ bên ngoài.

| Thời điểm    | Điều đã xảy ra                                         | Khi đọc lại cần thấy gì                              |
| ------------ | ------------------------------------------------------ | ---------------------------------------------------- |
| Kỳ 1, ngày 1 | Đặt mục tiêu hoàn thành ba chương                      | Ý định ban đầu, kể cả sau khi sửa                    |
| Ngày 8       | Hai độc giả thử đều bỏ ở đoạn mở đầu                   | Ghi chép gốc trong Journal, có thể giữ riêng tư      |
| Ngày 9       | Chọn viết lại chương mở đầu thay vì tiếp tục chương ba | Phiên bản Outcome mới, lý do và phương án đã gác lại |
| Ngày 16      | Gửi bản thảo B, chưa nhận phản hồi                     | Sản phẩm đã giao và câu hỏi còn mở                   |
| Kỳ 2         | Độc giả phản hồi, tác giả thử một cấu trúc khác        | Đường về bản B và quyết định của kỳ trước            |

Nếu chỉ xem mục tiêu cuối, người đọc sẽ tưởng tác giả luôn định viết một chương. Nếu chỉ xem ba đầu việc ban đầu, họ có thể kết luận tác giả chậm tiến độ. Chi tiết làm thay đổi cách hiểu nằm ở ngày 8.

## Project giữ lại điều gì?

- **Project** giữ định danh của công trình qua nhiều lần khởi động. Mô tả hiện tại giúp định hướng. Muốn kể lại tầm nhìn trước kia phải có nguồn được ghi vào thời điểm ấy.
- **Cycle** giới hạn một lần theo đuổi kết quả. Tạm nghỉ rồi tiếp tục vẫn cùng kỳ. Mở lại sau khi đóng tạo kỳ mới. Khi người dùng đổi cách làm trong cùng một nỗ lực, cho phép sửa Outcome mà không buộc mở kỳ.
- **Intended Outcome** trả lời “khi ấy mình muốn đạt gì?”. Đọc được các lần sửa theo thứ tự. Đổi câu chữ có thể chỉ là sửa lỗi chính tả, nên người dùng quyết định lần sửa nào đáng kể.
- **Thành quả** trả lời “đã tạo được gì?”. Một bản thảo, buổi biểu diễn, bản phát hành hoặc kết luận thử nghiệm đều có giá trị. Phân biệt việc gửi bản B với việc độc giả thích bản B. Cho phép ghi rõ chưa biết.
- **Bài học** có thể đi xa hơn dự án. Tác giả có thể chọn đưa nhận xét về cách thử chương mở đầu sang Knowledge, giữ nguồn và bối cảnh để tham khảo khi viết cuốn sau.

## Thử nghiệm nhỏ nhất

1. Trong lịch sử kỳ, hiển thị các phiên bản Outcome, ngày thay đổi, ghi chú đóng kỳ và nguồn hoạt động hiện có. Đặt cạnh nhau mục tiêu đầu, mục tiêu cuối và lời tổng kết. Giữ nguyên khoảng trống khi thiếu dữ liệu.
2. Khi lưu một thay đổi, cho phép chọn ghi chép Journal hoặc viết nhanh lý do rồi trở lại đúng kỳ. Gắn tham chiếu với **lần sửa cụ thể**, kể cả khi hai lần sửa có cùng văn bản. Bỏ qua hoặc lưu ghi chép thất bại vẫn giữ Outcome đã lưu. Thử luồng này trước khi xây Decision Log riêng.
3. Khi đóng, dùng ghi chú hiện có để thử ba gợi ý tùy chọn “Đã tạo ra gì?”, “Có thể xem ở đâu?”, “Điều gì còn bỏ ngỏ?”. Khi mở lại, đưa kỳ trước vào tầm mắt. Người dùng tự chọn điều mang sang.

**Điều kiện để đi tiếp.** Sau hai tuần, nhờ tác giả tìm lại lý do ngày 9 và đúng bản B từ danh sách Project, không đọc lại toàn bộ nhật ký. Ghi nhận thời gian tìm, số lần mở nhầm nguồn và lúc nào tác giả phải dựa vào trí nhớ. Nếu thường xuyên cần so sánh phương án, người quyết định hoặc ngày xem xét lại mà ghi chép liên kết không đáp ứng, mới cân nhắc mô hình quyết định riêng.

## Ranh giới giữa các module

| Câu hỏi                      | Nguồn trả lời                                                                            | Điều cần bảo vệ                                                              |
| ---------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Hôm nay tiếp tục từ đâu?     | Today dẫn về Work Item đang làm hoặc đang chờ                                            | Mở lại Project không tự kích hoạt toàn bộ backlog                            |
| Công việc thuộc kỳ nào?      | Project Work giữ thẻ và chuyển trạng thái. Phạm vi dự kiến cần người dùng xác nhận riêng | Một thẻ có thể được dự kiến ở kỳ 1, hoàn thành ở kỳ 2 và mở lại ở kỳ 3       |
| Điều gì khiến mình đổi ý?    | Journal hoặc Memory do chủ sở hữu chọn                                                   | Mood cùng ngày chỉ là bối cảnh. Không tự gán quan hệ nhân quả                |
| Mình đã duy trì nhịp nào?    | Habit và Routine ghi nhận thực hành                                                      | Một phiên viết có thể phục vụ nhiều dự án. Không tự đánh dấu thẻ hoàn thành  |
| Chuyện gì diễn ra trong năm? | Timeline sắp sự kiện. Chronicle chọn những mốc có nguồn                                  | Phân biệt ngày sự kiện với ngày kể lại. Cho phép quay về đúng kỳ             |
| Dự án sau thừa hưởng gì?     | Knowledge và Personal Graph có thể nối bản thảo, bài học và dự án kế tiếp                | Quan hệ do người dùng chọn, tránh suy đoán từ tên hoặc repository trùng nhau |

## Workshop trong Living World

Hình dung bước vào xưởng và thấy bản thảo B trên bàn. Mở ngăn lưu trữ để xem từng kỳ, chọn một mốc để đọc quyết định, rồi trở lại đúng vị trí. Dự án đã dừng vẫn có thể giữ một sản phẩm đáng nhớ. Không dùng số commit để quyết định độ lớn, vẻ đẹp hay giá trị của công trình.

Chỉ dựng trải nghiệm này sau khi tìm lại được cùng thông tin bằng văn bản. Danh sách và Workshop dùng chung định danh Project, Cycle và nguồn. Không sao chép nội dung riêng tư vào nhãn cảnh, ảnh xem trước hoặc dữ liệu công khai. Khi nguồn bị gỡ, cả hai đường đọc phải cùng phản ánh thay đổi.
