# Phase 1 — Yêu cầu và quy tắc nghiệp vụ

Các quy tắc dưới đây là đề xuất cho [trải nghiệm hằng ngày](01-ba-overview.md). Mã T, Q, S nối trực tiếp với [các ca nghiệm thu](03-use-cases-acceptance-criteria.md).

## Hôm nay

- **T01 · Bắt đầu.** Khi chưa có thói quen đang rèn, cho phép viết nhật ký hoặc tạo thói quen. Khi đã có thói quen nhưng không đến lịch, diễn đạt đây là ngày nghỉ. Khi đã ghi dấu hết, giữ khả năng hoàn tác. Không dùng trạng thái trống để thay cho lỗi tải.
- **T02 · Một hành động, một lần tính.** Một Habit trong hai Routine chỉ đóng góp một lần vào tổng số Habit. Ghi dấu hoặc hoàn tác cập nhật cả hai Routine. Nếu thao tác thất bại, trở về trạng thái đã xác nhận và cho phép thử lại.
- **T03 · Tải độc lập.** Ký ức, Ngày này năm xưa, Project và hoạt động bên ngoài là các nguồn bổ sung. Nguồn nào lỗi thì chỉ báo tại phần đó. Khi Nhật ký lỗi, vẫn có lối viết mới và thử tải lại. Không khẳng định hôm nay chưa viết khi chưa biết kết quả.
- **T04 · Ngày cá nhân.** Dùng ngày tại múi giờ tài khoản. Khi quay lại tab sau nửa đêm hoặc đổi múi giờ, cập nhật ngày và lịch trước khi ghi dấu. Nếu người dùng bấm trên lịch cũ, hiển thị ngày mới và yêu cầu chọn lại. Giữ nội dung đang soạn.
- **T05 · Viết tiếp.** Dẫn tới bài chưa vào thùng rác được tạo gần nhất trong ngày. Bài đã đóng vẫn mở để đọc, không tự mở niêm phong. Nếu chưa có bài, cho phép tạo mới. Không giới hạn số bài trong ngày.

## Ghi nhanh

- **Q01 · Nơi lưu.** Từ màn hình đã đăng nhập, mở Ghi nhanh bằng nút có nhãn rõ ràng trên điện thoại và bàn phím. Nêu trước khi lưu rằng nội dung sẽ thành bản nháp Nhật ký mới. Không tự gắn Mood, Project hay tạo Memory.
- **Q02 · Nội dung.** Chỉ yêu cầu nội dung có ít nhất một ký tự ngoài khoảng trắng. Giữ xuống dòng, áp dụng giới hạn của Nhật ký, không cắt ngầm. Mở rồi hủy không tạo bản ghi. Nếu có nội dung chưa lưu, xác nhận trước khi bỏ.
- **Q03 · Lưu một lần.** Khóa gửi khi đang lưu. Chỉ thông báo thành công sau xác nhận và cung cấp liên kết mở bài. Việc gửi lại cùng một lần lưu sau mất phản hồi phải trả về cùng bài. Hai lần ghi có chủ đích với nội dung giống nhau vẫn là hai bài.
- **Q04 · Lỗi và riêng tư.** Lỗi xác định chưa lưu thì giữ nội dung và cho thử lại. Nếu chưa rõ kết quả, thông báo rõ, cho kiểm tra hoặc thử lại an toàn theo Q03. Không tự gửi khi mạng trở lại, không đưa nội dung vào URL, log hoặc phân tích hành vi. Khi đổi tài khoản phải xóa nội dung tạm khỏi giao diện.
- **Q05 · Quay về.** Sau khi lưu hoặc hủy, giữ màn hình, vị trí cuộn và bản sửa đang dở bên dưới. Trả tiêu điểm về nút mở. Khi có hộp thoại khác đang hoạt động, không chồng thêm hộp Ghi nhanh.

**Điều kiện trước 1B.** Xác minh cách phân biệt một yêu cầu thử lại với một lần ghi mới, kể cả khi máy chủ đã lưu nhưng phản hồi thất lạc. Khóa nút gửi chỉ giải quyết nhấn đúp. Nếu chưa có cơ chế xác nhận, không mở thao tác gửi lại khi chưa biết kết quả.

## Tìm kiếm

- **S01 · Phạm vi.** Chỉ tìm trong tiêu đề và nội dung Nhật ký nháp, Nhật ký đã đóng và Ký ức còn hoạt động của tài khoản hiện tại. Loại thùng rác trước khi đếm và phân trang. Không hiển thị gợi ý, số lượng hoặc đoạn trích từ tài khoản khác.
- **S02 · Thao tác.** Chỉ chạy khi nhấn Enter hoặc chọn Tìm. Bỏ khoảng trắng ở hai đầu, không phân biệt hoa thường, giữ dấu tiếng Việt. Chuỗi trống không trả toàn bộ thư viện. Cho lọc Tất cả, Nhật ký hoặc Ký ức. Không lưu lịch sử từ khóa mặc định.
- **S03 · Kết quả.** Sắp theo thời điểm tạo mới nhất, dùng loại và mã bản ghi để giữ thứ tự ổn định nếu trùng thời điểm. Ghi rõ ngày tạo để phân biệt với ngày xảy ra của ký ức. Bài không tiêu đề dùng dòng nội dung đầu tiên. Chỉ hiện trích đoạn trong vùng tìm kiếm đã xác thực.
- **S04 · Lỗi từng phần.** Nếu một nguồn lỗi, đánh dấu kết quả chưa đầy đủ và cho thử lại riêng nguồn đó. Chỉ hiện “Không tìm thấy” khi mọi nguồn được chọn đều trả về rỗng. Khi mở, kiểm tra lại quyền và trạng thái bản gốc. Nếu bài đã bị xóa, gỡ kết quả cũ và thông báo không còn khả dụng.
