# Knowledge · Một ý có thể có nhiều căn cứ

[Tổng quan](README.md) · [Personal Graph](../../domain-strategy/05-personal-graph.md) · [Quyền dữ liệu](../../domain-strategy/06-data-ownership.md)

Đây là mô hình nghiệp vụ đề xuất. Tên gọi mô tả vai trò của thông tin. Một vai trò chưa mặc nhiên cần bảng, API hay mục điều hướng riêng.

## Đơn vị cần giữ

| Thành phần         | Nội dung tối thiểu                                                                  | Ranh giới                                                                           |
| ------------------ | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Nguồn              | Loại, tên nhận biết, người tạo nếu biết, phiên bản hoặc ngày truy cập, cách tìm lại | Một tác phẩm có nhiều ấn bản. Hai URL giống nhau không chứng minh nội dung chưa đổi |
| Vị trí             | Nguồn cụ thể và trang, mục, mốc thời gian hoặc commit                               | Trích đoạn do người dùng chọn là tùy chọn. Đổi ấn bản không tự chuyển số trang      |
| Ghi chú            | Cách hiểu bằng lời riêng, phạm vi áp dụng, thời điểm                                | Có thể khởi đầu từ quan sát cá nhân. Ghi rõ điều chưa kiểm chứng                    |
| Câu hỏi và ý tưởng | Điều muốn biết hoặc thử tiếp                                                        | Có thể giữ mở. Không tự biến thành công việc hoặc lời khẳng định                    |
| Khái niệm          | Tên, nghĩa trong ngữ cảnh và tên gọi thay thế                                       | Chủ đề dùng để gom. Trùng tên chưa đủ để hợp nhất hai nghĩa                         |
| Lần áp dụng        | Ghi chú được dùng, phiên bản, ngữ cảnh, quyết định, kết quả khi có                  | Có thể ghi “đã cân nhắc và không áp dụng” kèm lý do. Project vẫn sở hữu quyết định  |

## Liên kết và lịch sử

- Một ghi chú có thể dựa vào nhiều vị trí. Một vị trí có thể được diễn giải theo nhiều cách. Phân biệt “dựa trên”, “phản biện”, “áp dụng vào” và “thay thế”. Chỉ gắn khi chủ nhân xác nhận.
- Lưu một quan hệ có hướng. Từ đích đọc ngược cùng quan hệ theo quyền hiện tại. Chống trùng theo chủ, hai đầu, loại quan hệ và vị trí nếu có. Một nguồn vừa hỗ trợ vừa giới hạn một nhận định là hợp lệ.
- Gợi ý từ khóa hay cùng chủ đề không tạo bằng chứng. Khi lần theo các ghi chú tham chiếu vòng, dừng ở mục đã thăm. Không nhân số nguồn vì có nhiều đường tới cùng một phép đo.
- Sửa lỗi chính tả giữ danh tính ghi chú. Khi thay đổi kết luận đã dùng, đề xuất lưu mốc do người dùng xác nhận, ghi lý do và gắn bản mới với bản trước. Quyết định cũ dẫn về mốc đã dùng nếu còn được phép, kèm lối mở cách hiểu hiện tại.
- Nếu chưa triển khai lưu phiên bản, chỉ hiển thị “nguồn đã thay đổi” khi có căn cứ. Không giả lập nội dung trước đây từ số revision. Ghi chú độc lập có thể còn sau khi gỡ nguồn nhưng cần đánh dấu không còn kiểm tra được căn cứ.

## Bài thử ngoài phần mềm

Một người học vẽ đọc một mục về bóng đổ ở trang 42 của cuốn sách giả định, bản A. Người học ghi “thử dùng một nguồn sáng để quan sát hướng bóng”, áp dụng trong hai bức ký họa và lưu ảnh do mình vẽ. Bức thứ hai ở ngoài trời có ánh sáng phản xạ khiến cách giải thích cũ chưa đủ.

Giữ một ghi chú, hai lần áp dụng và một câu hỏi về ánh sáng phản xạ. Khi chuyển sang bản B, người học tìm thấy mục tương ứng ở trang 57. Lưu vị trí mới bên cạnh vị trí cũ. Nếu chưa tìm thấy trang tương ứng, giữ trạng thái chưa đối chiếu. Không thay trang 42 trong quyết định cũ.

## Quyền riêng tư và vai trò AI

| Trường hợp                            | Kỳ vọng                                                                                                                                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thêm URL                              | Lưu tham chiếu khi được chọn. Không tự truy cập, tải nội dung, gửi URL cho dịch vụ bên ngoài hay dùng URL riêng tư làm nhãn công khai                                                 |
| Nguồn bên ngoài mất hoặc đổi nội dung | Phân biệt “không truy cập được” với “đã kiểm chứng”. Giữ vị trí và ngày truy cập nếu còn quyền. Không tạo lại trích đoạn bị thiếu                                                     |
| Nguồn nội bộ vào thùng rác            | Kiểm tra quyền ở cả hai đầu khi đọc, tìm kiếm, đếm và xuất. Ẩn siêu dữ liệu, trích đoạn, gợi ý và liên kết có thể làm lộ nguồn                                                        |
| Xóa hẳn                               | Dọn dữ liệu dẫn xuất, chỉ mục và trích đoạn lệ thuộc. Giải thích trước phần tự viết độc lập nào được giữ. Đối chiếu cả bản phục hồi                                                   |
| Xuất thư viện                         | Xem trước phạm vi, giữ quan hệ được chọn và định dạng đọc độc lập. Không tự đóng gói tệp, nguồn riêng hoặc nội dung không có quyền phân phối                                          |
| Trợ lý tương lai                      | Chỉ đọc nguồn được cho phép. Phân biệt lời gốc, diễn giải của người dùng và gợi ý của AI. Dẫn đúng vị trí hoặc báo thiếu. Không tự sửa kết luận, xác nhận quan hệ hay gửi tài liệu đi |

Trước khi mở rộng [Insight V6.0.1](../../domain-strategy/05-personal-graph.md) ngoài Journal và Memory, kiểm tra cùng quy tắc bằng hai tài khoản, nguồn mất quyền và kết quả đến muộn.
