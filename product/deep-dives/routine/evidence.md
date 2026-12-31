# Routine · Vì sao một dấu có thể thay đổi hai phiên?

[Định hướng](README.md) · [Kịch bản](acceptance.md). Đối chiếu mã tại 2daebbc. Phân biệt đường ghi Forge, danh sách Today, kết quả Chronicle và vị trí trong Garden.

## Nguồn quyết định

| Thành phần | Bằng chứng từ mã                                                                                                                                                                                                                                                                                                                    | Hệ quả                                                                                                                                |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Routine    | [Aggregate](../../../apps/server/src/contexts/forge/routine/domain/routine.aggregate.ts) quản lý tên, trạng thái, danh sách có thứ tự và revision. [Handler thêm](../../../apps/server/src/contexts/forge/routine/application/commands/handlers/add-routine-habit.handler.ts) kiểm tra Habit, từ chối Habit không hoạt động và QUIT | Không thêm trùng một ID trong cùng nhóm. Đổi vị trí không chứng minh giờ hay trình tự thực tế                                         |
| Lịch sử    | [Repository](../../../apps/server/src/contexts/forge/routine/infrastructure/repositories/prisma-routine.repository.ts) mở và đóng khoảng thành viên. [Schema](../../../packages/database/prisma/schema.prisma) tách thứ tự hiện tại khỏi addedOn và removedOn                                                                       | Biết ai thuộc nhóm vào ngày nào. Không suy ra đầy đủ các lần đổi thứ tự trong quá khứ                                                 |
| Today      | [Reader](../../../apps/server/src/contexts/forge/today/infrastructure/readers/prisma-today.reader.ts) nhóm theo Routine hoạt động, sắp Habit theo order, đối chiếu check-in bằng ID. [HTTP test](../../../apps/server/test/today.e2e-spec.ts) có ca Habit dùng chung                                                                | Một dấu có thể hiện nhiều vị trí. Không cộng số ô đã đánh dấu để tính số hành vi                                                      |
| Chronicle  | [Quy tắc lịch](../../../apps/server/src/shared/domain/habit-schedule.ts) và [hàm tính phiên](../../../apps/server/src/contexts/chronicle/application/services/routine-month-summary.ts) xét hiệu lực nhóm, thành viên và lịch từng Habit                                                                                            | Ngày thêm được tính, ngày rút bị loại. Không có thành viên đến hạn thì không có phiên. Mọi thành viên đến hạn phải có dấu để phiên đủ |
| Garden     | [Quy tắc BR-GDN-008](../../ba/contexts/garden/01-ba-overview.md), [handler gán luống](../../../apps/server/src/contexts/garden/infrastructure/outbox/assign-habit-bed.handler.ts) và [writer](../../../apps/server/src/contexts/garden/infrastructure/writers/prisma-garden-ledger.writer.ts) chỉ gán khi bedId còn trống           | Luống lưu lần gán đầu. Rời nhóm hay đổi nhóm không dời cây. Không dùng bedId để xác định Routine hiện tại                             |

## Thử trực tiếp trên hàm tổng hợp

Khoảng từ 28/12/2026 đến trước 04/01/2027. A “Đọc” hằng ngày có dấu mọi ngày trừ thứ Ba. B “Đi bộ” đến hạn Hai, Tư, Sáu, có dấu Hai và Tư. Cả hai Habit luôn hoạt động. Hai nhóm được tạo ngày thứ Hai.

- Nhóm Sáng có A cả tuần, B từ thứ Hai tới trước thứ Sáu. Nhóm lưu trữ từ thứ Năm, khôi phục thứ Bảy.
- Nhóm Tối có A từ thứ Tư. Thứ Hai và Ba chưa có thành viên.

| Ngày           | Sáng    | Tối         | Dấu Habit đến hạn |
| -------------- | ------- | ----------- | ----------------- |
| Hai 28/12      | Đủ A, B | Không phiên | 2/2               |
| Ba 29/12       | Thiếu A | Không phiên | 0/1               |
| Tư 30/12       | Đủ A, B | Đủ A        | 2/2               |
| Năm 31/12      | Lưu trữ | Đủ A        | 1/1               |
| Sáu 01/01      | Lưu trữ | Đủ A        | 1/2               |
| Bảy 02/01      | Đủ A    | Đủ A        | 1/1               |
| Chủ nhật 03/01 | Đủ A    | Đủ A        | 1/1               |

Gọi trực tiếp summarizeRoutines và [summarizeHabits](../../../apps/server/src/contexts/chronicle/application/services/habit-month-summary.ts) trong mã TypeScript với dữ liệu giả. Đối chiếu tỷ lệ trả về bằng phép so sánh chính xác. Tử số và mẫu số dưới đây được đếm từ dữ liệu thử để giải thích tỷ lệ.

| Biến thể                                          | Sáng | Tối | Tất cả phiên | Tất cả lượt BUILD |
| ------------------------------------------------- | ---- | --- | ------------ | ----------------- |
| Gốc                                               | 4/5  | 5/5 | 9/10         | 8/10              |
| Đảo thứ tự thành viên Sáng                        | 4/5  | 5/5 | 9/10         | 8/10              |
| Bỏ dấu A thứ Tư khỏi dữ liệu thử                  | 3/5  | 4/5 | 7/10         | 7/10              |
| Trở về gốc, thêm B vào Tối từ Hai và rút ngày Sáu | 4/5  | 6/6 | 10/11        | 8/10              |
| Như trên nhưng rút B ngày Bảy                     | 4/5  | 5/6 | 9/11         | 8/10              |

Ngày thứ Tư một dấu A đủ cho hai nhóm. Xóa dấu đó trong dữ liệu đầu vào làm mất hai phiên đủ nhưng chỉ mất một lượt BUILD. Hai hàng cuối khác đúng ngày rút B. Rút vào thứ Sáu thì B không còn là thành viên trong ngày đó. Tỷ lệ chung là tổng phiên đủ chia tổng phiên có việc, không lấy trung bình tỷ lệ hai nhóm.

Thử riêng nhóm trống trả completionRate bằng 0. Chỉ có tỷ lệ không phân biệt được “không có phiên” với “có phiên nhưng chưa đủ dấu”. Đề xuất trả thêm hai số đếm khi thiết kế tuần. Các phép thử trên không gọi API, không sửa dữ liệu thật và không chứng minh người dùng được hoàn tác một ngày trong quá khứ.

## Còn mở

Đối chiếu thứ tự xử lý khi thêm rất nhanh vào nhiều Routine với quy tắc luống đầu tiên. Kiểm tra tên luống khi đổi tên Routine. Xác định cách hiển thị ngày thêm rồi rút cùng ngày, đặc biệt khi người dùng đã check-in trước lúc rút. Chưa có căn cứ coi các tình huống này là lỗi production.
