# Quyết định cho The Awakening

## Giữ phạm vi Cycle #6

Đề xuất giữ hai kết quả trong [roadmap](../roadmap.md). Bổ sung phép thử tra ngược vào thiết kế Insight, chưa tạo thêm module bắt buộc. Mức ưu tiên dưới đây xếp theo tác động nếu giả định sai, không phải kết luận đã phát hiện lỗi.

| Thứ tự           | Câu hỏi giao cho V5.9.2                                              | Bằng chứng cần bàn giao                                                                   |
| ---------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| P0 · quyền       | Nguồn bị xóa, ẩn hay đổi chủ phiên còn xuất hiện ở đâu?              | Hai tài khoản giả, sơ đồ đường đọc và kết quả trước/sau khôi phục                         |
| P1 · tuần        | Nguồn nào có ngày nghiệp vụ đủ chính xác?                            | Đối chiếu tuần qua tháng và đổi múi giờ, lịch đổi giữa tuần, dữ liệu thiếu                |
| P1 · liên kết    | Có thể mở hai chiều, báo nguồn sửa và giữ lời tự viết khi nguồn mất? | Bảng trạng thái và chi phí truy vấn cho [các ca liên kết](05-personal-graph.md)           |
| P1 · cây         | Định danh, tên, kỳ và vị trí có ổn định sau khi thêm cây khác?       | Kiểm tra hai cây cùng tên, đổi ngày, hoàn tác và sự kiện đến muộn                         |
| P1 · trải nghiệm | Camera có đáp ứng khi đi bộ?                                         | [Đo cảnh](../living-world/09-performance-strategy.md) và thử danh sách khi không có WebGL |
| P2 · mở rộng     | Nhu cầu nào thường xuyên phải dùng giải pháp tạm?                    | Ghi nhận thao tác lặp, ví dụ sao chép nguồn hoặc tạo dự án giả, trước khi đề xuất module  |

## Hai phép thử kết thúc cycle

1. **Tuần và nhận xét.** Đề xuất tuần từ thứ Hai đến trước thứ Hai kế tiếp theo múi giờ tài khoản. Dùng tuần 28/12/2026–03/01/2027 và một tuần trống. Kiểm tra hai mốc nửa đêm, nguồn thiếu ngày và từng nguồn lỗi riêng. Từ bài đủ điều kiện lưu nhận xét, quay lại bài rồi tìm đúng nhận xét. Không bắt viết khi tuần trống.
2. **Cây và lịch sử.** Chọn cùng một cây qua danh sách và đi bộ ở cùng ngày, đối chiếu định danh và lịch sử, thoát rồi quay lại. Khi nguồn bị xóa trong lúc xem, không để lộ nội dung cũ.

V5.9.3 và V5.9.4 kiểm tra các đường dữ liệu đang có. Các phép thử cần giao diện mới chỉ chạy sau khi có V6.0 tương ứng. Giữ [pilot 14 ngày](../ba/contexts/daily-experience/04-pilot.md) cho ghi nhanh và tìm lại. Không lấy kết quả pilot làm bằng chứng cho đi bộ hoặc Insight.

Sau cycle, ưu tiên thử nghiệm hành vi nếu người dùng có nhận xét nhưng khó đánh giá lại. Ưu tiên Knowledge nếu khó truy nguồn qua nhiều dự án. Cần thu thập ví dụ trước khi chọn.
