# Lộ trình Magnum Opus

Mục tiêu đầu tiên là giúp người dùng ghi lại một trải nghiệm, nhận ra điều muốn thay đổi, thực hiện thay đổi đó và nhìn lại kết quả. [Danh mục tính năng](features/README.md) mô tả những gì đã có trong mã nguồn.

## Cycle #6 — The Awakening

Từ 27/12/2026 đến 07/02/2027. Mục tiêu là nhìn lại một tuần, lưu một điều nhận ra có nguồn gốc rõ ràng và bước đến một cây trong Garden để xem lịch sử của chính thói quen đó.

- V5.9.0 mở đầu với [kiểm kê sản phẩm](baseline.md) và [danh mục màn hình, dữ liệu, API](baseline-inventory.md).
- V5.9.1 đặt [tuyên ngôn Living World](living-world/00-manifesto.md) và [hướng đi dài hạn](living-world/10-evolution-roadmap.md).
- V5.9.1.1 [phân tích nghiệp vụ](domain-strategy/00-overview.md) và chuyển [các giả định cần kiểm chứng](domain-strategy/08-priority-roadmap.md) sang V5.9.2.
- V5.9.2 [review kiến trúc và nợ kỹ thuật](architecture-review/README.md) cho [Living World](living-world/05-world-architecture.md), [lịch sử](living-world/06-time-and-history.md) và [hiệu năng](living-world/09-performance-strategy.md). V5.9.3 nghiệm thu xuyên module. V5.9.4 kiểm tra tính nhất quán và [quyền kiểm soát dữ liệu](living-world/08-privacy-and-ownership.md).
- V6.0.0–V6.0.1 triển khai Weekly Reflection và lưu nhận xét cá nhân. V6.0.2–V6.0.4 chuẩn bị chuyển camera, đi bộ và tương tác với cây.

Các mục trên là phạm vi dự kiến. Giữ lại kết quả Phase 0 bên dưới để đối chiếu khi nghiệm thu.

## Phase 0 — Nghiệm thu nền tảng

Đợt kiểm tra cục bộ ngày 14/12/2026 sử dụng database thử nghiệm riêng. Các kết quả này chỉ áp dụng cho mã nguồn đã kiểm tra.

| Phạm vi                  | Kết quả                                                                                                                           | Việc còn lại                                                                                |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Project Work             | E2E xác nhận từ chối sửa bằng phiên bản cũ, sửa chéo tài khoản và sắp xếp theo phiên bản backlog cũ. Dữ liệu mới được giữ nguyên. | Đã kiểm tra hai tab, cảnh báo, tải lại và lưu lại. Cần đánh giá khôi phục bản nháp tự động. |
| Garden                   | Đã sửa ràng buộc SQL khi đổi tên cây và kiểm tra API với 261 tuần lịch sử.                                                        | Đối chiếu cảnh 3D trên thiết bị thật với dữ liệu lịch sử dài.                               |
| Chronicle và On This Day | Đã kiểm tra nhật ký qua các mốc đổi tháng, ngày nhuận và giờ mùa hè.                                                              | Đối chiếu khi người dùng đổi múi giờ sau khi đã có lịch sử.                                 |
| Database                 | Đã thử cả 55 migration trên database trống và nâng cấp bản sao E2E từ migration 54 lên 55.                                        | Khôi phục từ bản sao ngoài máy chủ.                                                         |
| Ứng dụng                 | Đợt kiểm tra nền tảng đã qua lint, kiểm tra kiểu, unit test, build và 114 test backend. Đã thử Today với tài khoản mới.           | Đối chiếu Today với lịch sử dài và kiểm tra GitHub, WakaTime bằng nguồn thật.               |

### Tính nhất quán giữa các module

- [Luồng check-in](../apps/server/test/garden.e2e-spec.ts) tạo một Habit hằng ngày trong Routine. Khi ghi dấu rồi hoàn tác, test đối chiếu trạng thái trên Today, tỷ lệ hoàn thành của cả Habit và Routine trong Chronicle và tuần tương ứng của cây sau khi xử lý sự kiện. Test còn kiểm tra lưu trữ, khôi phục, đưa vào thùng rác, lấy lại và xóa vĩnh viễn trên Today và Garden.
- [Thay đổi lịch giữa tháng](../apps/server/test/chronicle.e2e-spec.ts) dùng hai phiên bản lịch của cùng một Habit. Từ 15/8/2026, lịch hằng ngày đổi sang thứ Hai. Cả Habit và Routine có 17 lượt đến hạn trong tháng 8, gồm 14 ngày đầu và ba thứ Hai. Tỷ lệ hoàn thành kỳ vọng là 2/17 trong tháng 8 và 1/2 tính đến 15/9.

### Dữ liệu nhiều năm và ranh giới tháng

- [Chronicle](../apps/server/test/chronicle.e2e-spec.ts) dùng 1.826 nhật ký vào nửa đêm theo giờ Kathmandu từ 2021 đến hết 2025. Test đối chiếu tháng đầu, tháng cuối, tháng 2 của năm thường và năm nhuận, cùng tháng trống ngay sau đó.
- Tại Asunción, đồng hồ nhảy từ 23:59:59 ngày 30/9/2023 sang 01:00 ngày 1/10. Trước khi sửa, Chronicle tính nhầm giờ cuối tháng 9 sang tháng 10. Test đối chiếu cả số bài và cảm xúc ở hai phía mốc chuyển giờ. Bản sửa chỉ tác động đến các kỳ được tính mới, không viết lại snapshot đã lưu.
- [Garden](../apps/server/test/garden.e2e-spec.ts) dựng lại lịch chăm cây có một năm tạm nghỉ và một lần đổi tên. Khi xem lại trước lúc đổi tên, API phải trả về tên ban đầu và đúng 130 tuần đầu trong chuỗi 261 tuần.
- Nâng cấp trên bản sao database thử nghiệm giữ nguyên số dòng ở ba bảng được kiểm tra gồm 53 sự kiện Garden, 15 nhật ký và 3 công việc. Prisma không phát hiện chênh lệch schema sau nâng cấp.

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

1. **[Trải nghiệm hằng ngày](ba/contexts/daily-experience/01-ba-overview.md).** Đã triển khai tải độc lập trên Hôm nay và [Ghi nhanh vào Nhật ký](features/journal.md). Mở Tìm kiếm bằng Ctrl/Cmd + K để tìm trong Nhật ký và Ký ức. [Nghiệm thu](ba/contexts/daily-experience/03-use-cases-acceptance-criteria.md) trước khi [dùng thử 14 ngày](ba/contexts/daily-experience/04-pilot.md).
2. **Thấu hiểu.** Từ một lần nhìn lại tuần, lưu một nhận xét cá nhân có liên kết về nhật ký hoặc ký ức gốc.
3. **Thay đổi.** Từ nhận xét đó, thử một hành động có thời hạn rồi đánh giá kết quả bằng trải nghiệm thực tế.
4. **Nhìn lại dài hạn.** Mở rộng Chronicle và Garden sau khi kiểm chứng khả năng tái dựng lịch sử.
5. **Mở rộng.** Đánh giá mobile, tìm kiếm ngữ nghĩa và các nguồn dữ liệu mới dựa trên nhu cầu ghi nhận được khi dùng thử.
