# Hai luồng cần chốt trước V6.0

[Quyết định](README.md) · [Kiểm chứng](verification.md)

## 1. Weekly Reflection và Insight

Đề xuất đọc tuần trong Chronicle. Dùng ngày thứ Hai và múi giờ tài khoản để tạo hai mốc nửa đêm địa phương, lấy từ mốc đầu đến trước thứ Hai kế tiếp. Tính từng biên riêng. Tuần đang diễn ra cần ghi rõ ngày đang xem. Không lấy giờ trình duyệt thay múi giờ tài khoản.

| Nguồn            | Mốc và điều kiện mặc định                                                                 | Rủi ro                                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Journal          | createdAt trong tuần, hiện SEALED và cùng owner                                           | Niêm phong tuần sau vẫn là bài viết trong tuần trước. Ghi rõ ngày tạo và trạng thái hiện tại |
| Memory           | createdAt trong tuần, hiện ACTIVE và cùng owner                                           | occurredOn là ngày trải nghiệm với độ chính xác riêng. Mở lại đèn không tạo ký ức mới        |
| Mood             | Nếu bổ sung thì theo trang hợp lệ, giữ phân bố                                            | Không kết luận tâm trạng cả tuần từ một nhãn                                                 |
| Habit và Routine | Nếu bổ sung thì theo ngày lịch, lịch có hiệu lực và khoảng thành viên, loại ngày chưa tới | Giữ tử số, mẫu số. Không có lịch khác hoàn thành 0 lần                                       |

[Truy vấn tháng](../../apps/server/src/contexts/chronicle/application/queries/handlers/get-monthly-chronicle.handler.ts) có thể tạo snapshot khi đọc. Truy vấn tuần đi trực tiếp qua reader của từng nguồn. Mỗi phần có trạng thái tải riêng, con trỏ riêng theo ngày tạo và id. Lọc quyền trước phân trang và tính tổng. Từ chối phiên không hợp lệ cho toàn yêu cầu. Nguồn tạm lỗi vẫn cho đọc phần còn lại và giữ lời đang soạn.

### Ghi và đọc hai chiều

Đề xuất hai bảng nối InsightJournalSource và InsightMemorySource. Khóa duy nhất theo Insight và nguồn trong từng bảng, chỉ mục ngược theo nguồn và Insight. Lưu revision đã xem và thời điểm gắn. Khóa ngoại cụ thể hỗ trợ dọn liên kết khi xóa hẳn. Kiểm tra owner ở cả hai đầu, đánh giá khóa ghép theo schema trước migration. Tránh lưu bản sao tiêu đề, trích đoạn hoặc bản ghi ngược thứ hai.

1. Lấy owner từ phiên. Khử trùng theo loại và id. Khi tạo cần ít nhất một nguồn. Lúc lưu khóa các nguồn theo thứ tự nhất quán trong giao dịch, đọc lại trạng thái và revision. Kiểm tra revision của chính Insight khi sửa. Nếu xung đột, rollback cả lần ghi, giữ lời đang soạn trong phiên hiện tại.
2. Khi mở Insight, lấy các liên kết khả dụng và dữ liệu nguồn theo lô. Mục tiêu chi phí một truy vấn lấy nhận xét và liên kết, tối đa hai truy vấn bổ sung cho hai loại nguồn mỗi trang. Tra ngược dự kiến một truy vấn nối theo nguồn đã kiểm quyền, thêm một nếu cần tổng. Đây là mục tiêu thiết kế. Kiểm tra SQL thực tế, số lượt và kế hoạch truy vấn với 1, 10, 100 liên kết trước khi chốt.
3. Cùng điều kiện hiển thị áp dụng cho liên kết, danh sách ngược, tổng và xem trước. Hủy dữ liệu đang tải khi đổi phiên. Kiểm tra lại quyền khi đi từ danh sách đến nguồn.

