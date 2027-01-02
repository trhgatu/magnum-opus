# Weekly Reflection · Nhìn lại tuần

**V6.0.0 · Cycle #6 · Nghiệp vụ và UX ngày 02/01/2027.** Mốc khảo sát `e40b708`. Tài liệu này bổ sung cho [Chronicle tháng](01-ba-overview.md). Xem [hợp đồng API tuần](../../../../packages/contracts/src/chronicle/week.ts). Các tiêu chí mục 8 dùng để nghiệm thu.

## 1. Kết quả người dùng cần đạt

Sau một tuần, chủ tài khoản có thể nói lại một điều đáng nhớ, mở đúng nguồn và giải thích được một con số. Người chỉ ghi một trang vẫn có thể tìm lại trang đó. Người không muốn viết thêm có thể rời đi mà không để lại việc dở dang.

| Lúc mở                     | Điều muốn biết                  | Thao tác ngắn nhất                                | Dấu hiệu thành công                                               |
| -------------------------- | ------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------- |
| Tối giữa tuần              | Hôm qua mình viết gì?           | Today → Nhìn lại tuần → chọn hôm qua → chọn trang | Đúng trang, quay về đúng chỗ                                      |
| Cuối tuần                  | Có chuyện gì đáng nhớ?          | Lướt bảy ngày, đọc các mốc, thử một câu hỏi       | Tự kể lại được một chuyện bằng lời mình                           |
| Khi một con số gây bất ngờ | Vì sao chỉ có 3/5 phiên?        | Cả tuần → Nếp sinh hoạt → ngày chưa đủ            | Biết việc nào đến hạn, việc nào thiếu dấu                         |
| Nhiều tháng sau            | Vì sao tuần và tháng khác nhau? | Mở tuần → xem cách tính → mở nguồn                | Phân biệt thời điểm ghi, trạng thái hiện tại và bản tháng đã chốt |

**Phạm vi Work Item** gồm Journal, Memory, Mood, Habit, Routine, Project, tuần ít dữ liệu và biên ngày. Đề xuất dùng trang đọc theo yêu cầu trong Chronicle. V6.0.0 không tạo phiên đánh giá, điểm tuần, streak nhìn lại, văn bản do AI viết hay thông báo bắt buộc. Không sửa Habit hoặc ghi dấu quá khứ tại đây.

**Ranh giới V6.0.1.** Chỉ phiên bản sau mới có soạn và lưu Insight, chọn nguồn, giữ revision đã xem và truy ngược. Không đặt ô nhập hay nút lưu chưa hoạt động ở V6.0.0. Câu hỏi gợi mở là văn bản tùy chọn, không suy luận từ dữ liệu cá nhân.

## 2. Điều hướng và hành vi

1. Today có liên kết “Nhìn lại tuần”. Giữ nguyên hành vi hiện tại của /chronicle là mở tháng theo ngày tài khoản. Đề xuất chuyển Tuần / Tháng trong tiêu đề Chronicle. Từ tháng hiện tại vào tuần này. Từ tháng cũ vào tuần chứa ngày cuối tháng đó. Từ tuần sang tháng chứa ngày đang chọn. Hiển thị rõ tháng đích khi tuần giao tháng.
2. Đề xuất đường dẫn `/chronicle/weeks/2026-12-28?day=2026-12-31`. Đầu tuần phải là thứ Hai. Với liên kết do ứng dụng sinh, ngày đã chọn thuộc tuần và không ở tương lai. Nếu query ngày không hợp lệ, dùng mặc định. Nếu kỳ không tồn tại hoặc nằm hoàn toàn trong tương lai, hiện “Không thể mở tuần này” và đường về tuần hiện tại.
3. Mặc định chọn hôm nay cho tuần hiện tại, ngày cuối có mốc đã đọc được cho tuần cũ, hoặc thứ Hai nếu trống. Chốt lựa chọn một lần, không tự nhảy khi phần khác tải xong. Khi bấm tuần trước/sau giữ thứ trong tuần nếu được phép, nếu vượt hôm nay thì chọn hôm nay. Có nút “Tuần này” và bộ chọn một ngày bất kỳ để đi xa. Bản mẫu mở sẵn 31/12 để thử ca giao năm.
4. Đổi ngày chỉ thay vùng nội dung ngày và URL bằng replace. Đổi tuần tạo một mục lịch sử. Từ nguồn bấm Back khôi phục tuần, ngày, bộ lọc, vị trí và tiêu điểm. Lưu tham chiếu điều hướng tối thiểu trong phiên, không nhúng tiêu đề, nội dung hay từ khóa vào URL. Đọc lại quyền trước khi hiển thị. Nếu nguồn mất, đặt tiêu điểm ở tiêu đề ngày và báo “Nguồn này không còn khả dụng”.
5. Người dùng có thể kết thúc sau khi đọc. Không có trạng thái “chưa hoàn thành tuần”. Đề xuất dùng một câu hỏi cố định mỗi lần mở, đổi tuần tự qua các câu còn lại, “Để sau” ẩn trong lần xem này. Không yêu cầu trả lời.

