# V5.9.2 · Architecture & Technical Debt Review

01/01/2027 · The Awakening · [Mã nguồn 2daebbc](https://github.com/trhgatu/magnum-opus/commit/2daebbc) · [Hai luồng kỹ thuật](flows.md) · [Kiểm chứng](verification.md)

**Giữ kiến trúc hiện tại cho Cycle #6.** NestJS tiếp tục chia nghiệp vụ theo context trong cùng ứng dụng. PostgreSQL giữ dữ liệu gốc, giao dịch và Outbox. Next.js và Three.js cung cấp hai cách truy cập. Việc cần ưu tiên là nhất quán quyền đọc, ngày tham chiếu và định danh. Chưa cần tách dịch vụ, chuyển sang graph database hoặc lưu toàn bộ lịch sử bằng event sourcing.

Đối chiếu năm Deep Dive trong main và chín bản thảo [#365](https://github.com/trhgatu/magnum-opus/pull/365) đến [#373](https://github.com/trhgatu/magnum-opus/pull/373). Các phần chưa có trong mã tại mốc review là đề xuất.

## Quyết định và nợ kỹ thuật

P0 cần giải quyết trước khi mở thêm đường đọc nguồn. P1 cần kết luận trước khi nghiệm thu tính năng liên quan. P2 chỉ mở rộng khi có nhu cầu đo được.

| Phạm vi              | Phát hiện và tác động                                                                                                                                | Bằng chứng cần có để đóng                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| P0 · Timeline        | Reader lọc chủ sở hữu nhưng không xét trạng thái khi lấy tiêu đề. Memory trong thùng rác vẫn có thể hiện tên và lối mở trong tài khoản của chính chủ | Lọc trạng thái tại server, thống nhất tổng và phân trang. Thử cả Journal và Memory với hai tài khoản, xóa và khôi phục                     |
| P0 · Garden          | Bộ lọc lịch sử cho phép thấy cây trước ngày HIDDEN. Cần kiểm chứng riêng quyền đọc nguồn hiện tại                                                    | Phân biệt ẩn trang trí với thu hồi quyền. Không trả tên hoặc lối mở trái quyền khi xem ngày cũ, kể cả lúc Outbox chậm                      |
| P1 · Thời gian       | Timeline mất precision và chưa đồng bộ đổi ngày Memory. Chronicle có thể chốt tháng trước khi Journal được niêm phong                                | Đối soát theo nguồn trước khi sắp trang. Thử tuần giao năm, ngày chưa rõ, niêm phong muộn. Không dựng tuần từ Timeline hoặc snapshot tháng |
| P1 · Insight         | Nguồn có thể thay đổi giữa chọn và lưu. Revision tăng chưa chứng minh nội dung đổi                                                                   | Kiểm tra phiên bản và quyền trong giao dịch. Thử hai tab, mất nguồn cuối, truy ngược có phân trang                                         |
| P1 · Outbox          | Thiếu chủ thể thì writer bỏ qua record. FAILED giữ lại sự kiện sau cùng aggregate                                                                    | Đối soát Habit và ledger, thử phục hồi khi thiếu do đã xóa hoặc chưa gieo. Không suy ra đồng bộ từ danh sách trống                         |
| P1 · Garden          | Vị trí theo thứ tự lối, luống hiện tại và ngày đèn có thể khác cảnh cũ                                                                               | Chọn theo id và ngày, kiểm tra lại vị trí an toàn, không khẳng định luống lịch sử khi thiếu dữ liệu                                        |
| P1 · Hiệu năng và CI | Ngân sách tải trang không đo được khung hình khi đi. Benchmark dùng cảnh tĩnh                                                                        | Đo trên thiết bị thật, thử mất WebGL và mười lượt vào ra. Không khóa CI bằng FPS SwiftShader                                               |
| P2 · Mở rộng         | Chưa có bằng chứng cần thêm dịch vụ đồ thị, AI hoặc replay nguyên trạng                                                                              | Đo số truy vấn, số lần mở nhầm và nhu cầu truy nhiều bước trước khi mở rộng                                                                |

## Ranh giới sau 14 Deep Dive

| Phạm vi                                    | Quyền sở hữu và quyết định                                                                                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 01 Journal, 02 Memory, 03 Mood             | Journal giữ bài. Memory có thể tồn tại sau khi mất Journal gốc. Mood gắn với bài. Không dùng ngày sửa làm trải nghiệm mới                                    |
| 04 Knowledge                               | Thử tìm lại bài học bằng nguồn hiện có trước khi mở kho mới                                                                                                  |
| 05 Habit, 06 Routine                       | Forge giữ check-in, lịch và lịch sử thành viên. Một dấu chung có thể đóng góp cho nhiều phiên. Không suy từ luống về mọi Routine                             |
| 07 Project, 08 Work Item                   | Project giữ Cycle và Outcome. Work Item giữ thẻ, chuyển trạng thái và backlog. Tránh gán kỳ bằng ngày tạo                                                    |
| 09 Today, 10 Timeline                      | Today mở đúng tuần. Timeline dẫn về nguồn. Không dựng lịch sử từ trạng thái Today hiện tại                                                                   |
| 11 Chronicle                               | Giữ reader tháng và snapshot. Tuần có truy vấn riêng, trả tình trạng từng nguồn                                                                              |
| 12 Insight & Experiment, 13 Personal Graph | Đề xuất đặt Insight trong Reflection, dùng liên kết có kiểu cụ thể. Thử ghi kế hoạch và quyết định đánh giá trong lời tự viết trước khi cần Experiment riêng |
| 14 Garden & Living World                   | Garden giữ bản đọc từ sổ sự kiện. Nguồn nghiệp vụ xác nhận quyền. Tách lựa chọn và bảng tuần khỏi vòng đời WebGL                                             |

## Thứ tự bàn giao

1. **PR sửa đầu tiên** cho Timeline. Viết kiểm thử hai nguồn và khôi phục trước khi chỉnh reader. Tách sửa precision sang PR khác để kiểm tra dữ liệu cũ.
2. **V5.9.3** kiểm chứng xuyên module hiện có, ưu tiên check-in, hoàn tác, Outbox, tuần giao năm và danh sách Garden.
3. **V5.9.4** xác minh quyền hiện tại ở ngày cũ, xóa, khôi phục, đổi tài khoản và kết quả đến muộn. Đóng các mục P0 trước khi đưa đường đọc mới ra sử dụng.
4. **V6.0.0–V6.0.1** tuần và nhận xét có nguồn. **V6.0.2–V6.0.4** camera, đi bộ và bảng cây. Nếu đi bộ chưa đạt, giữ quan sát và danh sách, tiếp tục nghiệm thu nhánh tuần độc lập.

[Câu hỏi gốc](../domain-strategy/08-priority-roadmap.md) · [Roadmap](../roadmap.md)
