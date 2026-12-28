# Quyền giữ lại và quyền quên

Đây là yêu cầu thiết kế và nghiệm thu. Việc hỗ trợ xuất toàn bộ thế giới và lưu trữ ngoại tuyến vẫn cần nghiên cứu.

| Quyết định của chủ nhân         | Kỳ vọng có thể kiểm tra                                                                                                               |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Ẩn một ký ức khỏi Garden        | Đèn biến mất, ký ức gốc vẫn còn trong Memory                                                                                          |
| Chuyển nguồn vào thùng rác      | Không cho mở qua ID cũ, tìm kiếm hoặc ngày quá khứ. Khôi phục phải xét lại quyền và lựa chọn ẩn                                       |
| Xóa vĩnh viễn                   | Rà liên kết, bản xem trước, chỉ mục, bộ nhớ đệm và dữ liệu dẫn xuất. Sự kiện trễ không được tạo lại nội dung                          |
| Đổi tài khoản khi bảng đang tải | Xóa nội dung phiên trước, bỏ phản hồi đến muộn. Tài khoản B không thấy tên, ngày hay ảnh của A                                        |
| Xuất hoặc để lại di sản         | Chỉ đưa vào nội dung đã chọn, có bản xem trước, phạm vi thời gian và tệp mô tả định dạng. Loại bí mật tích hợp và nguồn ngoài phạm vi |

V5.9.4 dùng hai tài khoản và nội dung giả để thử cả đường dẫn trực tiếp lẫn bản khôi phục. Trước khi đưa dữ liệu khôi phục ra phục vụ, áp dụng lại yêu cầu xóa. Cần xác định thời hạn lưu bản sao và cách xử lý khi phục hồi trước khi cam kết thời gian xóa.

Nếu có trợ lý trong tương lai, chủ nhân chọn dùng, chọn phạm vi nguồn và có thể thu hồi. Tách lời người viết khỏi suy luận, cho phép mở nguồn và báo khi thiếu bằng chứng.
