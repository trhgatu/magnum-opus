# 12 · Bằng chứng và giới hạn

[Phân tích](README.md) · [Ca nghiệm thu](acceptance.md)

## Phạm vi đã có

Tại mốc 2daebbc, chưa tìm thấy module nghiệp vụ Insight hay Experiment riêng trong server, contracts hoặc Prisma. [Năng lực còn thiếu](../../domain-strategy/03-missing-capabilities.md) đề xuất bắt đầu bằng nhận xét liên kết nguồn và một lần nhìn lại. [Thứ tự ưu tiên](../../domain-strategy/08-priority-roadmap.md) yêu cầu kiểm tra truy ngược. Pilot ghi nhanh 14 ngày có mục tiêu riêng.

| Nguồn kiểm tra                                                                                                                                                                                    | Có thể dùng                                           | Giới hạn                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [Journal](../../../packages/contracts/src/journal/journal-entry.ts) và [Memory](../../../packages/contracts/src/memory/memory.ts)                                                                 | Định danh, trạng thái, revision và thời điểm          | Revision không chứa nội dung cũ hoặc lý do thay đổi                                                      |
| [Chronicle](../../../packages/contracts/src/chronicle/chronicle.ts) và [handler tháng](../../../apps/server/src/contexts/chronicle/application/queries/handlers/get-monthly-chronicle.handler.ts) | Tổng các nhóm trong tháng                             | Tổng Journal và Memory không chứa danh sách bài làm bằng chứng. Cần chọn bản ghi theo đúng tuần từ nguồn |
| [Timeline](../../../packages/contracts/src/timeline/timeline.ts)                                                                                                                                  | Loại mốc và id nguồn                                  | Chưa có revision của nguồn. Không dùng riêng occurredOn để xác định tuần ghi nhận của mọi loại sự kiện   |
| [Quyền sở hữu](../../domain-strategy/06-data-ownership.md) và [quyền riêng tư](../../living-world/08-privacy-and-ownership.md)                                                                    | Điều kiện thiết kế cho liên kết, xóa và đổi tài khoản | Phải kiểm chứng cả kết quả đến muộn, bản nháp và bản xem trước                                           |

## Phép thử cục bộ

Dùng [JournalEntry](../../../apps/server/src/contexts/reflection/journal/domain/journal-entry.aggregate.ts) và [Memory](../../../apps/server/src/contexts/reflection/memory/domain/memory.aggregate.ts) thật trong bộ nhớ, cùng nội dung giả “A”. Không ghi dữ liệu thử vào production.

| Nguồn   | Chuỗi thao tác                                                     | Revision quan sát                                              |
| ------- | ------------------------------------------------------------------ | -------------------------------------------------------------- |
| Journal | Tạo nháp, niêm phong, mở lại, niêm phong, vào thùng rác, khôi phục | Từ lần niêm phong đầu lần lượt 2, 3, 4, 5, 6. Cuối cùng SEALED |
| Memory  | Tạo, vào thùng rác, khôi phục                                      | Vào thùng rác là 2, khôi phục là 3. Cuối cùng ACTIVE           |

Nội dung vẫn là “A” sau từng bước. Vì vậy, với liên kết ghi revision 2 và Journal hiện ở revision 4, thông báo phù hợp là “Nguồn có phiên bản mới”. Không kết luận tác giả đã sửa câu chữ. Khi nguồn đang ở thùng rác, kiểm tra quyền và trạng thái trước khi trả thông tin phiên bản.

## Gợi ý triển khai khi đến V6.0

Đọc theo chủ sở hữu và danh sách id đã chọn. Khi lưu, kiểm tra nguồn còn hợp lệ và revision khớp với lúc người dùng đọc. Nếu nguồn đổi giữa lúc chọn và lưu, giữ lời đang soạn để người dùng xem lại hoặc bỏ liên kết. Dùng khóa chống trùng cho cùng nhận xét và cùng nguồn. Tra ngược theo chủ sở hữu, loại và id nguồn. Không dùng tiêu đề để ghép.

Các phép thử trên chỉ xác minh hành vi nguồn. Chưa có kiểm thử tích hợp cho Insight, lịch nhắc hay kết quả hành vi. Bảng năm buổi trong phân tích là ví dụ giả định.
