# Ngân sách trải nghiệm

Bắt đầu với [benchmark Garden](../../docs/modules/garden-performance.md). Cảnh đứng yên giúp so chi phí dựng hình. Cần đo thêm khi di chuyển trước khi kết luận về trải nghiệm đi bộ.

| Tình huống đề xuất                                 | Điều cần ghi                                                            |
| -------------------------------------------------- | ----------------------------------------------------------------------- |
| Vườn trống, vườn 12 cây và lịch sử 261 tuần        | Thời gian tới khung hình dùng được, độ trễ mở lịch sử                   |
| Đi cùng một đường qua tán cây, hồ và bụi cỏ        | Thời gian khung hình trung vị và p95, số lần khựng, phản hồi điều khiển |
| Vào và thoát đi bộ 10 lần, đổi tab và trở lại      | Bộ nhớ, số vòng lặp còn chạy, tiêu điểm và phím bị giữ                  |
| Thiết bị cảm ứng thật, giảm chuyển động, mất WebGL | Khả năng mở cùng dữ liệu bằng danh sách và thoát an toàn                |

So trước và sau trên cùng thiết bị, phiên bản trình duyệt, độ phân giải, dữ liệu và đường đi. Ghi riêng lần tải đầu và các lượt đã tải tài nguyên. V5.9.2 cần chốt ngưỡng trên thiết bị đại diện sau khi đo. Chưa có kết quả cho góc nhìn đi bộ.

Khi vượt ngân sách, giảm hiệu ứng ở xa trước. Giữ tên cây, vùng chọn và nội dung đang đọc. Nếu vẫn chậm, ưu tiên chế độ quan sát nhẹ và danh sách.
