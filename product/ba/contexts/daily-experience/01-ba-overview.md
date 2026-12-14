# Phase 1 — Trải nghiệm hằng ngày

**Bản nháp để review.** Phạm vi gồm Hôm nay, Ghi nhanh và Tìm kiếm. Đây là một hành trình qua các tính năng hiện có. Nhật ký, Ký ức, Habit và Project vẫn quản lý dữ liệu của mình.

## Vấn đề cần giải quyết

Một người đang đi làm có vài giây để ghi lại một ý nghĩ. Tối về họ muốn tìm lại câu đó, viết tiếp và xem còn thói quen nào đến hạn. Hiện tại họ phải biết ý nghĩ được lưu ở đâu, mở đúng mục và nhớ cách quay về việc đang làm.

| Thời điểm   | Người dùng muốn                                      | Kết quả quan sát được                                                          |
| ----------- | ---------------------------------------------------- | ------------------------------------------------------------------------------ |
| Mở ứng dụng | Biết hôm nay có gì và có thể bắt đầu từ đâu          | Từ Hồ sơ đến Hôm nay bằng một lần chọn. Có thể viết ngay cả khi chưa tạo Habit |
| Đang làm dở | Giữ lại một ý nghĩ mà không mất việc đang làm        | Ghi nhanh tạo đúng một bản nháp riêng tư, đóng xong vẫn ở nguyên màn hình      |
| Quay lại    | Tìm một cụm từ khi không nhớ đó là nhật ký hay ký ức | Một lần tìm cho thấy kết quả có loại, ngày và liên kết đến bản gốc             |

## Hiện trạng và khoảng trống

- [Forge](../../../features/forge.md) đã có lịch theo múi giờ, check-in và hoàn tác. Hôm nay còn hiển thị Project đang theo đuổi, trang viết và gợi nhớ. Khi tải Ký ức lỗi, thẻ viết hiện có thể mất theo. Người dùng cần tiếp tục viết được.
- [Nhật ký](../../../features/journal.md) cho phép nhiều bài trong ngày, tiêu đề tùy chọn. Đường dẫn viết mới mở trình soạn thảo. Ghi nhanh cần giữ người dùng ở màn hình gốc và không tự sửa bài có sẵn.
- [Ký ức](../../../features/memory.md) và Nhật ký đã có tìm kiếm riêng. Chưa có một nơi tìm chung. V1 chỉ tìm hai loại này để kiểm chứng nhu cầu trước khi bổ sung công việc và thói quen.

## Thứ tự triển khai đề xuất

| Đợt            | Bàn giao                                                                                | Điều kiện chuyển tiếp                                                        |
| -------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 1A · Hôm nay   | Tách lỗi từng nguồn, phân biệt ngày nghỉ với tài khoản mới, giữ trạng thái khi qua ngày | Qua T01–T05 trong [kịch bản nghiệm thu](03-use-cases-acceptance-criteria.md) |
| 1B · Ghi nhanh | Từ vùng điều hướng đã đăng nhập, lưu một ý nghĩ vào Nhật ký                             | Qua Q01–Q05, kiểm chứng thao tác lặp và mất phản hồi sau khi lưu             |
| 1C · Tìm kiếm  | Tìm Nhật ký và Ký ức từ cùng một ô, mở đúng bản gốc                                     | Qua S01–S04 và hành trình X01, kiểm chứng bằng hai tài khoản                 |

Giữ nguyên đích đăng nhập hiện tại. Đợt này chưa bao gồm AI, tìm kiếm ngữ nghĩa, lưu ngoại tuyến, nhắc việc, tự động tạo Habit hay thay đổi cách tính tiến trình. Không phụ thuộc việc kết nối GitHub hoặc WakaTime.

## Dùng thử 14 ngày

Bắt đầu tính từ khi 1A–1C đã qua nghiệm thu. Mỗi ngày thử một lần ghi trong lúc làm việc và một lần tìm lại khi quay về. Ghi kết quả vào [nhật ký dùng thử](04-pilot.md). Không lấy số lần mở ứng dụng làm thước đo thành công.

Trước khi phát triển, cần review ba lựa chọn trong [quy tắc nghiệp vụ](02-requirements-business-rules.md) gồm nơi lưu ghi nhanh, cách xử lý một lần lưu chưa rõ kết quả và phạm vi tìm kiếm mặc định.