## 3. Bố cục và tương tác

### Đầu trang

Dùng PageHeading, kiểu chữ, màu và focus ring của ứng dụng. Ghi đủ hai năm khi giao năm. Dòng phụ “Đang diễn ra · Đến 01/01, 15:00 · Asia/Bangkok” hoặc “Đọc lại từ nguồn hiện tại · Asia/Bangkok”. Trong phần giải thích ghi thời điểm tính. Không dùng hình khóa tháng cho tuần cũ.

Dải bảy ngày luôn đủ thứ Hai đến Chủ nhật. Hôm nay có chữ và viền, ngày chọn có nền đậm, ngày chưa đến mang nhãn “Sắp tới” và không chọn được. Dấu chấm chỉ có nghĩa là có mốc Journal, Memory hoặc thay đổi Project, không biểu thị chất lượng ngày. Một ngày chỉ có dấu Habit vẫn mở được. Khi một nguồn lỗi, không suy luận ngày trống từ việc thiếu dấu chấm.

### Nội dung ngày

- Mỗi mốc ghi loại, tiêu đề được phép đọc, ngày hoặc giờ kèm vai trò. Cùng ngày sắp theo thời điểm tăng dần, hòa thì theo loại và ID. Mốc chỉ biết ngày vào nhóm “Trong ngày”, không dựng giờ 00:00. Tóm tắt rèn luyện đặt cuối.
- Không có tiêu đề dùng “Trang không tiêu đề · 23:55”. Hai mục trùng tên vẫn có loại, ngày và đích riêng. Không tự lấy câu đầu của nội dung riêng tư làm tiêu đề.
- Mở Journal, Memory, Project bằng liên kết thật tới chi tiết. Trên bản mẫu chỉ hiện nội dung giả trong hộp thoại. Mở Habit và Routine theo ngày để xem cách tính, kèm đường sang nguồn đang còn quyền.
- “Xem thêm” giữ ngày và vị trí. Không trộn kết quả theo thứ tự phản hồi mạng. Nếu phân trang riêng từng nguồn, chỉ công bố đoạn đã chắc thứ tự hoặc tách nhóm theo nguồn khi thiếu dữ liệu. Tổng lấy từ toàn bộ tập đủ quyền.

### Tổng quan cả tuần

Desktop từ 960 px dùng hai cột khoảng 60/40. Bên trái là ngày đang đọc, bên phải là sáu dòng tổng và câu hỏi. Bấm một dòng mở bảng chi tiết có đơn vị, phạm vi, cách tính và danh sách dẫn nguồn. Chọn ngày trong bảng đóng bảng, đổi ngày và đưa tiêu điểm về tiêu đề ngày. Đóng bảng thông thường trả focus về nút đã mở.

Ở 360 px dùng một cột. Giữ dải ngày trên một hàng, đích chạm tối thiểu 44 px ở kích thước mặc định. Liên kết “Tổng quan ↓” cho phép bỏ qua danh sách dài. Chi tiết mở dạng bảng toàn chiều ngang có nút đóng luôn tiếp cận được. Khi phóng chữ hoặc màn hình quá hẹp, cho cuộn riêng dải ngày, giữ ngày chọn trong vùng nhìn. Tránh bảng sáu nguồn nhân bảy cột trên điện thoại.