| Tình trạng                                | Hành vi                                                                                  |
| ----------------------------------------- | ---------------------------------------------------------------------------------------- |
| Nguồn có phiên bản mới                    | Báo phiên bản mới, không kết luận câu chữ đã sửa. Chỉ cập nhật dấu đã xem khi xác nhận   |
| Mở lại nháp, vào thùng rác hoặc mất quyền | Không hiện tên, trích đoạn, đường dẫn hay số lượng suy ra. Đọc lại quyền khi phục hồi    |
| Xóa vĩnh viễn hoặc gỡ liên kết            | Dọn liên kết và cache liên quan. Giữ lời Insight dù hết nguồn. Xóa Insight không xóa bài |
| Lỗi mạng                                  | Cho thử lại. Không tự gỡ nguồn                                                           |
| Tài khoản khác                            | Không tiết lộ sự tồn tại. Không tin owner từ client                                      |

## 2. Ghi dấu, hoàn tác và đọc lịch sử cây

```text
Today / Habit
  → Forge xác nhận owner và ngày
  → transaction PostgreSQL [HabitCheckIn + OutboxEvent]
  → publisher theo aggregateId = habitId
  → handler Garden theo eventId
  → GardenEntry theo ngày nghiệp vụ
  → gardenWeeks → weedsAfter → GardenView → bảng tuần
```

[Repository](../../apps/server/src/contexts/forge/habit-check-in/infrastructure/repositories/prisma-habit-check-in.repository.ts) tạo dấu và sự kiện cùng giao dịch. Nếu trùng, tìm lại dấu theo Habit, owner và ngày. Hoàn tác xóa đúng dòng, chỉ ghi sự kiện nếu có dòng bị xóa. [Hai sự kiện](../../apps/server/src/contexts/forge/habit-check-in/infrastructure/outbox/habit-check-in.outbox.ts) cùng khóa Habit. [Publisher](../../apps/server/src/infrastructure/event-bus/outbox/outbox-publisher.service.ts) chặn sự kiện sau khi còn sự kiện trước chưa PUBLISHED cùng aggregate, kể cả FAILED. Không suy ra thứ tự giữa các aggregate.

[Writer](../../apps/server/src/contexts/garden/infrastructure/writers/prisma-garden-ledger.writer.ts) dùng sourceEventId duy nhất. Giao lại cùng id không thêm dòng. [Hàm tuần](../../apps/server/src/contexts/garden/domain/garden-week.ts) tính TENDED trừ UNTENDED từng ngày. Một ngày còn dấu khi số dư dương. Ghi lại sau hoàn tác có sự kiện mới hợp lệ. Một tuần CARED không chứng minh đủ mọi ngày đến hạn.

**Khi lệch dữ liệu.** Xác nhận trạng thái cuối ở Forge trước. So owner, habitId, ngày và eventId với Outbox và ledger. Nếu chờ xử lý, hiển thị đang đồng bộ khi có bằng chứng, giới hạn số lần đọc lại. Nếu FAILED, sửa nguyên nhân và kiểm tra giao lại đúng id trong môi trường thử. Nếu không còn subject, xác minh Habit đã bị xóa hay thiếu sự kiện gieo trước khi phục hồi. Không tự gieo lại cây đã xóa, không đổi trạng thái Outbox thủ công để bỏ qua lỗi. Nếu sự kiện cũ đã dọn và lịch sử thiếu, báo thiếu bằng chứng thay vì tự dựng lịch sử.

**Đường đọc.** [Garden](../../packages/contracts/src/garden/garden.ts) đã có id cây, subjectId, simVersion, plantedOn, tên và weeks. Trường today có thể là ngày at đang xem. Dùng cùng payload cho cảnh và danh sách. Khi mở chi tiết BUILD, [API check-in](../../apps/server/src/contexts/forge/habit-check-in/application/queries/handlers/get-habit-check-ins.handler.ts) nhận from và to bao gồm hai đầu, tối đa 366 ngày. Tải tuần được chọn, cắt theo ngày gieo và ngày xem. Không tải 261 tuần khi mở cảnh. Không áp cách đếm BUILD cho QUIT.

**Điều khiển.** Giữ id, ngày và phần tử cần trả tiêu điểm ngoài canvas. Một vòng vẽ, chỉ một nguồn điều khiển camera. Quan sát → đi bộ → dừng đọc → chủ động tiếp tục. Nhả phím và chuột khi blur, Esc, mất pointer lock. Chuyển ngày hoặc đổi bố cục cần kiểm tra lại cây và vị trí an toàn. Nếu mất WebGL, giữ danh sách và bảng tuần. Không phát sự kiện nghiệp vụ khi chỉ di chuyển.
