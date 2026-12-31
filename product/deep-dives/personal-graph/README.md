# 13 · Personal Graph — Điều này bắt nguồn từ đâu?

01/01/2027 · [Mốc mã nguồn 2daebbc](https://github.com/trhgatu/magnum-opus/commit/2daebbc) · [Bằng chứng](evidence.md) · [Ca nghiệm thu](acceptance.md)

**Đề xuất cho The Awakening.** Từ một nhận xét, người dùng tìm được đúng trang đã dẫn đến nó. Nhiều tháng sau, khi tình cờ đọc lại trang đó, họ cũng tìm được những cách hiểu khác nhau của mình. Mỗi bước phải trả lời được “Vì sao hai thứ này đi cùng nhau?”.

## Một ví dụ có thể đi từ cả hai đầu

Tác giả viết trang J về một buổi quay lại bản thảo. Từ J, họ lưu ký ức M về lần gửi bản đầu tiên. Khi nhìn lại tuần, họ viết hai nhận xét.

- I1 “Để lại một câu hỏi cuối buổi giúp mình bắt đầu dễ hơn”. Tác giả chọn J và M làm nguồn.
- I2 “Có lẽ hôm ấy mình viết được vì có một khoảng yên tĩnh”. Tác giả chỉ chọn J.

| Điểm xuất phát | Cách đọc           | Kết quả  |
| -------------- | ------------------ | -------- |
| I1             | Dựa trên           | J và M   |
| J              | Ký ức từ trang này | M        |
| J              | Được nhắc trong    | I1 và I2 |
| M              | Được nhắc trong    | I1       |
| I2             | Dựa trên           | J        |

M có nguồn là J. I2 cũng dựa trên J. Điều đó chưa đủ để nói I2 dựa trên M. Nếu người dùng muốn khám phá xa hơn, hiển thị từng bước “M → trang gốc J → nhận xét I2”. Ghi rõ quan hệ trực tiếp và đường đi qua nguồn khác. Không mặc định hai nhận xét đồng ý với nhau.

Nếu J bị xóa vĩnh viễn, M vẫn còn. I1 vẫn dẫn trực tiếp tới M. I2 giữ lời tự viết, cho biết hiện không còn nguồn và cho phép chọn lại. Không dùng J làm cầu nối ẩn để gợi ý I2 từ M.

## Những quan hệ đã có và điều còn thiếu

| Quan hệ                       | Ý nghĩa                                         | Ai có quyền thay đổi?                                                                    |
| ----------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Mood → Journal                | Nhãn cảm xúc của trang                          | Nghiệp vụ Mood và vòng đời Journal                                                       |
| Memory → Journal              | Ký ức được lưu từ một trang tùy chọn            | Memory xác nhận nguồn khi tạo. Xóa trang vĩnh viễn gỡ tham chiếu                         |
| Habit ↔ Routine               | Thành viên và thứ tự có hiệu lực theo thời gian | Routine giữ lịch sử thêm, rút. Cần ngày tham chiếu khi xem quá khứ                       |
| Work Item → Project           | Công việc thuộc dự án                           | Project Work giữ quyền sở hữu. Cùng ngày với một Cycle chưa chứng minh có trong kế hoạch |
| Timeline → nguồn              | Mốc dẫn về dữ liệu gốc                          | Timeline quản lý cách đọc mốc. Một mốc không tự tạo thêm một nguồn độc lập               |
| Insight → Journal hoặc Memory | Người dùng chọn căn cứ cho một nhận xét         | Đề xuất V6.0.1. Insight quản lý liên kết, nguồn quyết định khả năng đọc                  |

Ví dụ, không thể áp dụng một lệnh “gỡ kết nối” chung cho mọi hàng. Bỏ dẫn chứng khỏi Insight chỉ sửa lời dẫn. Rút Habit khỏi Routine có ngày hiệu lực. Chuyển Work Item sang dự án khác cần quy tắc nghiệp vụ riêng.

## Trải nghiệm đầu tiên

1. Ở Weekly Reflection, chọn ít nhất một Journal hoặc Memory hợp lệ khi lưu Insight mới. Cho phép thoát mà không lưu. Hiển thị loại, tiêu đề được phép đọc và ngày có nhãn rõ để phân biệt hai nguồn trùng tên.
2. Trong Insight, mở mục **Dựa trên**. Nếu nguồn có phiên bản mới, báo trước khi mở. Revision tăng không chứng minh câu chữ đã đổi. Chỉ cập nhật phiên bản đã đối chiếu khi người dùng xác nhận.
3. Trên trang nguồn, thêm mục **Được nhắc trong** cạnh các nhóm liên quan khác. Đếm nhận xét riêng biệt mà người dùng được đọc. Xem hết bằng phân trang, mở đúng nhận xét và quay lại cùng bộ lọc, vị trí cuộn và tiêu điểm bàn phím.
4. Khi nguồn lỗi tạm thời, giữ lời đang soạn và cho thử lại. Khi mất quyền, bỏ cả tên, đoạn trích, đường dẫn, số đếm và gợi ý suy ra từ nguồn. Không biến lỗi mạng thành lệnh gỡ liên kết.

**Phép thử ngay trên sản phẩm hiện có.** Tạo bảy ký ức giả từ một trang, đặt ký ức cần tìm ngoài sáu mục đầu. Thử mở nó từ trang gốc rồi trở lại đúng vị trí. Hiện phần dư chỉ báo số lượng. Thử đường “Xem tất cả” có bộ lọc theo trang trước khi dựng giao diện sơ đồ.

## Thiết kế tối thiểu cho V5.9.2

- Một bản ghi liên kết gồm chủ sở hữu, id Insight, loại nguồn, id nguồn, revision đã xem và lúc gắn. Duy nhất theo bốn trường đầu. Chỉ mục chiều ngược bắt đầu bằng chủ sở hữu, loại và id nguồn. Cả hai đường đọc dùng cùng bản ghi.
- Với hai loại nguồn cố định, cân nhắc hai bảng liên kết có khóa ngoại cụ thể. Nếu dùng chung một bảng với loại và id, cần kiểm chứng cách giữ toàn vẹn khi nguồn bị xóa đồng thời. Trước khi chọn, thử tạo, xóa, khôi phục và tra ngược cho cả hai loại. Không sao chép quan hệ Mood hay Routine vào bảng này.
- Khi lưu, lấy chủ sở hữu từ phiên, kiểm tra quyền của Insight lẫn từng nguồn và kiểm tra revision trong cùng ranh giới ghi. Nếu một nguồn đổi, không âm thầm lưu phần còn lại. Giữ bản nháp trong phiên để chọn lại. Hai tab cùng sửa phải phát hiện xung đột trên Insight.
- Khi đọc, giới hạn theo chủ sở hữu từ đầu. Lấy dữ liệu theo lô từng loại. Lọc quyền trước khi tính tổng, phân trang và tạo bản xem trước. Sắp xếp ổn định theo thời điểm gắn và định danh. Khi truy vấn nhiều bước, kiểm tra từng bước, giới hạn độ sâu và số mục, tránh lặp lại nút đã đi qua.
- Khi nguồn vào thùng rác, ẩn đường truy cập. Khôi phục phải kiểm tra lại trạng thái và quyền. Khi xóa vĩnh viễn, dọn liên kết, chỉ mục và bộ nhớ đệm. Kết quả đến muộn không được làm liên kết xuất hiện trở lại. Xóa Insight giữ nguyên mọi nguồn.

## Khi nào mới cần một lớp dùng chung?

Đầu tiên đo xem người dùng có tìm đúng nguồn, quay lại đúng nhận xét và giải thích được liên kết hay không. Ghi số lần mở nhầm, ngõ cụt và số truy vấn khi tăng từ một lên nhiều nguồn. Không ghi nội dung riêng vào log đo lường.

Nếu Knowledge và Project cũng cần cùng quy tắc dẫn nguồn, kiểm tra quyền và tra ngược, thử dùng chung phần đọc. Nếu người dùng thường xuyên cần tìm qua nhiều bước, đo truy vấn trên PostgreSQL trước khi chọn công nghệ lưu trữ khác. Sơ đồ trực quan chỉ đáng làm khi giúp giải một câu hỏi cụ thể tốt hơn danh sách.

Trong Living World, một ký ức ở Garden có thể mở đường tới trang Journal và nhận xét tại đài quan sát. Cảnh chỉ mở các điểm đến đang được phép đọc. Danh sách văn bản phải đi được cùng hành trình khi tắt WebGL.
