# 10 · Bằng chứng và giới hạn

[Phân tích](README.md) · [Ca nghiệm thu](acceptance.md)

## Đường đi hiện tại

| Điểm kiểm tra                                                                                                                                                                                                                                                               | Hành vi tại mốc mã nguồn                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Hai loại bản ghi](../../../packages/contracts/src/timeline/timeline.ts) và [handler Outbox](../../../apps/server/src/contexts/reflection/timeline/infrastructure/outbox)                                                                                                   | JOURNAL_SEALED nhận sealedAt. MEMORY_CREATED nhận memoryOccurredOn. Timeline có thể xuất hiện sau thao tác gốc                                                                               |
| [MemoryOccurredOn](../../../apps/server/src/contexts/reflection/memory/domain/value-objects/memory-occurred-on.value-object.ts) và [sự kiện tạo](../../../apps/server/src/contexts/reflection/memory/contracts/memory-created.contract.ts)                                  | Năm dùng ngày đầu năm, tháng dùng ngày đầu tháng làm giá trị đại diện. Sự kiện mang cả precision, nhưng handler Timeline chỉ chuyển ngày                                                     |
| [Writer](../../../apps/server/src/contexts/reflection/timeline/infrastructure/writers/prisma-timeline.writer.ts) và [migration](../../../packages/database/prisma/migrations/20260818103417_add_reflection_timeline/migration.sql)                                          | Khi ngày null, dùng đồng hồ lúc xử lý. Khóa duy nhất theo loại và nguồn, bỏ qua lỗi P2002. Giao lại cùng sự kiện không cập nhật ngày đã ghi                                                  |
| [Reader](../../../apps/server/src/contexts/reflection/timeline/infrastructure/readers/prisma-timeline.reader.ts)                                                                                                                                                            | Lọc owner, sắp occurredOn giảm rồi id tăng, phân trang skip/take. Tra tiêu đề hiện tại theo lô và owner. Nếu nguồn mất hẳn, mốc vẫn tồn tại. Truy vấn tiêu đề không lọc trạng thái thùng rác |
| [Presenter](../../../apps/server/src/contexts/reflection/timeline/presentation/presenters/timeline-entry.presenter.ts), [thẻ](../../../apps/client/features/timeline/components/timeline-entry-card.tsx), [URL](../../../apps/client/features/timeline/lib/timeline-url.ts) | Trả ISO, hiển thị ngày và giờ theo môi trường định dạng, chưa chỉ định timeZone tài khoản. Nguồn không còn thì hiện “Đã xóa” và bỏ liên kết. URL hiện chỉ dùng page                          |

## Tái hiện trong bộ nhớ

Dùng MemoryOccurredOn thật, chuyển value sang Date như [Memory aggregate](../../../apps/server/src/contexts/reflection/memory/domain/memory.aggregate.ts), chạy PrismaTimelineWriter với đối tượng thay thế thao tác ghi. Dùng Intl.DateTimeFormat với cùng kiểu hiển thị của thẻ và chỉ định lần lượt hai múi giờ để so sánh. Đây là phép thử cục bộ, chưa quan sát trình duyệt production.

| Đầu vào      | Giá trị writer gửi ghi | Asia/Bangkok          | America/Los_Angeles   |
| ------------ | ---------------------- | --------------------- | --------------------- |
| Chỉ năm 2018 | 2018-01-01T00:00:00Z   | 07:00 ngày 01/01/2018 | 16:00 ngày 31/12/2017 |
| Tháng 8/2024 | 2024-08-01T00:00:00Z   | 07:00 ngày 01/08/2024 | 17:00 ngày 31/07/2024 |
| Chưa rõ      | Giờ chạy writer        | Hiện cả ngày giờ      | Hiện cả ngày giờ      |

Đổi múi giờ mặc định không khôi phục được precision. Cả hai cách hiển thị đều thêm thông tin người dùng chưa cung cấp.

## Đồng bộ và dữ liệu cũ

- Memory phát MemoryRedated khi đổi ngày. [Garden](../../../apps/server/src/contexts/garden/infrastructure/outbox/move-redated-memory.handler.ts) có handler. Chưa thấy handler tương ứng trong Timeline, nên có thể đọc tiêu đề mới bên cạnh mốc cũ.
- Đề xuất lấy ngày lịch và precision từ Memory hiện hành để đối soát theo lô, kể cả với các hàng cũ. Không đoán YEAR từ ngày 01/01. Với nguồn mất, không suy ra độ chính xác hay phục dựng tiêu đề. Phân biệt lúc ghi nguồn với created_at của hàng Timeline.
- Nếu lưu dữ liệu để sắp xếp, ghi cả độ chính xác và loại thời gian. Khi xử lý tạo hoặc sửa, đọc lại nguồn theo owner và bảo vệ trước sự kiện đến sai thứ tự. Chỉ sửa ngày sau phân trang sẽ để mốc ở sai trang. Kiểm tra dữ liệu cũ trước khi chuyển luồng đọc.
- Khóa hiện tại phù hợp một mốc mỗi loại trên một nguồn. Khi thêm nhiều lần hoàn thành cùng Work Item, cần định danh lần chuyển cụ thể để phân biệt lần mới với lần giao lại. Nếu cần cuộn dài khi dữ liệu thay đổi, thử con trỏ theo khóa sắp xếp và làm mới khi sửa ngày.
- [Kịch bản trình duyệt hiện có](../../../apps/client/e2e/timeline.spec.ts) kiểm tra niêm phong và quay lại Journal. Chưa chạy kịch bản này trong lần phân tích. Cần kiểm tra riêng trạng thái thùng rác, quyền đọc và xóa vĩnh viễn trước khi mở rộng nơi hiển thị.
