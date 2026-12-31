# 08 · Work Item — Lần trước mình dừng ở đâu?

31/12/2026 · [Mốc mã nguồn 2daebbc](https://github.com/trhgatu/magnum-opus/commit/2daebbc) · [Bằng chứng](evidence.md) · [Ca nghiệm thu](acceptance.md)

**Đề xuất cho The Awakening.** Sau một tuần gián đoạn, người dùng mở Today, nhận ra việc nào đã có thể làm tiếp, tìm đúng tài liệu và biết bước đầu tiên. Sau một năm, họ vẫn phân biệt được điều từng dự tính, việc thực sự đã làm và lý do phải làm lại.

## Một thẻ, ba kỳ

Ví dụ giả định tiếp nối dự án viết sách. Thẻ “Gửi chương mở đầu cho nhóm đọc thử” giữ nguyên định danh.

| Mốc       | Điều xảy ra                                                          | Điều cần đọc lại                                                                           |
| --------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Kỳ 1      | Tác giả chọn thẻ vào kế hoạch rồi bắt đầu biên tập                   | Đã dự tính gửi trong kỳ 1. Việc chọn phạm vi cần được ghi riêng                            |
| Cuối kỳ 1 | Chờ bản minh họa, sau đó chờ quyền sử dụng ảnh                       | Một lần bị chặn, hai lý do nối tiếp. Bước tiếp theo là kiểm tra thư cấp phép               |
| Kỳ 2      | Nhận giấy phép, gửi bản B và đánh dấu xong                           | Có một lần hoàn thành. Thư đã gửi là bằng chứng. Mức độ hài lòng của độc giả vẫn chưa biết |
| Kỳ 3      | Độc giả không mở được tệp. Tác giả mở lại thẻ, sửa quyền rồi gửi lại | Hai lần hoàn thành, một thẻ, một lần mở lại. Giữ được thông tin lần gửi đầu                |

Nếu tác giả muốn thử một chương khác với một nhóm độc giả khác, tạo thẻ mới và liên kết thẻ trước. Nếu cùng một cam kết vẫn chưa được đáp ứng, mở lại thẻ cũ. Hãy để người dùng chọn khi ranh giới chưa rõ.

## Ba cách nhìn cùng một công việc

**Bảng Project** phục vụ quyết định làm gì tiếp theo. Thứ tự TODO là ưu tiên hiện tại. Đưa việc về TODO không khôi phục được vị trí lịch sử. Khi đóng kỳ, đề xuất cho người dùng xem việc còn dở và chọn tiếp tục, để trong backlog hoặc hủy. Không tự nhân bản thẻ hay buộc dọn sạch bảng mới được đóng.

**Today** phục vụ lần quay lại. Với thẻ đang chờ, hiển thị điều đang chờ và thời điểm người dùng muốn kiểm tra lại nếu có. Đến ngày đó chỉ đưa ra lời nhắc. Người dùng xác nhận đã gỡ vướng. Chọn việc cho hôm nay không đổi trạng thái, thứ tự backlog hay ngày đích của Cycle. Nếu Project tạm nghỉ, cho phép tìm thủ công và ẩn khỏi gợi ý mặc định.

**Timeline và Chronicle** phục vụ nhìn lại. Kể cả lần hoàn thành đầu và lần sửa sau khi mở lại. Cho phép đi từ một mốc về đúng thẻ và bằng chứng còn truy cập được. Tránh dùng tiêu đề hiện tại như nguyên văn tiêu đề trong quá khứ. Trong Workshop, chỉ đưa những thành quả người dùng chọn lên bàn trưng bày.

## Phạm vi và cách đếm

| Câu hỏi                                   | Cách trả lời đề xuất                                                                                                                          |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Dự định làm trong kỳ nào?                 | Lưu lần chọn hoặc rút thẻ khỏi phạm vi theo Project, Cycle, Work Item và thời điểm. Phân biệt kế hoạch đầu kỳ với việc bổ sung giữa kỳ        |
| Khi nào đã hoàn thành?                    | Đếm chuyển trạng thái vào DONE trong khoảng từ lúc mở đến trước lúc đóng. Sự kiện đúng ranh giới chỉ tính một lần. Giữ riêng sự kiện ngoài kỳ |
| Bao nhiêu việc khác nhau từng hoàn thành? | Đếm định danh thẻ riêng biệt trong các lần vào DONE của khoảng xét. Không cộng số thẻ riêng biệt từng kỳ để ra tổng năm                       |
| Cuối kỳ còn bao nhiêu việc xong?          | Xét trạng thái từng thẻ tại mốc đóng trong tập đã chọn. Chỉ tái dựng khi lịch sử đủ và thứ tự rõ. Báo chưa xác định nếu thiếu dữ liệu         |
| Bị chặn mất bao lâu?                      | Giao khoảng BLOCKED với kỳ đang xem, tách phần còn mở. Đây là thời gian lịch đã trôi qua, không phải giờ lao động                             |

Ngày tạo, ngày cập nhật và chữ “Cycle” trong mô tả đều không chứng minh cam kết. Với thẻ cũ, cho phép hiển thị “chưa rõ phạm vi”. Không tự suy ngược kế hoạch. Không dùng tỷ lệ thẻ DONE làm phần trăm đạt Outcome.

## Thử gì trước?

1. **Thử tiếp tục công việc bằng dữ liệu hiện có.** Dùng một dòng “Làm tiếp…” trong mô tả và lý do chờ hiện tại. Cho người dùng mở lại từ bảng sau một tuần. Đo thời gian đến hành động đầu tiên, số lần tìm nhầm tài liệu và số lần phải đọc lại toàn bộ trao đổi. So với các thẻ tương tự không có dòng hướng dẫn.
2. **Nếu mất bối cảnh khi đổi lý do**, thử ghi nhận thay đổi lý do và ghi chú mở lại tùy chọn. Phân biệt sự kiện nội dung với chuyển trạng thái. Cho phép liên kết Journal khi cần giải thích dài, không sao chép nội dung nhạy cảm. Một PR được merge chỉ là tín hiệu để người dùng kiểm tra tiêu chí hoàn thành.
3. **Nếu cần đánh giá cam kết**, thử chọn phạm vi tại lúc mở và rà soát lúc đóng Cycle. Lưu lịch sử thêm, rút độc lập với thứ tự TODO. Giữ một thẻ xuyên nhiều kỳ. Trước khi thêm phụ thuộc giữa các thẻ, kiểm tra bao nhiêu lý do chờ thực sự trỏ đến một thẻ khác.

## Việc không thuộc dự án

“Gọi thợ sửa vòi nước” cần một lần hành động. “Đi bộ mỗi sáng” thuộc Habit. “Chuẩn bị trước khi viết” có thể là Routine. “Có lẽ nên viết sách” có thể bắt đầu ở Journal. Một lần thực hiện Routine không tự kết thúc thẻ.

Thử ghi nhanh việc độc lập trong luồng hiện có rồi quan sát người dùng có thường xuyên cần hẹn lại, theo dõi và hoàn tất mà không có Project hay không. Nếu có, đánh giá nơi quản lý việc cá nhân và luồng chuyển vào Project có giữ lịch sử. Tránh ép người dùng tạo dự án giả hoặc bỏ ràng buộc projectId trước khi xác định quyền sở hữu, cách xóa và cách tìm lại.