Bàn phím dùng Tab, Enter/Space, Esc. Nếu triển khai điều hướng mũi tên, bỏ qua ngày bị khóa. Ngày có tên truy cập đầy đủ, aria-current cho hôm nay và aria-pressed cho lựa chọn. Thông báo đổi ngày, tải lỗi, thử lại qua vùng live lịch sự. Không dùng màu làm tín hiệu duy nhất. Tôn trọng giảm chuyển động. Không tự cuộn khi dữ liệu đến muộn.

## 4. Quy tắc dữ liệu

**WR-01 · Thời gian.** Tạo bảy ngày lịch theo múi giờ chủ tài khoản tại lần đọc. Tính độc lập hai nửa đêm từ thứ Hai đến trước thứ Hai kế tiếp. Không cộng 168 giờ. Với tuần hiện tại, cắt tại thời điểm xem và phân biệt hôm nay còn mở. Ngày lịch thuần như occurredOn không chuyển qua UTC lần nữa. Khi qua nửa đêm hoặc đổi múi giờ, làm mới phạm vi và hiển thị thông báo nếu ngày thay đổi.

**WR-02 · Quyền.** Lấy owner từ phiên. Kiểm tra trạng thái hiện tại trước khi đếm, xếp thứ tự, phân trang và mở chi tiết. Không dựa riêng vào dữ liệu đồng bộ qua Outbox. Không hiển thị ID, ngày, tiêu đề, trích đoạn hay số đếm của nguồn bị thu hồi. Khi mất phiên, xóa toàn bộ dữ liệu đang xem và yêu cầu đăng nhập lại. Không chia sẻ cache giữa người dùng.

| Mã    | Nguồn       | Quy tắc và đơn vị                                                                                                                                                        | Khi mở chi tiết                                                                                                                                                                                                         |
| ----- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WR-03 | Journal     | Trang tạo trong tuần, hiện SEALED. Theo ngày tạo, mỗi ID một lần. Nháp không tính. Không dùng updatedAt thay thời điểm niêm phong.                                       | Hiện ngày viết và trạng thái hiện tại. Chỉ thêm mốc niêm phong nếu có thời điểm đáng tin. Niêm phong muộn có thể đổi số tuần mà tháng chốt vẫn giữ nguyên.                                                              |
| WR-04 | Memory      | ACTIVE. “Đã lưu” theo createdAt. “Đã xảy ra” theo occurredOn chính xác đến DAY trong kỳ, không quá hôm nay. Không xếp MONTH, YEAR hoặc UNKNOWN vào một ngày đại diện.    | Một ID xuất hiện một lần trong danh sách gộp, kèm hai nhãn nếu phù hợp. Ở hai ngày khác nhau có thể có hai mốc với hai vai trò, cùng liên kết. Ký ức lưu sau tuần nhưng trải nghiệm trong tuần chỉ vào góc trải nghiệm. |
| WR-05 | Mood        | Đếm số bài Journal hợp lệ có nhãn, tổng bài hợp lệ và số ngày có ghi nhận. Nhóm theo nhãn hiện tại, giữ đồng hạng. Không nhân bản khi một bài liên kết nhiều Memory.     | Chọn nhãn mở đúng tập trang. “2 bài Mệt” không đồng nghĩa hai ngày mệt. Thiếu nhãn khác Trung tính.                                                                                                                     |
| WR-06 | Habit BUILD | Mẫu số là cặp Habit và ngày đến lịch trong khoảng hiệu lực, đến hôm nay. Tử số là cặp có dấu hiệu lực. Một dấu dùng chung vẫn chỉ đếm một lần. Dấu ngoài lịch ghi riêng. | Giải thích lịch ngày đó. Hôm nay chưa ghi là “Còn thời gian”. Không lịch khác 0/n. Cộng tử và mẫu trước khi tính tỷ lệ.                                                                                                 |
| WR-07 | Habit QUIT  | Tách khỏi BUILD. Ghi số lần tái diễn đã ghi nhận trong kỳ, mốc gần nhất hoặc ngày bắt đầu nếu có.                                                                        | Không bằng chứng không đồng nghĩa chưa từng xảy ra. Không gán điểm thành công.                                                                                                                                          |
| WR-08 | Routine     | Một phiên cho một Routine và ngày có ít nhất một thành viên đến hạn. Đủ khi tất cả thành viên đến hạn có dấu. Dùng khoảng thành viên và trạng thái hiệu lực ngày đó.     | Hiện đủ, một phần, chưa ghi, còn thời gian. Chỉ ra dấu dùng chung. Không suy ra thứ tự thực hiện hay nhân đôi hành động.                                                                                                |
| WR-09 | Project     | Đếm Project phân biệt có khoảng hoạt động giao tuần hoặc chuyển sang hoàn thành/dừng trong tuần. Dựng trạng thái đầu kỳ từ lịch sử.                                      | Một dự án có thể xuất hiện trong hai nhóm, tổng đếm một lần. Hiện mốc đổi trạng thái. Chưa tính giờ làm, commit, Work Item hoặc tiến độ Cycle.                                                                          |

