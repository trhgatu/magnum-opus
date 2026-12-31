# 07 · Bằng chứng và giới hạn

[Phân tích](README.md) · [Ca nghiệm thu](acceptance.md)

## Đối chiếu hiện trạng

| Nguồn                                                                                                                                                               | Có thể khẳng định                                                                                                                                 | Giới hạn                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [Project](../../../apps/server/src/contexts/crucible/project/domain/project.aggregate.ts) và [kiểm thử vòng đời](../../../apps/server/test/project.e2e-spec.ts)     | Có thể đặt Outcome và ngày đích khi ACTIVE hoặc PAUSED. Dừng trước lúc bắt đầu không đóng kỳ nào. Chỉ cho phép xóa ở cấp aggregate khi chưa có kỳ | Ngày đích là kế hoạch. Không dựng kỳ giả cho dự án chưa bắt đầu                                      |
| [ProjectCycle](../../../apps/server/src/contexts/crucible/project/domain/project-cycle.entity.ts)                                                                   | Có lịch sử ý định, thời điểm bắt đầu, kết thúc, lý do kết thúc và ghi chú đóng kỳ                                                                 | Trạng thái COMPLETED chưa xác minh mức đạt mục tiêu. Ghi chú chung khó giải thích riêng từng lần sửa |
| [Work Item](../../../apps/server/src/contexts/crucible/project-work/domain/project-work-item.aggregate.ts) và [quy tắc bảng](../../../docs/modules/project-work.md) | Thẻ thuộc Project. Bảng cho phép chỉnh trong lúc tạm nghỉ và chỉ đọc khi đã dừng hoặc hoàn thành                                                  | Tên thẻ chứa số kỳ và thời điểm cập nhật đều không xác lập phạm vi cam kết                           |
| [Nguồn hoạt động](../../../apps/server/test/project-activity.e2e-spec.ts) và [đồng bộ](../../../apps/server/test/activity-sync.e2e-spec.ts)                         | Hai Project có thể dùng cùng nguồn. Liên kết có thể tồn tại dù lần sao chép đầu thất bại                                                          | Không cộng thẳng số liệu từng Project để tính tổng cá nhân. Cần khử trùng theo sự kiện gốc           |
| [Chụp số liệu khi đóng kỳ](../../../apps/server/src/contexts/crucible/project-activity/application/services/capture-cycle-snapshot.service.ts)                      | Tổng hợp đến mốc đóng, lưu theo ngày, múi giờ, độ phủ nguồn và mốc dữ liệu bằng createIfAbsent                                                    | Bản chụp có thể thiếu phần chưa đồng bộ. Không dùng dữ liệu hiện tại thay thế âm thầm cho lịch sử    |

## Kiểm tra trực tiếp trên domain

Tạo Project thử trong bộ nhớ, gọi start → setIntendedOutcome hai lần với nội dung khác nhau → pause → resume → complete với ghi chú → reopen. Kỳ đầu giữ hai phiên bản và ghi chú, kết thúc COMPLETED. Kỳ sau mở với lịch sử rỗng và không có ghi chú. Phép thử chỉ kiểm tra aggregate, chưa đi qua database hay giao diện.

## Quy tắc đọc đề xuất

- GitHub cho biết commit quan sát được, WakaTime cho biết thời gian lập trình ghi nhận được. Chỉ hiển thị số 0 trong phạm vi thực sự đo được. Ghi rõ nguồn chưa liên kết, lỗi hoặc mới cập nhật đến một phần kỳ.
- Với thẻ xuyên kỳ, đọc sự kiện chuyển trạng thái để trả lời thời điểm. Nếu cần biết kế hoạch, lưu riêng quan hệ thẻ với kỳ và thời điểm thêm, rút. Không điền ngược dữ liệu cũ bằng suy đoán.
- Với liên kết ghi chép, kiểm tra quyền của cả nguồn lẫn đích khi ghi và đọc. Khi bị thu hồi, bỏ cả tiêu đề lẫn trích đoạn. Không sửa lịch sử Outcome để vá một liên kết mất.
- Trước khi triển khai, xác minh định danh ổn định của từng lần sửa trên API. Kiểm tra xung đột revision trước khi gắn ghi chép. Không tra bằng nội dung hoặc vị trí hiển thị.
