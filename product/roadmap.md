# Lộ trình Magnum Opus

Mục tiêu đầu tiên là giúp người dùng ghi lại một trải nghiệm, nhận ra điều muốn thay đổi, thực hiện thay đổi đó và nhìn lại kết quả. [Danh mục tính năng](features/README.md) mô tả những gì đã có trong mã nguồn.

## Phase 0 — Nghiệm thu nền tảng

Đợt kiểm tra cục bộ ngày 14/12/2026 sử dụng database thử nghiệm riêng. Các kết quả này chỉ áp dụng cho mã nguồn đã kiểm tra.

| Phạm vi                  | Kết quả                                                                                                                           | Việc còn lại                                                                                       |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Project Work             | E2E xác nhận từ chối sửa bằng phiên bản cũ, sửa chéo tài khoản và sắp xếp theo phiên bản backlog cũ. Dữ liệu mới được giữ nguyên. | Đã kiểm tra hai tab, cảnh báo, tải lại và lưu lại. Cần đánh giá khôi phục bản nháp tự động.        |
| Garden                   | Sửa ràng buộc SQL để lưu lịch sử đổi tên cây. Test kiểm tra tên ban đầu, tên mới, ngày gieo và nội dung sự kiện.                  | Kiểm tra cảnh 3D với lịch sử dài, gồm đổi tên, tạm dừng và khôi phục.                              |
| Chronicle và On This Day | Dữ liệu mẫu tuân thủ vòng đời khi xóa và độ chính xác ngày tháng.                                                                 | Đối chiếu nhiều tháng qua ranh giới múi giờ và thay đổi lịch Habit.                                |
| Database                 | 55 migration chạy được trên database trống, Prisma không phát hiện chênh lệch schema.                                             | Đã phục hồi bản sao E2E cục bộ. Còn thử nâng cấp dữ liệu cũ và khôi phục từ bản sao ngoài máy chủ. |
| Ứng dụng                 | Đợt kiểm tra nền tảng đã qua lint, kiểm tra kiểu, unit test, build và 114 test backend. Đã thử Today với tài khoản mới.           | Đối chiếu Today với lịch sử dài và kiểm tra GitHub, WakaTime bằng nguồn thật.                      |

### Nghiệm thu trải nghiệm trên Chromium

Lượt đầy đủ qua 31/33 ca. Habit chọn sai nhóm khi danh sách đang tải, đã sửa điều kiện chờ. Routine vượt thời hạn điều hướng 5 giây một lần, chưa xác định nguyên nhân. Cả hai đều qua khi chạy lại. Các ca mở rộng cho Project Work và Garden cũng qua khi chạy riêng.

- **Project Work.** Hai tab cùng sửa một thẻ. Tab lưu sau giữ nguyên nội dung trong ô nhập và nhắc sao chép trước khi tải lại. Sau khi tải lại, người dùng xem được bản mới nhất và lưu được bản đã đối chiếu. Tải lại khi chưa sao chép vẫn làm mất phần chưa lưu.
- **Kanban.** Khi một thẻ rời cột Cần làm, client đánh lại vị trí các thẻ còn lại như server. Test hồi quy kiểm tra cả hai nút di chuyển khi cột chỉ còn một thẻ.
- **Nguồn hoạt động.** Tài khoản chưa kết nối thấy hướng dẫn đến Cài đặt cho GitHub và WakaTime. Chưa xác minh số liệu từ tài khoản thật.
- **Today và Garden.** Ở kích thước 390 × 844, kiểm tra các phần phản tư, dự án và khởi tạo canvas Three.js. Tạo Habit mới, xác nhận cây xuất hiện, biến mất khi xem ngày trước lúc tạo và xuất hiện lại khi về hôm nay. Cần kiểm tra thêm cảm ứng trên thiết bị thật.
- **Chronicle.** Đã thử chuyển từ tháng hiện tại về tháng đã đóng, chọn tháng của năm trước và điều hướng khi nhập tháng tương lai hoặc không hợp lệ.
- **Khôi phục PostgreSQL.** Chạy `pg_dump` và `pg_restore` giữa hai database E2E tách biệt. Hai bên cùng có 55 migration, 57 dòng lịch sử Garden, 3 công việc và 20 nhật ký. Đối chiếu số dòng chưa xác nhận nội dung từng bản ghi.

### Lần đầu sử dụng và điều hướng

Trên desktop, khi thu gọn thanh bên, phím Tab đi từ nút thu gọn tới liên kết Nhật ký. Tiêu đề nhóm ẩn không còn nhận tiêu điểm. [Test bàn phím](../apps/client/e2e/accessibility.spec.ts) kiểm tra cả thao tác mở liên kết bằng Enter.

[Kịch bản đăng ký](../apps/client/e2e/first-visit.spec.ts) dùng tài khoản mới, email dài và màn hình 360 × 800. Sau khi đăng nhập, người dùng mở Hôm nay từ Hồ sơ, thấy lối vào nhật ký và tạo thói quen. Menu di động đánh dấu trang hiện tại, trả tiêu điểm về nút mở khi nhấn Escape và tự đóng khi chọn Nhật ký.

Trước khi sửa, thanh chuyển tháng của Chronicle làm trang rộng 450 px và đẩy nút Chọn tháng ra ngoài màn hình. Dòng trạng thái tháng có độ tương phản 4,01:1. Sau khi cho nhóm nút xuống dòng và bỏ lớp giảm độ đậm, nút nằm trọn trong màn hình và axe không còn báo lỗi tương phản.

Đã kiểm tra độ rộng và chạy axe theo nhóm quy tắc WCAG 2.0 và 2.1 mức A, AA trên 11 trang gồm Hôm nay, Nhật ký, Ký ức, Dòng thời gian, Thói quen, Nếp sinh hoạt, Project, Chronicle, Khu vườn, Cài đặt và Hồ sơ. Phạm vi này chỉ bao gồm trạng thái tài khoản mới trên Chromium. Cần thử thêm trình đọc màn hình, thiết bị cảm ứng thật và dữ liệu dài.

Chỉ kết thúc Phase 0 sau khi kiểm tra các luồng còn lại, ghi lại lỗi và xử lý các lỗi chặn người dùng hoặc làm sai lệch dữ liệu.

## Các mốc tiếp theo

1. **[Trải nghiệm hằng ngày](ba/contexts/daily-experience/01-ba-overview.md).** Đang phân tích Hôm nay, Ghi nhanh và Tìm kiếm. [Nghiệm thu](ba/contexts/daily-experience/03-use-cases-acceptance-criteria.md) trước khi [dùng thử 14 ngày](ba/contexts/daily-experience/04-pilot.md).
2. **Thấu hiểu.** Từ một lần nhìn lại tuần, lưu một nhận xét cá nhân có liên kết về nhật ký hoặc ký ức gốc.
3. **Thay đổi.** Từ nhận xét đó, thử một hành động có thời hạn rồi đánh giá kết quả bằng trải nghiệm thực tế.
4. **Nhìn lại dài hạn.** Mở rộng Chronicle và Garden sau khi kiểm chứng khả năng tái dựng lịch sử.
5. **Mở rộng.** Đánh giá mobile, tìm kiếm ngữ nghĩa và các nguồn dữ liệu mới dựa trên nhu cầu ghi nhận được khi dùng thử.
