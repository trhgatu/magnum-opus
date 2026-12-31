# 09 · Bằng chứng và giới hạn

[Phân tích](README.md) · [Ca nghiệm thu](acceptance.md)

## Hai lớp của Today

[Forge Today](../../../apps/server/src/contexts/forge/today/application/queries/handlers/get-today.handler.ts) cung cấp lịch theo tài khoản. [Trang Today](https://github.com/trhgatu/magnum-opus/blob/2daebbc/apps/client/app/%28protected%29/today/page.tsx) ghép lịch với Habit Overview, Project, Activity, Journal, Memory và On This Day. Phạm vi của API lịch hẹp hơn nội dung toàn trang.

| Đường đọc                                                                                                                                               | Hành vi quan sát trong mã                                                                                                      | Giới hạn cần giữ rõ                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| [Kế hoạch](../../../apps/client/features/today/lib/today-plan.ts)                                                                                       | Duyệt Routine trước Habit riêng, khử trùng theo id. Ghi dấu BUILD ngoài lịch được thêm vào. Mỗi Routine vẫn tính đủ thành viên | Tổng dòng nhìn thấy có thể nhỏ hơn tổng số bước. Habit làm thêm có thể tăng tổng trong lời chào |
| [Tiến độ](../../../apps/client/features/today/components/today-rhythm.tsx)                                                                              | Dùng ngày và múi giờ của overview cho ngữ cảnh ghi dấu                                                                         | Hai phản hồi đúng ngày vẫn có thể lệch danh sách khi lịch thay đổi giữa hai lần đọc             |
| [Nhóm QUIT](../../../apps/client/features/today/lib/today-plan.ts)                                                                                      | Nêu tối đa ba Habit, ưu tiên dấu MISSED hôm nay rồi chuỗi ngắn và tên                                                          | Quy tắc sắp xếp không đo ý muốn xem hay mức độ cần hỗ trợ                                       |
| [Chọn Project](../../../apps/server/src/contexts/crucible/project/application/services/focus-project.ts)                                                | Ưu tiên lastActivityAt gần nhất, sau đó ngày bắt đầu Cycle mới nhất                                                            | Không đọc ưu tiên Work Item của ngày. Dự án không có hoạt động đo được có thể đứng sau          |
| [Reflection](../../../apps/client/features/today/components/today-reflection.tsx) và [ngày tạo](../../../apps/client/features/today/lib/today-focus.ts) | Xét trang mới nhất theo ngày tạo ở múi giờ tài khoản. On This Day có nội dung sẽ thay ký ức gần nhất                           | Sửa trang cũ hôm nay khác tạo trang mới. Lỗi nguồn không chứng minh chưa từng viết              |

## Khi qua ngày hoặc lỗi nguồn

- Trang tính ngày theo múi giờ tài khoản. loadDay đọc lịch và overview song song, thử lại một lần khi lệch ngày hoặc múi giờ so với mốc trang. Nếu cặp vẫn lệch, trả trạng thái chưa tải được. Mốc ngày cố định trong lần render nên đọc lại chưa chắc đã chuyển sang ngày mới.
- [TodayResume](../../../apps/client/features/today/components/today-resume.tsx) làm mới khi tab hiện lại. Không có bộ hẹn giờ nửa đêm trong component này. Cần kiểm tra riêng tab luôn mở và trường hợp đổi múi giờ lúc đang soạn.
- Tóm tắt, nhóm QUIT và nhịp dùng chung dữ liệu. Khi cặp đọc lỗi, nhịp báo lỗi và nhóm QUIT ẩn. Project và Reflection có luồng tải riêng. Tất cả vẫn cần lấy được tài khoản ban đầu.
- [Playwright](../../../apps/client/today-browser/today.spec.ts) dùng API giả lập, bao gồm chia sẻ check-in, hoàn tác khi lỗi, mất phản hồi và lịch cũ. [Server E2E](../../../apps/server/test/today.e2e-spec.ts) mô tả xác thực, ngày nghiệp vụ và cách ly chủ sở hữu. Chưa chạy bộ server E2E trong lần phân tích này.

## Đếm thử bằng dữ liệu giả

Routine sáng gồm đọc và đi bộ. Routine tối gồm đọc và viết. Đã đọc một lần, chưa đi bộ và chưa viết. Mỗi Routine đạt 1/2. Toàn ngày có ba Habit theo lịch, đã làm một, còn hai. Nếu bơi thêm vào ngày nghỉ của môn bơi, danh sách có bốn dòng, hai đã ghi dấu. Cách diễn đạt đề xuất là “1/3 theo lịch · 1 làm thêm”. Giữ nguyên số việc còn lại.
