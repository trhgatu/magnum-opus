# 14 · Garden & Living World — Cây này đã lớn lên cùng mình thế nào?

01/01/2027 · [Mốc mã nguồn 2daebbc](https://github.com/trhgatu/magnum-opus/commit/2daebbc) · [Bằng chứng và benchmark](evidence.md) · [Ca nghiệm thu](acceptance.md)

**Đích của The Awakening.** Đứng trước một cây, người dùng nhận ra đúng thói quen của mình, xem được những tuần từng dừng rồi quay lại và trở về vị trí cũ. Người dùng bàn phím hoặc cảm ứng cũng tìm được cùng lịch sử qua danh sách. Song song với hành trình này, người dùng có thể nhìn lại một tuần và lưu lời nhận xét có nguồn.

## Một chuyến đi trong khu vườn

Ví dụ giả định. Ngày 01/01/2027, chủ vườn tìm cây “Đọc sách” gieo ngày 07/12. Ba tuần trước đều có lịch nhưng chưa ghi dấu. Cỏ đã mọc quanh gốc. Hôm nay họ đọc lại một chương.

1. **Từ Today**, người dùng ghi dấu ở Habit. Garden nhận sự kiện, tính lại tuần và cỏ. Nếu cập nhật chưa đến, cho biết dữ liệu đang chờ. Đi qua cây hoặc bấm xem không tự ghi dấu.
2. **Từ toàn cảnh**, họ chọn đi bộ. Lưu ngày đang xem, camera và tiêu điểm. Đặt người xem ở lối đá, nhìn về khoảng trống. Chỉ thu chuột sau thao tác rõ ràng. Đi bộ và toàn màn hình hoạt động độc lập.
3. **Đến gần cây**, hiện tên và nút xem lịch sử. Nếu hai tán chồng nhau, cho chọn theo tên và ngày gieo. Dùng định danh cây, không dùng tọa độ hay thứ tự trong cảnh. Nút và phím E mở cùng một bảng.
4. **Dừng để đọc**, nhả chuột và phím di chuyển. Bảng ghi ngày đang xem, tên lúc gieo nếu khác, loại Habit, từng tuần và chú giải. Trong ví dụ, ba tuần đầu chưa chăm, tuần từ 28/12 đã chăm. Một dấu trong tuần chưa chứng minh người dùng hoàn thành mọi ngày đến hạn.
5. **Quay lại**, đóng bảng giữ vị trí và hướng nhìn. Chỉ tiếp tục khi người dùng chủ động. Thoát đi bộ khôi phục góc quan sát và tiêu điểm. Nếu đổi ngày khiến cây biến mất, bỏ lựa chọn cũ và đưa về điểm an toàn.

Các bước đi bộ và bảng lịch sử chi tiết là đề xuất. Hiện đã có quan sát, tour, toàn màn hình, chọn bằng cảnh hoặc danh sách, lời kể và liên kết tới Habit hoặc Memory.

## Điều gì trong cảnh có ý nghĩa?

| Dấu hiệu                              | Cách đọc                                                                               | Điều cần tránh                                                               |
| ------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Cây BUILD                             | Một Habit, chuỗi tuần, tên lúc gieo và tên tại ngày xem khi có lịch sử                 | Dùng độ cao để suy ra số check-in chính xác                                  |
| Bụi gai QUIT                          | Tuần còn hoạt động có thể vừa được tính chăm vừa có sẹo                                | Suy ra tuần đó không có lần tái phạm                                         |
| Cỏ quanh gốc                          | Tăng khi có chuỗi tuần RESTED, giảm dần khi quay lại                                   | Nhầm cỏ trang trí với tín hiệu nghiệp vụ, coi thời gian tạm nghỉ là thất bại |
| Luống                                 | Cụm cây có cùng bed.id trong phản hồi                                                  | Suy ngược mọi Routine từng chứa Habit từ một luống hiện tại                  |
| Đèn ký ức                             | Phân biệt ngày trải nghiệm, vị trí xếp trên lối và lần thắp gần nhất                   | Gán ngày chính xác cho ký ức chỉ nhớ tháng hoặc năm                          |
| Ánh sáng                              | Có tín hiệu từ lần phản tư gần nhất. Hiệu ứng chiếu sáng còn chịu quyết định dựng cảnh | Suy ra tâm trạng hay giá trị của ngày sống                                   |
| Chim, bướm, ong, gió, sương và mặt hồ | Cảnh quan tạo cảm giác đang ở trong vườn                                               | Gán ý nghĩa cá nhân khi không có quy tắc dữ liệu                             |

Giữ tên, vùng chọn, tín hiệu ở gốc và đường về nguồn khi giảm chất lượng. Thử một cây già cạnh cây mới, luống đông, hai cây trùng tên và đèn gần lối. Kiểm tra ở tầm mắt vì bụi cỏ đẹp từ trên cao vẫn có thể che lối khi đứng gần.

## Ba ranh giới kiến trúc cần chốt

**Lịch sử.** Cycle #6 ưu tiên lịch sử đã hiệu chỉnh theo dữ liệu còn hợp lệ. Tách ngày nghiệp vụ, thời điểm ghi nhận và ngày đang xem. Tên cây có lịch sử riêng, còn luống và ngày đèn cần kiểm chứng thêm. Gắn nhãn rõ phần nào là hiện tại. Không hứa phát lại nguyên trạng cảnh cũ. Nếu cần số lần theo ngày, đọc nguồn được phép theo khoảng thay vì suy ngược từ trạng thái tuần.

**Điều khiển.** Dùng một chủ thể điều khiển camera tại mỗi thời điểm. Chuyển giữa quan sát, đi bộ và đọc lịch sử phải dừng tour, xóa phím giữ và tắt điều khiển không còn dùng. Dùng chung vòng vẽ. Khi mất tiêu điểm, mất pointer lock hoặc trình duyệt xử lý Esc trước, dừng di chuyển. Nếu WebGL lỗi, giữ ngày và lựa chọn ở ngoài canvas để danh sách tiếp tục dùng được.

**Quyền riêng tư.** Khi chọn, đối chiếu chủ sở hữu, định danh, loại nguồn và ngày. Hủy phản hồi cũ khi đổi ngày, cây hoặc tài khoản. Khi quyền thay đổi, gỡ nhãn, bản xem trước và liên kết kể cả ở ngày cũ. Ẩn đèn ở Garden chỉ thay đổi cách trưng bày. Không xóa Memory. Nếu lỗi mạng, giữ lối về và thử lại thay vì báo chưa từng có dữ liệu.

## 14 Deep Dive gặp nhau ở đâu?

Bản đồ sau mô tả hướng thử sau Cycle #6. Mỗi nơi phải hỗ trợ một việc cụ thể và có đường đi tương đương bằng văn bản.

| Nơi                        | Nguồn                | Việc người dùng muốn làm                                              |
| -------------------------- | -------------------- | --------------------------------------------------------------------- |
| Home và bàn viết           | Today, Journal       | Tiếp tục đúng việc hoặc mở lại bản nháp đang viết                     |
| Garden                     | Habit, Routine       | Tìm cây, hiểu khoảng nghỉ và trở về đúng thói quen                    |
| Hồ ký ức và nơi lưu trữ    | Memory, Mood         | Gặp lại trải nghiệm rồi mở đúng ghi chép có cảm xúc, nếu được phép    |
| Xưởng sáng tạo             | Project, Work Item   | Từ một thành quả tìm lại quyết định và bước tiếp theo                 |
| Thư viện                   | Knowledge            | Mở bài học đã dùng và lần về nguồn                                    |
| Dòng thời gian và sách đời | Timeline, Chronicle  | Phân biệt khi nào chuyện xảy ra với lúc người dùng kể lại             |
| Đài quan sát               | Insight & Experiment | Mở một nhận xét, ví dụ trái chiều và ngày hẹn đánh giá                |
| Đường nối giữa các nơi     | Personal Graph       | Giải thích vì sao hai nguồn liên quan và quay lại đúng điểm xuất phát |

Một ví dụ dài hạn là đi từ cây đọc sách đến nhận xét do người dùng liên kết, rồi mở trang Journal dẫn đến nhận xét đó. Cùng ngày hoặc cùng từ khóa chưa đủ để dựng đường nối. Thiếu quyền ở một bước thì dừng tại đó.

## Sau 14 Deep Dive

1. **V5.9.2** chốt hai luồng độc lập. Một luồng chọn nguồn từ tuần và tra ngược Insight. Luồng kia chọn cây theo id và ngày, đối chiếu lịch sử với Habit rồi đo cùng cảnh trên thiết bị thật. Ghi rõ nguồn nào thiếu độ chính xác hoặc lịch sử quan hệ.
2. **V5.9.3–V5.9.4** kiểm tra xuyên module bằng dữ liệu giả. Ưu tiên tuần giao năm, sửa ngày Memory, đổi tên và luống, hoàn tác, xóa, đổi tài khoản và sự kiện đến muộn. Chỉ nghiệm thu phần đã có giao diện.
3. **V6.0.0–V6.0.1** triển khai Weekly Reflection và nhận xét có nguồn. **V6.0.2–V6.0.4** chuyển camera, đi bộ và mở lịch sử một cây. Một nhánh chậm không chặn nhánh còn lại.
4. **Sau The Awakening**, so sánh tìm cây từ danh sách, toàn cảnh và đi bộ. Ghi thời gian tìm, số lần mở nhầm, khả năng kể đúng khoảng nghỉ và có quay về đúng chỗ không. Nếu đi bộ chỉ tăng thời gian thao tác, giữ nó tùy chọn và sửa đường tìm trước khi dựng công trình mới.

[Roadmap](../../roadmap.md) · [Bản đồ thế giới](../../living-world/03-world-map.md) · [Các giai đoạn sau](../../living-world/10-evolution-roadmap.md)