Nếu chỉ có nháp, thông báo “Chưa có trang đã niêm phong”. Chỉ thêm “Có bản nháp” khi reader có thể xác nhận cùng chủ tài khoản. Không để lộ nội dung bản nháp. Với Habit lưu trữ, giữ những ngày hợp lệ trước khi lưu trữ nếu còn quyền. Cần thống nhất riêng với quy tắc quên của Chronicle tháng trước khi dùng bất kỳ số liệu ẩn danh nào từ nguồn xóa hẳn.

## 5. Trạng thái và phục hồi

| Tình huống                 | Phản hồi                                               | Phạm vi làm mới                                         |
| -------------------------- | ------------------------------------------------------ | ------------------------------------------------------- |
| Vừa vào                    | Khung chờ từng phần, không hiện 0 tạm                  | Bảy ngày và các nguồn                                   |
| Tuần trống                 | “Tuần này chưa có ghi nhận nào” và chọn tuần khác      | Chỉ khi mọi nguồn đã xác nhận trống                     |
| Có lịch nhưng không có dấu | Hiện 0/n, phân biệt ngày đã qua và còn mở              | Không hiện thông báo tuần trống                         |
| Lỗi Memory                 | “Chưa tải được ký ức” và nút Thử lại. Giữ phần còn lại | Chỉ Memory, cập nhật cả dải ngày và tổng                |
| Nguồn phụ thuộc lỗi        | Nếu thiếu tập bài hợp lệ thì Mood không được tự báo 0  | Tải lại các phần phụ thuộc                              |
| Đổi tuần nhanh             | Xóa dữ liệu tuần cũ trước khi vẽ tuần mới              | Hủy hoặc bỏ phản hồi khác phiên, tuần, múi giờ, lần tải |
| Đổi tài khoản khi tab ẩn   | Che nội dung, xác thực lại trước khi hiện              | Xóa cache, bảng chi tiết và vị trí riêng của phiên cũ   |
| Mất quyền trong lúc mở     | Thông báo chung, bỏ nguồn và tính lại tổng liên quan   | Không tiết lộ nguồn có tồn tại ở tài khoản khác         |
| Không có mạng              | “Chưa thể cập nhật tuần” và Thử lại                    | Không tự coi dữ liệu cũ là mới                          |

## 6. Thiết kế kỹ thuật V6.0.0

