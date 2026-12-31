# 13 · Bằng chứng và giới hạn

[Phân tích](README.md) · [Ca nghiệm thu](acceptance.md) · [Quy tắc Personal Graph](../../domain-strategy/05-personal-graph.md)

## Đọc đường Journal và Memory

| Vị trí                                                                                                                                                                                                                            | Hành vi đối chiếu được                                                                                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Schema Prisma](../../../packages/database/prisma/schema.prisma)                                                                                                                                                                  | Mood có journalEntryId duy nhất và quan hệ Cascade. Memory có sourceJournalEntryId tùy chọn, chỉ mục và SetNull khi xóa hẳn Journal. Khóa ngoại này chỉ tham chiếu id. Cần kiểm tra owner trong luồng nghiệp vụ |
| [Tạo Memory](../../../apps/server/src/contexts/reflection/memory/application/commands/handlers/create-memory.handler.ts)                                                                                                          | Nếu có nguồn, gọi getStatusForOwner trước khi tạo. Từ chối NOT_FOUND và TRASHED. Việc kiểm tra trước ghi chưa chứng minh xử lý được thay đổi đồng thời                                                          |
| [Danh sách Journal](../../../apps/server/src/contexts/reflection/journal/infrastructure/readers/prisma-journal-list.reader.ts)                                                                                                    | extrasFor đọc Mood theo chủ sở hữu và gom số Memory ACTIVE theo sourceJournalEntryId cho cả lô. Không cần một truy vấn đếm cho từng trang                                                                       |
| [Trang Journal](https://github.com/trhgatu/magnum-opus/blob/2daebbc/apps/client/app/%28protected%29/journal/%5Bid%5D/page.tsx) và [danh sách ký ức](../../../apps/client/features/journal/components/journal-linked-memories.tsx) | Trang yêu cầu tối đa sáu Memory theo nguồn, sắp theo occurredOn giảm dần. Component hiển thị phần dư bằng văn bản. Chưa có đường xem phần dư ngay tại đó                                                        |
| [Server E2E Memory](../../../apps/server/test/memory.e2e-spec.ts)                                                                                                                                                                 | Có kịch bản từ chối nguồn chủ khác và giữ Memory sau khi xóa trang gốc. Chưa chạy server E2E trong lần phân tích này                                                                                            |

## Phép thử cục bộ

Dùng CreateMemoryHandler và CreateMemoryCommand thật. Thay reader trạng thái cùng repository bằng đối tượng trong bộ nhớ. Gọi bốn lần độc lập với nội dung giả.

| Đầu vào          | Số lần tra nguồn | Số lần gọi ghi | Kết quả                              |
| ---------------- | ---------------: | -------------: | ------------------------------------ |
| AVAILABLE        |                1 |              1 | Tạo được                             |
| TRASHED          |                1 |              0 | InvalidMemorySourceJournalException  |
| NOT_FOUND        |                1 |              0 | MemorySourceJournalNotFoundException |
| Không chọn nguồn |                0 |              1 | Tạo Memory độc lập                   |

Phép thử xác minh nhánh xử lý trong handler. Không chứng minh cách reader phân quyền ở database, tính nguyên tử khi có hai thao tác đồng thời hay hành vi trình duyệt. Điều kiện có ít nhất một nguồn khi tạo Insight là đề xuất riêng.

## Khác biệt giữa các loại liên kết

Trong schema, RoutineHabit lưu thành viên hiện tại và thứ tự. RoutineHabitMembership giữ khoảng thời gian tham gia. ProjectWorkItem tham chiếu backlog theo projectId cùng ownerId. [Timeline reader](../../../apps/server/src/contexts/reflection/timeline/infrastructure/readers/prisma-timeline.reader.ts) tra tiêu đề nguồn theo lô và đánh dấu sourceExists. Chỉ kiểm tra tồn tại chưa đủ cho các mục trong thùng rác.

Các mô hình trên có quy tắc khác nhau khi gỡ hoặc xóa. [Quyền sở hữu](../../domain-strategy/06-data-ownership.md) và [quyền riêng tư](../../living-world/08-privacy-and-ownership.md) là cơ sở thiết kế. Chưa có bằng chứng rằng mọi đường đọc, chỉ mục hay bản sao hiện tại đều thực thi đủ các quy tắc đề xuất.
