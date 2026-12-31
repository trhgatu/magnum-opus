# 10 · Ca nghiệm thu đề xuất

[Phân tích](README.md) · [Bằng chứng](evidence.md)

Bao gồm hành vi cần bảo toàn và đề xuất mới. Chưa chạy trọn bộ.

| Ca  | Thao tác                                              | Kết quả mong đợi                                                  |
| --- | ----------------------------------------------------- | ----------------------------------------------------------------- |
| 01  | Tạo Journal nháp rồi niêm phong hôm khác              | Chỉ có mốc niêm phong với nhãn rõ và liên kết đúng                |
| 02  | Niêm phong gần nửa đêm UTC                            | Thời điểm hiển thị đúng ngày theo múi giờ tài khoản               |
| 03  | Nhập ngày lịch 29/02/2024, đổi múi giờ                | Giữ nguyên ngày, không thêm giờ                                   |
| 04  | Chỉ nhập tháng 8/2024                                 | Không thành tháng 7, không hiển thị ngày 1                        |
| 05  | Chỉ nhập năm 2018                                     | Hai múi giờ đều chỉ hiện 2018                                     |
| 06  | Không biết ngày, Outbox xử lý hôm sau                 | Nằm ở nhóm chưa rõ, không dùng ngày xử lý làm ngày xảy ra         |
| 07  | Sửa năm thành tháng rồi chuyển sang năm khác          | Di chuyển đúng nhóm, tổng và trang sau đồng bộ, không tạo bản sao |
| 08  | Sự kiện tạo đến sau sửa hoặc giao lại                 | Giữ phiên bản hiện hành, một mốc duy nhất                         |
| 09  | Đổi tiêu đề và giữ ngày                               | Thấy tên hiện tại, không tạo trải nghiệm mới                      |
| 10  | Nguồn còn nhưng không có tiêu đề                      | Vẫn mở được, phân biệt với nguồn đã mất                           |
| 11  | Đưa nguồn vào thùng rác rồi khôi phục nếu được hỗ trợ | Không lộ tiêu đề trong thời gian bị ẩn, khôi phục không nhân đôi  |
| 12  | Xóa vĩnh viễn Journal có Memory độc lập               | Mốc Journal không mở được, Memory còn quyền vẫn tìm được          |
| 13  | Hai chủ sở hữu có mốc cùng giờ                        | Danh sách, tổng, bộ lọc và tiêu đề chỉ thuộc người đang xem       |
| 14  | Lọc Memory từ trang cuối của danh sách chung          | Về trang đầu, tổng đúng theo lọc. Quay lại từ nguồn giữ bộ lọc    |
| 15  | Nhiều mốc cùng giờ qua hai trang, dữ liệu không đổi   | Không trùng hoặc mất mốc, không suy ra thứ tự thực tế từ id       |
| 16  | Lọc tháng khi có mốc chỉ nhớ năm                      | Không tính mốc chỉ nhớ năm vào tổng tháng                         |
| 17  | Hai lần hoàn thành một thẻ và một lần giao lại        | Nếu thêm Work Item, giữ hai lần hoàn thành riêng biệt             |
| 18  | Gỡ một mốc khỏi một trong hai chương                  | Nguồn, Timeline và chương còn lại không bị ảnh hưởng              |
