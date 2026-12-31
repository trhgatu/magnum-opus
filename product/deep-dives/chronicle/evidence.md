# 11 · Bằng chứng và phép thử

[Phân tích](README.md) · [Ca nghiệm thu](acceptance.md) · [Hợp đồng phản hồi](../../../packages/contracts/src/chronicle/chronicle.ts)

## Sáu nhóm đang đo gì?

Đối chiếu [các reader](../../../apps/server/src/contexts/chronicle/infrastructure/readers) và [giao diện tổng quan](../../../apps/client/features/chronicle/components/chronicle-overview.tsx).

| Nhóm                                                                                                 | Quy tắc đọc hiện tại                                                                                                                                  | Giới hạn diễn giải                                                                                   |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [Habit](../../../apps/server/src/contexts/chronicle/application/services/habit-month-summary.ts)     | BUILD lấy tổng lần hoàn thành theo lịch chia tổng lần đến hạn. Habit cần ít nhất bảy lần đến hạn để xét đều đặn nhất. Có chuỗi và thống kê QUIT riêng | Không có lần đến hạn cũng trả tỷ lệ 0. Giữ ngưỡng bảy khi chuyển sang tuần sẽ loại nhiều lịch thưa   |
| [Routine](../../../apps/server/src/contexts/chronicle/application/services/routine-month-summary.ts) | Một Routine trong một ngày có thành viên đến hạn tạo một phiên. Cần đủ mọi Habit đến hạn để phiên hoàn thành                                          | Một check-in có thể góp vào hai phiên. Không có phiên và không hoàn thành phiên nào đều có thể trả 0 |
| Project                                                                                              | Đếm Project riêng biệt từng ACTIVE lúc đầu kỳ hoặc chuyển sang ACTIVE trong kỳ. COMPLETED và STOPPED đếm theo tập riêng                               | Một dự án có thể thuộc nhiều tập. Cộng ba số sẽ đếm trùng                                            |
| Journal                                                                                              | Đếm trang đang SEALED khi tính, theo createdAt trong kỳ                                                                                               | Không phải số lần niêm phong trong kỳ                                                                |
| Mood                                                                                                 | Đếm nhãn gắn với các trang đủ điều kiện trên. Khi đồng hạng, giữ nhãn gặp đầu tiên theo thứ tự ngày tạo trang rồi id Mood                             | Nhãn xuất hiện nhiều nhất không đại diện mọi ngày. Nếu hòa, nên hiện đồng hạng                       |
| Memory                                                                                               | Đếm Memory đang ACTIVE khi tính, theo createdAt                                                                                                       | Ký ức về năm 2018 vừa thêm hôm nay được tính vào tháng lưu                                           |

## Bản tổng kết được tạo khi nào?

[Handler tháng](../../../apps/server/src/contexts/chronicle/application/queries/handlers/get-monthly-chronicle.handler.ts) từ chối tháng tương lai. Tháng hiện tại tính trực tiếp, các reader chạy qua Promise.all nên một lỗi có thể làm hỏng cả lần đọc. Với tháng đã qua, handler tìm snapshot, nếu thiếu thì tính và tạo hoặc lấy bản đã tồn tại. Không có bước tự chốt lúc giao tháng trong luồng này.

Phần bổ sung hoặc tính lại dùng múi giờ của snapshot. Phần cùng phiên bản được dùng lại. Phiên bản cũ có thể được nâng cấp hoặc tính lại từ lịch sử khi reader hỗ trợ. [Xóa tên Habit](../../../apps/server/src/contexts/chronicle/application/services/forget-deleted-habit.service.ts) là ví dụ snapshot vẫn cần xử lý quyền riêng tư. computedAt trả về của tháng đã lưu là thời điểm của snapshot, chưa nói hết tuổi của từng phần.

## Tái hiện giao năm trong bộ nhớ

Dùng GetMonthlyChronicleHandler, PrismaJournalChronicleReader và [ChroniclePeriod](../../../apps/server/src/contexts/chronicle/domain/value-objects/chronicle-period.value-object.ts) thật. Thay đồng hồ, kho snapshot và phép đếm Prisma bằng dữ liệu giả có kiểm tra trạng thái cùng ranh giới createdAt. Chỉ đăng ký reader Journal. Không ghi database.

- Asia/Bangkok, đồng hồ 08 giờ ngày 01/01/2027. Trang duy nhất tạo 23 giờ 55 ngày 31/12/2026. Mốc phân tháng là 17 giờ UTC ngày 31/12. Kỳ trước loại trừ mốc này, kỳ sau tính từ mốc này.
- Lượt A mở tháng 12 khi trang chưa niêm phong, nhận 0. Đổi trang sang SEALED rồi mở lại tháng 12 vẫn nhận 0. Tháng 1 cũng trả 0 vì ngày tạo ở tháng 12.
- Lượt B bắt đầu với kho snapshot rỗng và trang đã SEALED. Mở tháng 12 lần đầu nhận 1.

Chênh lệch phù hợp với quy tắc lưu hiện tại. Chưa thể kết luận sai dữ liệu production. Cần thống nhất muốn trả lời câu hỏi về ngày tạo, ngày niêm phong hay dữ liệu đã thấy ở lần đọc trước.

## Tuần đề xuất

Khoảng 28/12/2026 đến hết 03/01/2027 tại Bangkok tương ứng từ 17 giờ UTC ngày 27/12 đến trước 17 giờ UTC ngày 03/01. Đọc trực tiếp theo khoảng này cho sự kiện có giờ. Với ngày lịch của Habit và Routine, dùng bảy ngày địa phương, xét lịch, vòng đời và thành viên có hiệu lực từng ngày. Tính đến hết ngày hiện tại như cách countableDays đang dùng cho tháng và ghi rõ hôm nay còn đang diễn ra.

Không gọi hai truy vấn tổng kết tháng để dựng tuần. Ngoài việc mất chi tiết, lần đọc có thể tạo snapshot tháng trước. [Server E2E](../../../apps/server/test/chronicle.e2e-spec.ts) và [client E2E](../../../apps/client/e2e/chronicle.spec.ts) là tài liệu đối chiếu, chưa chạy trong lần phân tích này.
