# 01 · Journal — Từ một dòng viết đến điều nhận ra

28/12/2026 · [Mốc mã nguồn e35ea43](https://github.com/trhgatu/magnum-opus/commit/e35ea43) · [Hành vi V1](../../features/journal.md) · [Bằng chứng và thời gian](evidence.md) · [Kịch bản nghiệm thu](acceptance.md)

**Đề xuất cho Cycle #6.** Giữ thao tác viết đơn giản. Khi nhìn lại tuần, cho người viết chọn một bài làm nguồn cho nhận xét. Từ bài đó, họ có thể tìm lại nhận xét, kể cả khi hai bên không có từ khóa chung. Bước này kiểm chứng giá trị của liên kết trước khi đầu tư vào hệ thống tri thức riêng.

## Một dòng viết có thể đi đến đâu?

Giữa lúc sửa lỗi, người dùng ghi nhanh “Sau khi đi bộ về, mình nhìn ra nguyên nhân ngay”. Họ quay lại màn hình đang làm. Cuối tuần, họ đọc lại bài và thêm nhận xét “Có lẽ khi bế tắc mình nên rời màn hình một lúc”. Một tháng sau, họ nhớ lần đi bộ nhưng quên câu nhận xét. Tìm “đi bộ” phải dẫn được tới cả hai qua liên kết do chính họ tạo.

| Khi muốn…                                | Nơi chịu trách nhiệm                   | Quyết định                                                                        |
| ---------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------- |
| Giữ nguyên suy nghĩ lúc đó               | Journal                                | Giữ văn bản và trạng thái bài. Không ép đặt tên, gắn nhãn hay chọn dự án lúc ghi  |
| Ghi cảm giác lúc viết                    | Mood                                   | Thao tác tùy chọn với vòng đời sửa riêng. Bỏ trống có nghĩa là chưa ghi           |
| Kể lại kỷ niệm theo cách khác            | Memory                                 | Tạo câu chuyện độc lập có thể dẫn về bài gốc. Ngày xảy ra có thể khác ngày viết   |
| Diễn giải nhiều trải nghiệm              | Insight dự kiến                        | Lời tự viết tách khỏi bài nguồn, có thể thay đổi quan điểm mà không sửa quá khứ   |
| Giữ một kỹ thuật để dùng cho nhiều dự án | Knowledge đang nghiên cứu              | Cần kiểm chứng nhu cầu quản lý nguồn, trích dẫn và ứng dụng lại trước khi tách    |
| Biến nhận xét thành hành động            | Habit, Project hoặc Experiment sau này | Để người dùng lựa chọn. Một câu viết không tự tạo check-in, deadline hay nghĩa vụ |

## Trải nghiệm đề xuất

1. **Ghi.** Dùng Ghi nhanh khi đang bận hoặc mở trình soạn thảo khi muốn viết dài. Giữ trạng thái lưu rõ ràng. Không thêm bước bắt buộc.
2. **Nhìn lại.** Chọn tuần theo múi giờ tài khoản. Danh sách mặc định gồm bài đã chốt tạo trong tuần. Hiện số nháp riêng trong khu vực cá nhân và cho phép chủ động mở để chọn. Chưa hiện trích đoạn nháp khi chưa mở. Bài chưa lưu trên máy chủ chưa đủ điều kiện.
3. **Chọn nguồn.** Chọn một bài đã lưu, kể cả nháp sau khi chủ động mở. Hiện trạng thái, ngày tạo và cảnh báo nội dung còn thay đổi. Cho phép bỏ qua cả tuần mà không lưu nhận xét.
4. **Viết điều nhận ra.** Lưu lời tự viết và tham chiếu. Nếu nguồn thay đổi trong lúc soạn, giữ phần đang viết và mời xem bản mới trước khi xác nhận. Không chép đoạn văn nguồn sang nhận xét.
5. **Quay lại.** Cuối bài có mục “Điều đã nhận ra từ bài này” khi có liên kết. Mở từng nhận xét rồi quay về đúng bài. Gỡ liên kết không làm mất văn bản ở hai đầu.

**Điểm cần thử.** [Phân tích tổng thể](https://github.com/trhgatu/magnum-opus/pull/359) đề xuất bỏ nháp khỏi danh sách mặc định. Nhiều ghi nhanh có thể ở dạng nháp lâu dài. Vì thế cần thử lựa chọn chủ động ở bước 2. Nếu người dùng vẫn không tìm được bài đã ghi, sửa cách phân biệt nháp và bài đã chốt trước khi mở rộng Search.

## Hướng phát triển theo bằng chứng

| Mốc          | Câu hỏi quyết định                                         | Khi nào đi tiếp?                                                                                         |
| ------------ | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| V5.9.2–4     | Có xác định được bài nào thuộc tuần và được phép mở không? | [Các ca thời gian và quyền](acceptance.md) có kết quả đối chiếu theo từng nguồn                          |
| V6.0.0–1     | Người viết tìm lại được một nhận xét từ bài gốc không?     | Thử hành trình hai chiều với bài không tiêu đề, mất nguồn và đổi ý                                       |
| Sau cycle    | Người viết có cần nguyên văn lúc trích dẫn không?          | Nếu dấu “nguồn đã sửa” không đủ, nghiên cứu phiên bản do người dùng chọn lưu, thời hạn giữ và xóa        |
| Dài hạn      | Cùng một ghi chú có được dùng lại qua nhiều dự án?         | Thử liên kết có ngữ cảnh trước khi làm kho Knowledge, tag phân cấp hoặc sơ đồ                            |
| Living World | Có thể trở lại đúng trang viết từ bàn ở Home?              | Mở cùng ID qua giao diện thường và 3D. Không tạo bản sao, không vẽ nội dung riêng lên cảnh khi chưa chọn |

Đây là thiết kế nghiệp vụ. Chưa bổ sung Insight, lịch sử văn bản, đồng bộ ngoại tuyến hoặc giao diện 3D trong đợt này.