- Giữ truy vấn tuần trong Chronicle. Tách WeekPeriod và GetWeeklyChronicleQuery. Không gọi handler tháng, không ghép hai tỷ lệ tháng và không ghi snapshot khi xem tuần. Chưa cần bảng mới.
- GET `/chronicle/weeks/{monday}` yêu cầu phiên hợp lệ. Ngày thứ Hai theo múi giờ tài khoản ở dạng YYYY-MM-DD. Phản hồi riêng tư, không lưu cache. Có thể thử lại bằng `?section=journal|memory|habit|routine|project`. Mood đi cùng Journal. Habit và Routine cùng đọc lại lịch.
- Phản hồi có `start`, `endExclusive`, `timeZone`, `asOf`, `today` và năm nhóm dữ liệu. Mảng rỗng là đã đọc thành công. Giá trị null biểu thị lỗi hoặc nhóm nằm ngoài yêu cầu thử lại. Client chỉ cập nhật nhóm được yêu cầu cùng phụ thuộc của nó.
- Trang tuần lấy metadata trong một lượt và hiển thị thêm 10 mốc mỗi lần. Chưa phân trang phía máy chủ. Khi quay lại tab, trang xác thực lại chủ tài khoản và tải dữ liệu mới trước khi hiện nội dung.
- Tách dữ liệu lịch sử khỏi quyền hiện tại. Tận dụng reader và phép tính hiện có khi đáp ứng được khoảng tuần. Cần bổ sung tập nguồn chi tiết, tử/mẫu, phân bố Mood, lịch sử Project và ngày chính xác của Memory. Không truy vấn lặp theo từng mục. Đo số truy vấn và độ trễ trên tuần đông dữ liệu trước khi quyết định cache.
- Trên client giữ khóa theo phiên, ngày đầu tuần, múi giờ, nguồn và bộ lọc. Không ghi nội dung vào phân tích sử dụng, log hoặc lưu trữ lâu dài trên thiết bị. Giữ nguyên trang tháng, thêm kiểm thử hồi quy điều hướng và snapshot.

## 7. Tuần mẫu và phép tính

Thời điểm xem giả lập là 15:00 thứ Sáu 01/01/2027, Asia/Bangkok. Tuần 28/12/2026 đến 03/01/2027 có biên UTC 27/12 lúc 17:00 và 03/01 lúc 17:00, loại mốc cuối.

| Ngày     | Nhật ký và ký ức                               | Rèn luyện  | Nếp sáng      | Dự án                        |
| -------- | ---------------------------------------------- | ---------- | ------------- | ---------------------------- |
| 28/12    | Bình yên, lưu một chuyện xảy ra cùng ngày      | 2/2        | Đủ            | Hai dự án đang hoạt động     |
| 29/12    | Không có mốc viết                              | 1/1        | Đủ            | Không đổi                    |
| 30/12    | Mệt                                            | 1/2        | Một phần      | Dừng Vườn nhỏ                |
| 31/12    | Lá thư cuối năm lúc 23:55, Bình yên            | 1/1        | Đủ            | Hoàn thành Bản thảo mùa đông |
| 01/01    | Trang không tiêu đề, Mệt. Lưu kỷ niệm năm 2018 | 0/2        | Còn thời gian | Không đổi                    |
| 02–03/01 | Chưa đến                                       | Không tính | Không tính    | Không tính                   |

Kết quả phải là 4 trang, 2 ký ức đã lưu, 1 trải nghiệm xác định trong tuần, 4 bài có Mood trên 4 ngày, Bình yên và Mệt cùng 2 bài. Đọc sách 4/5 cộng Đi bộ 1/3 thành 5/8. Nếp sáng đủ 3/5 phiên. Hai dự án phân biệt. Khi mất quyền với Lá thư cuối năm, còn 3 trang, 3 bài có Mood và 1 bài Bình yên. Tiến độ đọc sách không thay đổi.

## 8. Kiểm thử và tiêu chí phát hành

