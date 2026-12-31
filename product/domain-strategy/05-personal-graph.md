# Personal Graph bắt đầu từ một liên kết

[Deep Dive 13](../deep-dives/personal-graph/README.md) đối chiếu các quan hệ hiện có, cách tra cứu hai chiều và vòng đời của nguồn.

**Đề xuất V6.0.1.** Người dùng viết một nhận xét độc lập và chỉ ra “dựa trên” một hoặc nhiều nguồn mình đọc được. Phiên bản đầu chỉ cho chọn Journal hoặc Memory. Liên kết ngược “được nhắc trong” là cách nhìn từ nguồn. Không lưu hai phát biểu riêng.

## Quy tắc

- Lúc tạo, nội dung phải có nghĩa khi đứng một mình và có ít nhất một nguồn hợp lệ. Cho phép đóng phần nhìn lại mà không lưu nhận xét.
- Nhận diện nguồn bằng loại và ID trong phạm vi chủ sở hữu. Cùng một nhận xét chỉ dẫn mỗi nguồn một lần. Hai nhận xét có thể dùng chung nguồn, kể cả khi chúng trái chiều.
- Lưu thời điểm liên kết và dấu phiên bản để báo nguồn đã thay đổi. Không sao chép tiêu đề, trích đoạn hay nội dung vào liên kết. Dấu phiên bản không tái dựng được nội dung cũ.
- Kiểm tra lại quyền khi lưu. Nếu một nguồn biến mất giữa lúc chọn và lưu, giữ phần đang soạn trong phiên hiện tại, cho sửa lựa chọn. Không âm thầm lưu thiếu nguồn.
- Gỡ liên kết chỉ tác động đến nhận xét. Khi mất nguồn cuối cùng sau khi lưu, vẫn đọc được phần tự viết và có thể thêm nguồn mới. Phân biệt nội dung tự viết với dữ liệu gốc do hệ thống trích dẫn.
- Không tự gắn theo ngày, từ khóa hay cảm xúc. Chưa cần giao diện sơ đồ, cơ sở dữ liệu đồ thị hoặc AI.

## Kịch bản thử

| Thao tác                                     | Kỳ vọng                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| Chọn cùng bài qua tìm kiếm và danh sách tuần | Một liên kết, một mục tra ngược                                           |
| Gắn bài và ký ức trùng tiêu đề               | Hai nguồn phân biệt rõ, mở đúng từng loại                                 |
| Sửa bài sau khi lưu                          | Hiện dấu thay đổi trước khi đọc bản hiện tại                              |
| Đưa bài vào thùng rác                        | Bỏ tiêu đề, trích đoạn và lối mở. Không để kết quả tìm kiếm cũ lộ dữ liệu |
| Xóa nhận xét                                 | Tra ngược không còn mục đó, bài và ký ức vẫn còn                          |
| Mở cùng ID từ tài khoản khác                 | Không tiết lộ cả sự tồn tại của nhận xét hoặc nguồn                       |

V5.9.2 cần xác định nơi xác nhận quyền, cách phát hiện xung đột và cách dọn tham chiếu. V6.0.1 sẽ chốt giao diện sau khi kiểm tra chi phí này.
