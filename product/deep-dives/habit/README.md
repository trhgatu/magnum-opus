# 05 · Habit — Điều gì giúp mình quay lại?

29/12/2026 · [Mốc mã nguồn 4dbad82](https://github.com/trhgatu/magnum-opus/commit/4dbad82) · [Bằng chứng](evidence.md) · [Ca nghiệm thu](acceptance.md)

**Đề xuất Cycle #6.** Từ một cây hoặc một tuần, người dùng có thể trả lời ba câu hỏi. Lúc đó mình dự định làm gì? Mình đã ghi nhận gì? Điều gì đã thay đổi từ lần trước? Giữ hai cách đọc riêng cho hành vi muốn xây dựng (BUILD) và hành vi muốn từ bỏ (QUIT).

## Một tuần có hai cách tính đúng

Dữ liệu giả định theo Asia/Bangkok. Routine “Buổi sáng” có A đi bộ và B đọc sách trong cả tuần. A ban đầu hằng ngày, từ thứ Tư đổi sang thứ Hai, Tư, Sáu. A được lưu trữ thứ Sáu và khôi phục Chủ nhật. B hằng ngày, luôn hoạt động. Mỗi ô “có” là một ngày có check-in đến hạn.

| Ngày             | A                        | B        | Phiên Routine |
| ---------------- | ------------------------ | -------- | ------------- |
| 28/12/2026 · Hai | Có                       | Có       | Đủ            |
| 29/12 · Ba       | Chưa ghi                 | Có       | Thiếu A       |
| 30/12 · Tư       | Có                       | Chưa ghi | Thiếu B       |
| 31/12 · Năm      | Ngoài lịch               | Có       | Đủ            |
| 01/01/2027 · Sáu | Đang lưu trữ             | Có       | Đủ            |
| 02/01 · Bảy      | Đang lưu trữ             | Có       | Đủ            |
| 03/01 · Chủ nhật | Đã khôi phục, ngoài lịch | Có       | Đủ            |

- **A có 2/3 lượt**, chuỗi dài nhất trong cửa sổ là một lượt. Ngày 29/12 chưa có dấu. Việc đổi lịch hôm sau không xóa ngày này.
- **B có 6/7 lượt**. Hai Habit cộng lại có 8/10 lượt đến hạn. Lấy trung bình hai tỷ lệ sẽ cho trọng số khác.
- **Routine đủ 5/7 phiên**. Hai ngày thiếu nằm ở hai phiên khác nhau. Những ngày chỉ có B đến hạn, chỉ xét B.
- Nếu A có thêm một dấu ngoài lịch ngày 31/12, vẫn giữ 2/3 và 5/7 theo cách tính trên. Khi có dấu đó, đề xuất hiện riêng “1 lần ngoài lịch”. Xem [đường ghi và mẫu số](evidence.md) trước khi quyết định có mở thêm thao tác này trên giao diện.

Đây là ví dụ tính theo quy tắc của Chronicle cho một khoảng ngày, chưa phải kết quả từ API tuần. Khi xem giữa tuần chỉ lấy tới ngày xem. Ghi “hôm nay còn mở” để không kết luận về một ngày chưa kết thúc.

## Khi mục tiêu là từ bỏ

Một Habit QUIT bắt đầu ngày 20/12, ghi nhận một lần tái diễn ngày 30/12, còn hoạt động đến ngày 03/01. Chênh lệch là **4 ngày lịch** từ mốc gần nhất. Nếu lưu trữ từ 01/01 và không khôi phục trong kỳ, mốc tham chiếu là 31/12, khi đó chênh lệch chỉ còn 1 ngày.

Khi chưa có lần tái diễn được ghi nhận, viết “Kể từ ngày bắt đầu” và hiện ngày gốc. Không xác nhận thay người dùng rằng hành vi chưa từng xảy ra. Không đưa QUIT vào tỷ lệ check-in BUILD. Không suy ra mức độ nghiêm trọng từ số lần hoặc màu sắc của cây.

## Trải nghiệm đề xuất

1. **Khi bắt đầu.** Cho phép dùng mô tả hiện có để viết “Đi bộ để có khoảng yên tĩnh trước giờ làm”. Không bắt buộc khai báo động cơ hoặc thêm bước vào mỗi lần check-in.
2. **Khi thay đổi.** Hiện lịch có hiệu lực và ngày bắt đầu áp dụng. Phân biệt đổi lịch, lưu trữ và xóa. Lưu trữ có thể mang nhiều ý nghĩa. Hỏi lý do chỉ khi người dùng muốn ghi thêm.
3. **Khi nhìn lại.** Từ tỷ lệ mở ra từng ngày và lý do ngày ấy được tính. Phân biệt “chưa ghi” với “đã xác nhận bỏ qua”. Vế sau là nhu cầu nghiên cứu, chưa có trạng thái riêng. Khi mẫu số bằng 0, hiện “Không có lượt đến hạn” nếu đã xác nhận dữ liệu đầy đủ.
4. **Khi quay lại.** Tách mốc khôi phục khỏi lần thực hiện đầu tiên sau nghỉ. Trong tuần mẫu, khôi phục ngày 03/01 chưa cho biết người dùng đã đi bộ. Mời tự viết “Điều gì giúp mình bắt đầu lại?” và cho phép bỏ qua.
5. **Từ Garden.** Chọn cây qua cảnh hoặc danh sách, dùng cùng ID và ngày xem. Xem lịch đã áp dụng, các lần đổi nhịp và nguồn gốc số liệu. Không tự ghi dấu khi ghé thăm cây. Không đưa lời riêng tư lên cảnh.

## Ranh giới và hướng đi

| Cần hiểu                            | Nơi bắt đầu                                                | Chỉ mở rộng khi…                                                                                                         |
| ----------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Vì sao bắt đầu, gặp trở ngại gì     | Journal và mô tả Habit                                     | Người dùng cần tìm lại lý do cũ sau nhiều lần đổi mục tiêu                                                               |
| Khi nào thường thực hiện            | Ngày check-in và ghi chú tự nguyện                         | Có nhu cầu phân biệt giờ thực hiện với giờ bấm, số lần, thời lượng hoặc bối cảnh                                         |
| Mục tiêu ba lần bất kỳ trong tuần   | Thử mô tả bằng lời                                         | Lịch cố định thường xuyên buộc chọn ngày giả. Cần định nghĩa tuần, ngày nghỉ và thay đổi giữa kỳ trước khi thêm chỉ tiêu |
| Một nhóm hành động                  | Routine sở hữu thứ tự và thành viên                        | Cần tách “có đủ dấu” khỏi “đã thực hiện đúng thứ tự”                                                                     |
| Tác động của thay đổi               | Weekly Reflection và nhận xét có nguồn Journal hoặc Memory | Có nhu cầu thử có thời hạn, ghi quan sát trái chiều và đánh giá lại bằng Experiment                                      |
| Khi thói quen đã hoàn thành sứ mệnh | Lưu trữ và viết lại lý do                                  | Cần phân biệt kết thúc có chủ đích, tạm nghỉ và thay thế bằng thói quen khác                                             |

Ưu tiên chứng minh người dùng đọc đúng lịch sử trước khi thêm điểm số, nhắc việc hoặc tự động điều chỉnh lịch. Không mở rộng loại nguồn Insight V6.0.1 chỉ để liên kết trực tiếp Habit. [Phạm vi hiện tại](../../domain-strategy/05-personal-graph.md) vẫn là Journal và Memory.
