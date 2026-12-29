# Habit · Một hành vi qua năm đường đọc

[Tuần mẫu](README.md) · [Nghiệm thu](acceptance.md). Các kết luận mô tả mã tại mốc kiểm kê, chưa xác nhận tất cả tình huống trên production.

## Dữ liệu gốc

- [Habit](../../../apps/server/src/contexts/forge/habit/domain/habit.aggregate.ts) quản lý nhịp, vòng đời và phiên bản. Khi đưa vào thùng rác, Habit lưu trạng thái trước đó. Nếu đang hoạt động thì ghi thêm chuyển tiếp lưu trữ. Khôi phục từ thùng rác trả về trạng thái cũ. Không mặc định rằng mọi Habit được lấy lại đều hoạt động.
- [Schema](../../../packages/database/prisma/schema.prisma) giới hạn một HabitCheckIn cho một Habit và ngày. [Check-in](../../../apps/server/src/contexts/forge/habit-check-in/application/commands/handlers/check-in-habit.handler.ts) dùng createIfAbsent. [Ngữ cảnh](../../../apps/server/src/contexts/forge/habit-check-in/application/services/habit-check-in-context.service.ts) lấy ngày tài khoản theo đồng hồ máy chủ, kiểm tra chủ, trạng thái và loại BUILD. [Hoàn tác](../../../apps/server/src/contexts/forge/habit-check-in/application/commands/handlers/undo-habit-check-in.handler.ts) dùng ngày hiện tại. Ngày ghi dấu không cho biết giờ thực hiện thật.
- [Ghi nhận tái diễn](../../../apps/server/src/contexts/forge/habit-relapse/application/commands/handlers/log-relapse.handler.ts) áp dụng cho QUIT đang hoạt động. HabitRelapse lưu thời điểm và không có khóa duy nhất theo ngày như check-in. Hai lần cùng ngày có thể có cùng số ngày kể từ mốc cuối. Cần kiểm tra riêng việc gửi lại khi mất phản hồi.

## Các nơi diễn giải

| Nơi đọc                                                                                                    | Quy tắc hiện có                                                                                                                                                              | Khi tổng hợp tuần                                                                                                 |
| ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [Today](../../../apps/server/src/contexts/forge/today/infrastructure/readers/prisma-today.reader.ts)       | Chọn Habit ACTIVE theo DAILY hoặc WEEKLY khớp ngày, ghép dấu theo ID                                                                                                         | Không dùng danh sách hôm nay để tái tạo ngày cũ. Đếm một lần dù xuất hiện ở hai nhóm                              |
| [Lịch hiệu lực](../../../apps/server/src/shared/domain/habit-schedule.ts)                                  | Chỉ BUILD đang có hiệu lực. Chọn phiên bản từ effectiveFrom, loại ngày effectiveTo. Xét ngày tạo, chuyển tiếp và thứ ISO                                                     | Đối chiếu từng ngày lịch, không áp lịch mới cho toàn bộ quá khứ                                                   |
| [Chronicle Habit](../../../apps/server/src/contexts/chronicle/application/services/habit-month-summary.ts) | Tổng dấu đúng lịch chia tổng lượt đến hạn. Bỏ qua ngày ngoài lịch khi tính chuỗi. Chuỗi cục bộ bắt đầu lại từ đầu khoảng. Ít nhất 7 lượt đến hạn mới xét chỉ số đều đặn nhất | Không dùng ngưỡng tháng để ưu tiên lịch hằng ngày trong tuần. Giá trị 0 có thể do không có lượt hoặc không có dấu |
| [Routine](../../../apps/server/src/contexts/chronicle/application/services/routine-month-summary.ts)       | Chỉ có phiên nếu Routine hoạt động và ít nhất một thành viên đến hạn. Tất cả thành viên đến hạn phải có dấu                                                                  | Đếm theo cặp Routine và ngày. Tách mẫu số phiên khỏi số lượt Habit                                                |
| [Garden](../../../apps/server/test/garden.e2e-spec.ts)                                                     | Dấu chăm, hoàn tác, đổi lịch, thời gian nghỉ và xóa có tác động riêng sau xử lý sự kiện                                                                                      | So cùng ID và kỳ, đợi đồng bộ. Không suy ngược số check-in từ kích thước cây                                      |

## Kiểm tra cục bộ ngày 29/12/2026

Đã gọi trực tiếp summarizeHabits và summarizeRoutines bằng dữ liệu giả của [tuần mẫu](README.md), cả khi có và không có dấu ngoài lịch ngày 31/12. Hai lượt cùng trả tỷ lệ tương ứng 2/3, 6/7, 8/10 và 5/7. Hai biến thể QUIT trả 4 và 1 ngày. Phép thử này không đi qua API, database hoặc Garden.

[eachDay](../../../apps/server/src/shared/domain/calendar-day.ts) loại cận cuối. Để tính hết Chủ nhật 03/01, truyền from = 2026-12-28 và to = 2027-01-04. Lượt thử đầu truyền nhầm to = 2027-01-03 đã bỏ mất Chủ nhật, cho 7/9 lượt, 4/6 phiên và QUIT còn hoạt động chỉ có 3 ngày. Dùng ca này để kiểm tra bước chuyển từ ngày cuối hiển thị sang cận cuối truy vấn.

## Điều cần xác minh ở V5.9.2

1. **Ngoài lịch.** Đường ghi khảo sát không kiểm tra thứ đến hạn tại bước xác định ngày, trong khi Today lọc theo lịch và Chronicle bỏ qua ngày không đến hạn. Kiểm tra bằng dữ liệu thử cả giao diện, kết quả lưu, lịch sử và cây trước khi gọi đây là lỗi. Chốt việc cho phép ghi ngoài lịch riêng với quy tắc tính tỷ lệ.
2. **Số 0.** Hàm tổng hợp tháng trả 0 khi không có lượt đến hạn. Weekly Reflection cần cả tử số và mẫu số hoặc quyền đọc tập ngày tương đương. Không thể phân biệt hai trường hợp chỉ bằng tỷ lệ tháng.
3. **Mốc QUIT.** [Reader lịch sử](../../../apps/server/src/contexts/chronicle/infrastructure/readers/prisma-habit-history.reader.ts) đổi thời điểm tái diễn sang ngày theo múi giờ kỳ và loại ngày trước mốc bắt đầu. Hàm tổng hợp chọn ngày hoạt động cuối trong kỳ, tìm lần gần nhất tới ngày đó, nếu thiếu dùng ngày bắt đầu. Phép trừ ngày lịch có thể gồm cả khoảng nghỉ giữa hai mốc. Không gắn nhãn “số ngày thực hành liên tục”.
4. **Quyền và lịch sử.** So trạng thái hiện tại, tháng đã chốt và cảnh quá khứ sau khi xóa. Có [handler Chronicle](../../../apps/server/src/contexts/chronicle/infrastructure/outbox/forget-deleted-habit.handler.ts) xử lý xóa, vẫn cần kiểm tra đầu ra thực tế. Khi chỉ đổi tên, phân biệt tên hiện tại với tên tại ngày xem.

Các phép thử có sẵn gồm [HTTP Habit](../../../apps/server/test/habit.e2e-spec.ts), [tổng hợp Habit](../../../apps/server/src/contexts/chronicle/application/services/habit-month-summary.spec.ts) và [phiên Routine](../../../apps/server/src/contexts/chronicle/application/services/routine-month-summary.spec.ts). Sự hiện diện của kịch bản E2E không đồng nghĩa đã chạy lại trong đợt này.
