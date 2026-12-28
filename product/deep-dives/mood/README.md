# 03 · Mood — Cảm xúc trong những trang đã viết

28/12/2026 · [Mốc mã nguồn 81bf202](https://github.com/trhgatu/magnum-opus/commit/81bf202) · [Mood V1](../../features/mood.md) · [Bằng chứng](evidence.md) · [Ca nghiệm thu](acceptance.md)

**Đề xuất cho Cycle #6.** Giữ Mood là một ghi nhận tự nguyện trên từng bài Journal. Khi nhìn lại tuần, người viết cần biết cảm xúc nào đã được ghi, trong bao nhiêu bài, vào những ngày nào và có thể trở về bài gốc. Chỉ người viết mới quyết định những quan sát đó có ý nghĩa gì.

## Một tuần có thể kể nhiều câu chuyện

Ví dụ theo múi giờ Asia/Bangkok, tuần từ 28/12/2026 đến hết 03/01/2027. Mỗi dòng dưới đây là một bài đã chốt, trừ dòng ghi rõ nháp.

| Ngày tạo bài | Nhãn      | Cường độ | Bối cảnh minh họa      |
| ------------ | --------- | -------- | ---------------------- |
| 28/12 sáng   | Bình yên  | 2        | Đi bộ                  |
| 28/12 trưa   | Buồn      | 5        | Nhớ nhà                |
| 28/12 tối    | Buồn      | Bỏ trống | Viết thêm về chuyện cũ |
| 30/12        | Bình yên  | 1        | Đọc sách               |
| 01/01        | Chưa chọn | —        | Viết vài dòng          |
| 02/01        | Mệt       | 4        | Bản nháp               |

**Cách trình bày đề xuất**

> 4 trong 5 bài đã chốt có ghi tâm trạng, trải trên 2 ngày.
>
> Bình yên · 2 bài · 2 ngày
>
> Buồn · 2 bài · 1 ngày
>
> Khi đọc lại những bài này, điều gì đáng nhớ với bạn?

Hai nhãn đồng hạng theo số bài. Một ngày có thể mang nhiều nhãn, nên cộng 2 và 1 không cho ra số ngày khác nhau. Bài ngày 01/01 không đóng góp nhãn Trung tính. Bài nháp ngày 02/01 có thể mở riêng theo [thiết kế Journal](../journal/README.md). Mở nháp không tự thay đổi mẫu thống kê.

Đây là số liệu về các bài được viết. Hai bài cùng kể lại một chuyện chưa chắc tương ứng với hai lần trải qua cảm xúc. Độ mạnh 5 của Buồn không có nghĩa là một ngày “tệ hơn” ngày khác. Không tính điểm tốt xấu, không nội suy ngày trống và không vẽ một đường cảm xúc liên tục qua khoảng thiếu dữ liệu.

## Hành trình đề xuất

1. **Ghi nhận.** Trong Journal, có thể chỉ viết, chọn một nhãn hoặc thêm cường độ và ghi chú. Không thêm bước bắt buộc khi Ghi nhanh. Nếu vừa vui vừa mệt, người dùng có thể kể bằng lời. V1 chỉ lưu một nhãn trên bài.
2. **Nhìn lại.** Chọn tuần theo múi giờ tài khoản. Phân biệt không có bài đã chốt, có bài nhưng chưa chọn Mood và không tải được dữ liệu. Một ghi nhận đơn lẻ chỉ hiện đúng ghi nhận đó.
3. **Tìm lại.** Chọn “Buồn · 2 bài” để đọc hai bài tương ứng. Không mở sẵn ghi chú riêng trên Today, trong cảnh 3D hay trong thông báo. Đóng bài trả về tuần và bộ lọc đã chọn.
4. **Tự diễn giải.** Nếu muốn, chủ nhân lưu một Insight dựa trên Journal. Không tạo nhận xét tự động từ nhãn. So với số lần đi bộ cũng chỉ cho biết những gì được ghi cùng thời điểm.
5. **Đổi ý.** Nếu Mood bị sửa hoặc gỡ, kiểm tra lại ngữ cảnh khi mở nguồn. Giữ lời người dùng đã tự viết. Tránh sao chép ghi chú Mood vào liên kết.

## Ranh giới và hướng tiến hóa

| Câu hỏi                                   | Nơi chịu trách nhiệm           | Điều cần chứng minh trước khi mở rộng                                                              |
| ----------------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------- |
| Bài viết này gợi cảm giác gì?             | Journal và Mood                | Có thể ghi, sửa hoặc bỏ mà không làm mất bài                                                       |
| Khi chuyện cũ xảy ra mình cảm thấy gì?    | Người viết kể trong Memory     | Không tự lấy Mood của ngày hồi tưởng làm cảm xúc quá khứ                                           |
| Tuần này mình đã ghi nhận điều gì?        | Weekly Reflection dự kiến      | Truy ngược con số tới đúng tập bài, kể cả khi đồng hạng                                            |
| Điều gì thường đi cùng lúc mình thấy mệt? | Insight dự kiến                | Chọn nguồn có cả ví dụ trái chiều. Để người viết tự đánh giá                                       |
| Có thể ghi năng lượng mà không viết bài?  | Personal State đang nghiên cứu | Thu thập trường hợp người dùng phải tạo bài trống hoặc bỏ ghi vì thiếu luồng riêng                 |
| Garden có nên đổi thời tiết theo Mood?    | Living World                   | Giữ thời tiết độc lập. Nếu có điểm gợi nhớ, chỉ mở theo lựa chọn chủ nhân và vẫn đọc được ngoài 3D |

**Sau cycle.** Thử riêng hai nhu cầu “nhiều cảm xúc trong cùng một bài” và “nhiều lần ghi độc lập trong ngày”. Nhu cầu đầu liên quan đến cách diễn đạt, nhu cầu sau cần thời điểm quan sát và vòng đời riêng. Nếu thử ghi năng lượng, tập trung hoặc căng thẳng, cho phép bỏ qua từng trường và xóa từng lần. Không suy ngược các giá trị này từ nhãn Mệt, Tràn năng lượng hoặc từ dữ liệu công việc.

Đợt này chỉ phân tích và đề xuất. Chưa thay đổi Chronicle, thêm Personal State hay triển khai giao diện tuần.
