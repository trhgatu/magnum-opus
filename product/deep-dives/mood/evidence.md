# Mood · Từ Journal đến Chronicle

[Đề xuất sản phẩm](README.md) · [Kiểm tra tiếp theo](acceptance.md)

## Hành vi có trong mã

| Điểm đọc hoặc ghi | Bằng chứng                                                                                                                                                                                                                                                                                                                                                   | Hệ quả                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Mô hình           | [Schema](../../../packages/database/prisma/schema.prisma) đặt unique trên journalEntryId và xóa theo Journal. [Danh sách nhãn](../../../apps/client/features/mood/config/mood-labels.ts) có 10 lựa chọn, gồm Trung tính                                                                                                                                      | Mỗi bài có 0 hoặc 1 Mood. Chủ sở hữu được xác định qua Journal. Không có bản ghi độc lập cho cả ngày |
| Dữ liệu nhập      | [Aggregate](../../../apps/server/src/contexts/reflection/mood/domain/mood.aggregate.ts) kiểm tra số nguyên 1–5, cho phép thiếu cường độ, bỏ khoảng trắng hai đầu và chuẩn hóa ghi chú rỗng thành null, tối đa 500 ký tự                                                                                                                                      | Cường độ bị bỏ qua khác mức 1. Ghi chú không thay thế nhãn                                           |
| Bài mới           | [Journal Editor](../../../apps/client/features/journal/components/journal-editor.tsx) cung cấp thao tác lưu bài trước khi [Mood Panel](../../../apps/client/features/mood/components/mood-panel.tsx) gửi Mood                                                                                                                                                | Kiểm tra riêng trường hợp lưu bài được nhưng lưu Mood thất bại                                       |
| Quyền đọc         | [Reader](../../../apps/server/src/contexts/reflection/mood/infrastructure/readers/prisma-mood-journal-entry.reader.ts) phân biệt DRAFT với trạng thái không sửa được. [GetMood](../../../apps/server/src/contexts/reflection/mood/application/queries/handlers/get-mood.handler.ts) từ chối khi không tìm thấy bài của chủ nhân                              | Khóa chỉnh sửa không đồng nghĩa mất quyền đọc. Cần kiểm tra riêng đường đọc từ bộ chọn nguồn         |
| Sửa và gỡ         | [SetMood](../../../apps/server/src/contexts/reflection/mood/application/commands/handlers/set-mood.handler.ts), [repository](../../../apps/server/src/contexts/reflection/mood/infrastructure/repositories/prisma-mood.repository.ts) và [test vòng đời](../../../apps/server/test/mood.e2e-spec.ts) dùng revision của Mood. Bài đã chốt cần mở lại để chỉnh | Không dựa riêng vào revision của Journal để biết Mood đã thay đổi. Revision không chứa các nhãn cũ   |
| Tổng hợp          | [Reader Chronicle](../../../apps/server/src/contexts/chronicle/infrastructure/readers/prisma-mood-chronicle.reader.ts) chỉ lấy label của bài SEALED thuộc chủ, có ngày tạo trong khoảng từ đầu kỳ tới trước kỳ kế tiếp                                                                                                                                       | Không chọn theo ngày thêm Mood, ngày chốt hay lần sửa cuối. Cường độ và ghi chú không tham gia đếm   |

## Đồng hạng có nghĩa gì?

Reader sắp theo ngày giờ tạo Journal tăng dần, sau đó theo ID Mood. Nhãn được thêm vào Map theo lần xuất hiện đầu tiên. Bộ chọn chỉ thay nhãn dẫn đầu khi số đếm lớn hơn hẳn. [Unit test](../../../apps/server/src/contexts/chronicle/infrastructure/readers/prisma-mood-chronicle.reader.spec.ts) đã bao phủ trường hợp ngang nhau và tháng trống. [Giao diện tháng](../../../apps/client/features/chronicle/components/chronicle-overview.tsx) hiển thị một nhãn “Nhiều nhất” cùng thanh phân bố.

Ví dụ CALM, SAD, SAD, CALM cho ra CALM. Đảo thành SAD, CALM, CALM, SAD cho ra SAD dù phân bố giống hệt. Đây là quy tắc chọn một nhãn đại diện. Đề xuất tuần hiển thị các nhãn đồng hạng bằng số đếm và chỉ dùng thứ tự ổn định để trình bày. Không cần thay hợp đồng tháng để thử.

## Hợp đồng tính tuần đề xuất

- Với tuần bắt đầu thứ Hai, lấy bài SEALED theo chủ và createdAt thuộc khoảng nửa mở trong múi giờ tài khoản. Tạo hai mốc đầu ngày địa phương riêng biệt. Không cộng cố định 168 giờ qua tuần đổi giờ mùa hè.
- Tính tổng bài đủ điều kiện, số bài có Mood, số ngày địa phương khác nhau trong tập có Mood và phân bố theo nhãn. Mỗi bài chỉ đóng góp một lần, kể cả khi có nhiều Memory. Tổng phân bố phải bằng số bài có Mood. Nếu mẫu rỗng, không tính tỷ lệ.
- Khi nhấn vào nhãn, truy vấn cùng điều kiện và kiểm tra lại quyền. Nếu nguồn đã đổi từ lần tổng hợp thì cập nhật kết quả, không để lại đoạn xem trước cũ.
- So sánh tuần đang tính lại với tháng đã chốt cần ghi rõ thời điểm lấy dữ liệu. Sửa Mood trên bài tạo tháng trước có thể thay đổi tuần tính lại. Không tự ghi đè [snapshot tháng](../../ba/contexts/chronicle/01-ba-overview.md).

## Hai quyết định cần chuyển sang V5.9.2

1. Nếu Insight chỉ dẫn bài, liên kết phản ánh văn bản. Nếu giao diện hứa phát hiện thay đổi cả cảm xúc, cần so cả định danh và revision của Mood khi có, kể cả từ có sang không và ngược lại. Không đưa nguyên văn ghi chú vào liên kết.
2. Phân biệt ngày tạo bài, lúc người dùng bổ sung Mood và thời điểm cảm xúc thực sự xảy ra. Mô hình hiện không có trường riêng cho thời điểm trải nghiệm. Nếu có nhu cầu ghi độc lập, phải hỏi người dùng muốn ghi cho lúc nào và có cần độ chính xác tới giờ hay không.
