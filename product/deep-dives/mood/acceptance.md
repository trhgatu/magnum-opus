# Mood · Kịch bản nghiệm thu đề xuất

[Tuần mẫu](README.md) · [Căn cứ và cách tính](evidence.md)

Dùng dữ liệu giả, hai tab của tài khoản A và một phiên riêng của B. Ghi phiên bản, múi giờ, trạng thái bài, ID thử, revision hai bên, kỳ tổng hợp và sai khác. Không đưa ghi chú thật vào báo cáo. Các ca dưới đây chưa được chạy xuyên hệ thống trong đợt phân tích.

## V5.9.2–4 · Nền tảng

| Ca   | Thao tác                                                                      | Đối chiếu                                                                                                                      |
| ---- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| MO01 | Lưu bài không Mood, sau đó chọn Trung tính không cường độ                     | Phân biệt không có bản ghi với nhãn NEUTRAL. Bỏ trống cường độ vẫn lưu được                                                    |
| MO02 | Thử 1, 5, 0, 6 và 2,5. Thử ghi chú trắng, 500 và 501 ký tự                    | Chỉ nhận số nguyên trong thang. Ghi chú trắng thành null. Giữ nội dung khi nhập sai                                            |
| MO03 | Bài mới được tạo thành công nhưng yêu cầu lưu Mood mất phản hồi               | Mở lại và đối chiếu trước khi thử tiếp. Không nhân đôi bài. Không báo lưu cả hai khi mới xác nhận một                          |
| MO04 | Hai tab cùng sửa một Mood rồi thử gỡ với revision cũ                          | Giữ bản mới nhất, báo xung đột. Kiểm tra revision bài riêng với Mood                                                           |
| MO05 | Chốt, mở lại, đổi nhãn rồi chốt lại                                           | Đọc được khi chốt. Chỉ sửa khi DRAFT. Tổng hợp tính mới chỉ lấy một nhãn hiện hành của bài đủ điều kiện                        |
| MO06 | Bài tạo 31/12, thêm Mood và chốt ngày 01/01. Tính tháng trước và sau khi chốt | Phân biệt kết quả tính mới theo tháng tạo với snapshot đã có. So cả hai phía nửa đêm                                           |
| MO07 | Đưa bài vào thùng rác, khôi phục rồi xóa hẳn                                  | Không tính bài trong thùng rác khi tổng hợp mới. Khôi phục về đúng trạng thái. Xóa hẳn không còn Mood và không gắn sang Memory |
| MO08 | Đổi từ A sang B giữa khi tải hoặc lưu                                         | Không có nhãn, ghi chú, nội dung đang soạn hoặc kết quả tổng hợp của A trong phiên B                                           |

## V6.0.0–1 · Weekly Reflection và Insight

| Ca   | Thao tác                                                                      | Kỳ vọng đề xuất                                                                                                                                |
| ---- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| MO09 | Dùng tuần mẫu, đổi thứ tự hai nhãn đầu, thêm hai Memory cho cùng một bài      | Vẫn có 4 trên 5 bài, 2 ngày ghi nhận và hai nhãn cùng 2 bài. Không nhân đôi khi nối dữ liệu                                                    |
| MO10 | Mở tuần trống, tuần chỉ có nháp, tuần có bài nhưng thiếu Mood và tuần lỗi tải | Phân biệt bốn tình huống. Không gán điểm 0 hay nhãn Trung tính. Không suy ra cảm xúc cho ngày trống                                            |
| MO11 | Mở tuần qua mốc đổi giờ tại New York, tạo bài ngay trước và đúng đầu tuần sau | Mỗi bài chỉ thuộc một tuần. Chọn nhãn trả đúng tập bài và ngày theo tài khoản                                                                  |
| MO12 | Tạo nhận xét từ bài, mở lại bài và thay Mood, gỡ rồi thêm lại cùng nhãn       | Giữ lời tự viết, kiểm tra lại nguồn. Nếu có tham chiếu ngữ cảnh Mood, nhận ra bản ghi mới kể cả khi revision trùng. Gỡ không để lại ghi chú cũ |

**Phỏng vấn sau thử.** Hỏi “Hai bài Buồn cho biết điều gì?” và “Có thể biết cảm xúc của những ngày còn lại không?”. Nếu người đọc suy ra hai ngày buồn hoặc cả tuần buồn, sửa cách ghi đơn vị và phạm vi trước khi mở rộng biểu đồ.
