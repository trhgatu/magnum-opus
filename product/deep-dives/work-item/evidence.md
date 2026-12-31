# 08 · Bằng chứng và giới hạn

[Phân tích](README.md) · [Ca nghiệm thu](acceptance.md) · [Thiết kế kỹ thuật](../../../docs/modules/project-work.md)

## Các đường đi hợp lệ

Đối chiếu [ProjectWorkItem](../../../apps/server/src/contexts/crucible/project-work/domain/project-work-item.aggregate.ts). Thẻ mới bắt đầu ở TODO, có chủ sở hữu và Project. Không có cycleId trong aggregate.

| Hiện tại    | Có thể chuyển sang            |
| ----------- | ----------------------------- |
| TODO        | IN_PROGRESS, CANCELED         |
| IN_PROGRESS | TODO, BLOCKED, DONE, CANCELED |
| BLOCKED     | TODO, IN_PROGRESS, CANCELED   |
| DONE        | IN_PROGRESS                   |
| CANCELED    | TODO                          |

Lý do chờ là tùy chọn. Rời BLOCKED xóa lý do hiện tại. Gửi lý do khác null cho trạng thái khác BLOCKED bị từ chối. Sửa nội dung hoặc lý do có thể tăng revision mà không có chuyển trạng thái.

## Phép thử trong bộ nhớ

Tạo một thẻ bằng aggregate rồi gọi changeStatus theo thứ tự sau. Không ghi dữ liệu mẫu vào production.

| Thao tác      | Revision sau thao tác | Đổi trạng thái | Lý do hiện tại |
| ------------- | --------------------: | -------------- | -------------- |
| IN_PROGRESS   |                     2 | Có             | Trống          |
| BLOCKED với A |                     3 | Có             | A              |
| BLOCKED với B |                     4 | Không          | B              |
| IN_PROGRESS   |                     5 | Có             | Trống          |
| DONE          |                     6 | Có             | Trống          |
| IN_PROGRESS   |                     7 | Có             | Trống          |
| DONE          |                     8 | Có             | Trống          |

Kết quả gồm bảy lần sửa, sáu lần đổi trạng thái, hai lần vào DONE và một thẻ đang DONE. Phép thử không xác minh lưu trữ hoặc giao diện.

## Những gì có thể truy vấn

- [Repository Prisma](../../../apps/server/src/contexts/crucible/project-work/infrastructure/repositories/prisma-project-work-item.repository.ts) kiểm tra Project, owner và thẻ. Lịch sử trả id, fromStatus, toStatus, occurredAt theo trang. Đổi A sang B khi vẫn BLOCKED không tạo lần chuyển mới. Không thể lấy lại A hoặc B chỉ từ phản hồi lịch sử. Thứ tự id khi trùng thời điểm cho kết quả ổn định nhưng không chứng minh thứ tự nghiệp vụ.
- Thẻ và backlog dùng revision riêng. Khi thẻ rời hoặc gia nhập TODO, thành phần backlog thay đổi. Khi quay về TODO, thẻ được thêm cuối. Vị trí hiện tại không cho biết thứ tự của một tuần trước.
- [Kiểm thử giao diện](../../../apps/client/features/project-work/components/project-work-items.test.tsx) bao gồm kéo thả, sửa nội dung và trường hợp nội dung lưu được nhưng lý do chờ lỗi. Khi thử lại phải dùng revision mới và cho biết phần nào còn chưa lưu.
- [Kịch bản hai tab](../../../apps/client/e2e/project-work.spec.ts) kiểm tra giữ bản nháp khi có xung đột. Đây là đối chiếu mã kiểm thử, chưa chạy trình duyệt trong lần phân tích này.

## Giới hạn khi tổng kết

Một thẻ IN_PROGRESS có thể đang chờ phản hồi ngoài hệ thống. Lịch sử không có BLOCKED chỉ cho biết chưa ghi nhận trạng thái đó. Cần hỏi người dùng về cách dùng trước khi thiết kế thêm tự động hóa. Với lịch sử nhập lại, mốc ghi nhận có thể khác ngày thực hiện thực tế.
