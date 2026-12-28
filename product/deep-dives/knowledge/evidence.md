# Knowledge · Đọc lại một quyết định của Garden

[Tổng quan](README.md) · Mốc kiểm kê [4dbad82](https://github.com/trhgatu/magnum-opus/commit/4dbad82). Đây là phân tích từ mã và kết quả đã lưu trong dự án, chưa phải thử nghiệm sử dụng kéo dài một tuần.

## Điểm tựa hiện có

| Thành phần                                                                                                              | Dùng được ngay                                                    | Giới hạn cho hành trình học                                                          |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [Journal](../journal/README.md)                                                                                         | Ghi nhanh, viết dài, tìm lại nội dung                             | Revision phát hiện sửa đồng thời, không tái dựng nguyên văn mọi phiên bản            |
| [Memory](../../features/memory.md)                                                                                      | Lưu câu chuyện độc lập dẫn về bài gốc                             | Mối quan hệ cố định với bài nguồn chưa biểu diễn nhiều nguồn ủng hộ và phản biện     |
| [Search](../../../apps/client/features/search/model.ts) và [đường đọc](../../../apps/client/features/search/actions.ts) | Tìm trong Journal và Memory                                       | Không tự tìm nội dung Work Item hoặc lần theo liên kết tri thức                      |
| [Project Work](../../../docs/modules/project-work.md)                                                                   | Giữ mô tả việc, tiến độ và lịch sử chuyển trạng thái              | Một liên kết chép vào mô tả không tự tạo đường tra ngược hay chốt phiên bản kết luận |
| [Storage](../../../apps/server/src/contexts/storage/presentation/controllers/storage.controller.ts)                     | Có đường tải ảnh lên                                              | Chưa có nghiệp vụ quản lý sách, ấn bản, trích đoạn và quyền dùng lại tệp             |
| [Schema](../../../packages/database/prisma/schema.prisma) và [danh mục API](../../baseline-inventory.md)                | Có bản ghi riêng cho Journal, Memory, Project, Cycle và Work Item | Chưa thấy thực thể Knowledge hoặc API chuyên quản lý nguồn và các lần áp dụng        |

## Phiếu mẫu K-Garden-01

**Câu hỏi.** Có đủ căn cứ để khẳng định giảm chi tiết cành xa giúp người dùng thấy chuyển động mượt hơn không?

**Nguồn.** [Bảng Distant twig comparison](../../../docs/modules/garden-performance.md#distant-twig-comparison), [bản tại thời điểm thay đổi](https://github.com/trhgatu/magnum-opus/blob/416df33/docs/modules/garden-performance.md#distant-twig-comparison), [commit 416df33](https://github.com/trhgatu/magnum-opus/commit/416df33) và [cách lấy mẫu](../../../apps/client/scripts/benchmark-garden.mjs). Tài liệu và mã thuộc cùng một phép thử, không được đếm thành các kiểm chứng độc lập.

**Thay đổi đã ghi nhận.** Số cạnh của cành nhỏ ở xa giảm từ 5 xuống 4. So sánh hai cấu hình chiều rộng trên cùng môi trường Windows, Chromium và SwiftShader, 12 Habit với 261 tuần. Mỗi ô là một lượt trước và sau.

| Chiều rộng CSS | Đỉnh số tam giác trước → sau | Thay đổi   | Khoảng gửi khung hình p95 trước → sau |
| -------------- | ---------------------------- | ---------- | ------------------------------------- |
| 390 px         | 2.857.378 → 2.563.126        | giảm 10,3% | 1.519 → 1.563 ms                      |
| 1.280 px       | 3.419.908 → 3.124.504        | giảm 8,6%  | 2.133,7 → 1.875,3 ms                  |

**Cách hiểu.** Có thể khẳng định số tam giác đỉnh giảm ở hai lượt so sánh. Khoảng gửi khung hình p95 biến động ngược chiều giữa hai cấu hình. Với năm mẫu chỉ có bốn khoảng, p95 ở đây là khoảng dài nhất. Cảnh trống ở 390 px cũng có p95 tăng. Chưa đủ bằng chứng quy nguyên nhân cho thay đổi hình học, suy ra FPS điện thoại hay dự báo góc nhìn đi bộ.

**Cách dùng lại đề xuất.** Trước khi giảm chi tiết bụi cỏ, đo trên thiết bị đích, giữ cùng đường đi và góc máy, so cả độ khựng lẫn hình bóng khi tới gần. Nếu kết quả mới khác, lưu cấu hình và bằng chứng riêng. Một lượt đo tốt trên máy khác không xóa kết quả cũ.

**Điều cần tìm lại sau một tuần.** Vì sao chưa mở rộng thay đổi cho mọi vật thể? Mở đúng hai hàng, nêu một giới hạn và xác định phép đo còn thiếu. Đây là bài thử khả năng vận dụng kiến thức, không yêu cầu nhớ mã commit.