| Ca  | Thử                                                                   | Kết quả bắt buộc                                                                     |
| --- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| W01 | Tuần mẫu, tuần giao tháng và tuần đổi giờ ở New York                  | Đúng bảy ngày, đúng hai biên kể cả khi lệch DST, không tính ngày tương lai           |
| W02 | Mở tuần qua tháng chưa xem, niêm phong muộn                           | Không ghi snapshot. Tuần đổi theo trạng thái hiện tại, bản chốt cũ giữ nguyên        |
| W03 | Ký ức năm 2018, ngày chính xác, hai vai trò, trùng tiêu đề            | Đúng ID, đúng nhãn, không cộng trùng hoặc bịa ngày                                   |
| W04 | Nhãn Mood bằng nhau, một trang nhiều Memory, nháp và thiếu nhãn       | Đếm theo bài. Chọn nhãn trả đúng tập, không tự kết luận                              |
| W05 | Hai phần tuần 3/4 và 0/1, đổi lịch giữa tuần, QUIT, ngoài lịch        | 3/5. Lịch cũ giữ nguyên, QUIT và dấu ngoài lịch tách riêng                           |
| W06 | Một Habit ở hai Routine, rút thành viên, hoàn tác                     | Một dấu gốc. Hai phiên có thể cùng đổi. Không tính phiên rỗng                        |
| W07 | Project hoạt động từ trước, hoàn thành hoặc dừng trong tuần           | Đúng trạng thái đầu kỳ, tổng phân biệt, không suy ra thời lượng                      |
| W08 | Tài khoản A/B, xóa, khôi phục, đổi phiên, Outbox chậm, trả kết quả cũ | Không rò nội dung, metadata hay số đếm. Khôi phục đúng nguồn                         |
| W09 | Một phần lỗi rồi thử lại, tuần trống và tuần có lịch 0/n              | Ba trạng thái khác nhau. Phần còn lại đọc được và giữ ngày chọn                      |
| W10 | Mở nguồn, Back, tải thêm, nhiều mục cùng thời điểm                    | Đúng ngày, vị trí, focus. Không trùng hoặc thiếu khi phân trang trên dữ liệu ổn định |
| W11 | 360 × 800, desktop, bàn phím, phóng chữ và trình đọc màn hình         | Không cuộn ngang toàn trang, không kẹt focus, thông báo rõ mục đang chọn             |
| W12 | Mở nhiều tuần nhanh, qua nửa đêm và đổi múi giờ                       | Không ghép hai tuần hoặc hai phiên, hiển thị lại nhãn kỳ                             |

**Buổi thử với người dùng.** Không gợi ý nút trước. Yêu cầu tìm bài viết sát giao năm rồi quay lại, giải thích vì sao có hai ký ức nhưng chỉ một chuyện xảy ra trong tuần, tìm phiên sáng còn thiếu và giải thích hai bài Mệt. Ghi số lần mở nhầm, lần cần trợ giúp và phát biểu gây hiểu nhầm. Không ghi nội dung riêng. Sau hai tuần thử lại việc tìm nguồn. Nếu người dùng coi ngày chưa tới là thất bại, hiểu sai đơn vị hoặc nhầm năm, sửa nhãn và luồng trước khi mở rộng. Tách đợt này khỏi pilot ghi nhanh 14 ngày.

## 9. Thứ tự triển khai đề xuất

1. **Kỳ tuần và hợp đồng.** Chốt các quy tắc trên với bộ dữ liệu mẫu, kiểm thử lịch, múi giờ, quyền và điều hướng từ tháng. Chưa mở tính năng công khai.
2. **Lát đầu dùng được.** Từ Today vào tuần, đọc Journal và Memory, mở nguồn, quay lại, thử tuần trống và lỗi riêng. Dùng để thử UX sớm.
3. **Bổ sung bốn nguồn.** Mood và truy ngược. Habit và Routine theo lịch sử. Project theo vòng đời. Kiểm chứng cùng bộ số mẫu.
4. **Nghiệm thu.** Chạy W01–W12, kiểm tra thời gian tải, giới hạn truy vấn, bàn phím và thiết bị thật. Chỉ coi V6.0.0 đủ phạm vi khi cả sáu nguồn đạt. Sau đó mới mở phần viết Insight.

Tham chiếu [luồng kiến trúc](../../../architecture-review/flows.md), [Chronicle](../../../deep-dives/chronicle/acceptance.md), [Memory](../../../deep-dives/memory/acceptance.md), [Mood](../../../deep-dives/mood/acceptance.md), [Habit](../../../deep-dives/habit/README.md), [Routine](../../../deep-dives/routine/README.md) và [quyền dữ liệu](../../../living-world/08-privacy-and-ownership.md).
