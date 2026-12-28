# Quan hệ giữa các nghiệp vụ

Phân biệt quan hệ sở hữu, tham chiếu tùy chọn, dữ liệu tổng hợp và liên kết do người dùng diễn giải. Một đường nối trên giao diện không tự tạo quyền sửa hai đầu.

| Quan hệ                                   | Ý nghĩa và giới hạn                                                                     |
| ----------------------------------------- | --------------------------------------------------------------------------------------- |
| JournalEntry → Mood                       | Một bài có tối đa một Mood. Khi sửa cảm xúc cần xét revision riêng                      |
| Memory → JournalEntry                     | Một ký ức có thể không có bài nguồn. Xóa nguồn vĩnh viễn vẫn giữ nội dung ký ức độc lập |
| Routine ↔ Habit                           | Quan hệ có thời hạn. Thay đổi Routine không được xóa lịch sử check-in của Habit         |
| Project → Cycle → Outcome                 | Một kết quả dự kiến thuộc một kỳ cụ thể. Đọc thứ tự thay đổi trong kỳ                   |
| Project → Work Item                       | Một thẻ thuộc dự án. Không suy ra thuộc kỳ nào từ lúc tạo                               |
| GitHub hoặc WakaTime → Activity → Project | Nguồn có thể dùng chung. Báo cáo phải nói rõ đếm theo nguồn hay theo dự án              |
| Habit → lịch sử Garden → cây              | [Luồng sự kiện](../../docs/modules/garden.md) có thể đến trễ. Chọn cây chỉ đọc lịch sử  |
| Memory → đèn                              | Mở kỷ niệm có thể tác động cách hiển thị. Không đổi thời điểm ký ức                     |
| Nhiều nguồn → Chronicle                   | Chỉ đọc để tổng hợp. Muốn sửa phải về nguồn                                             |
| Insight → Journal hoặc Memory             | Đề xuất liên kết người dùng chọn. Tra cứu ngược dùng cùng quan hệ                       |

## Ba hành trình kiểm tra chéo

1. **Đã có một phần.** Tạo Habit thuộc hai Routine, ghi dấu rồi hoàn tác. Đợi đồng bộ, đối chiếu Today, từng Routine, Chronicle và cây. Tổng số Habit khác tổng số thành viên Routine. Mở rộng từ [test Garden](../../apps/server/test/garden.e2e-spec.ts).
2. **Cycle #6.** Từ nhật ký tạo ký ức, chọn cả hai khi nhìn lại. Hai nguồn có thể kể cùng một chuyện. Không trình bày chúng như hai lần xảy ra độc lập. Xóa bài, kiểm tra ký ức vẫn truy cập được.
3. **Nghiên cứu sau cycle.** Một ý tưởng đi qua hai kỳ dự án trước khi thành quyết định. Đóng kỳ sau vẫn truy ra ý tưởng ban đầu. Hỏi người dùng muốn tra theo dự án, chủ đề hay câu hỏi trước khi mở rộng tìm kiếm.
