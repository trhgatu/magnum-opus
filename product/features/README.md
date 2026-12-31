# Feature index

Feature index là danh sách capability theo trạng thái sản phẩm, không phải backlog kỹ thuật.

| Capability                                                    | Vai trò trong journey                                    | Trạng thái                                         |
| ------------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------- |
| Identity & access                                             | Bảo vệ không gian riêng tư và quyền sở hữu dữ liệu       | Foundation đang được sử dụng                       |
| [Journal](journal.md)                                         | Capture trải nghiệm và bắt đầu reflection                | Đã hoàn thành vertical slice v1                    |
| [Mood](mood.md)                                               | Ghi nhận trạng thái cảm xúc trong bối cảnh Journal       | Đã hoàn thành vertical slice v1                    |
| [Memory](memory.md)                                           | Giữ lại những trải nghiệm có ý nghĩa theo dòng thời gian | Đã hoàn thành vertical slice v1                    |
| [Forge](forge.md)                                             | Chuyển insight thành hành vi lặp lại và cấu trúc sống    | Habit, Check-in, Routine và Today đã hoàn thành V1 |
| [Today · Deep Dive 09](../deep-dives/today/README.md)         | Chọn điều đáng làm hôm nay và trở lại sau gián đoạn      | Đề xuất Cycle #6                                   |
| [Knowledge](../deep-dives/knowledge/README.md)                | Chuyển trải nghiệm và nguồn bên ngoài thành hiểu biết    | Đã phân tích nghiệp vụ, chưa triển khai            |
| Vitality                                                      | Kết nối sự chuyển hóa với cơ thể vật lý                  | Chưa thiết kế                                      |
| Timeline và On This Day                                       | Xem lại nhật ký và ký ức                                 | Có API và giao diện                                |
| [Timeline · Deep Dive 10](../deep-dives/timeline/README.md)   | Tìm lại mốc đời theo thời gian và độ chính xác của nguồn | Đề xuất Cycle #6                                   |
| [Crucible](../ba/contexts/crucible/project/01-ba-overview.md) | Theo dõi vòng đời và kết quả từng chu kỳ dự án           | Có API và giao diện                                |
| [Project · Deep Dive 07](../deep-dives/project/README.md)     | Tìm lại lý do đổi hướng và thành quả qua từng Cycle      | Đề xuất Cycle #6                                   |
| [Project Work](../../docs/modules/project-work.md)            | Quản lý bảng công việc, lý do chờ và thứ tự backlog      | Đang nghiệm thu V1                                 |
| [Work Item · Deep Dive 08](../deep-dives/work-item/README.md) | Tiếp tục việc dang dở và đọc lịch sử xuyên kỳ            | Đề xuất Cycle #6                                   |
| Project Activity                                              | Xem hoạt động GitHub và WakaTime theo dự án              | Có mã tích hợp, cần xác minh với nguồn thật        |
| [Chronicle](../ba/contexts/chronicle/01-ba-overview.md)       | Nhìn lại sáu nhóm dữ liệu theo tháng                     | Có API và giao diện                                |
| [Chronicle · Deep Dive 11](../deep-dives/chronicle/README.md) | Tự kể lại một tuần, đối chiếu nguồn và bản tổng kết cũ   | Đề xuất Cycle #6                                   |
| [Garden](../../docs/modules/garden.md)                        | Phản chiếu thói quen và ký ức                            | Có API, mô phỏng và trang 3D                       |
| [Insight và Experiment][insight]                              | Từ nhận xét cá nhân đến thử nghiệm thay đổi              | Đề xuất trong [lộ trình](../roadmap.md)            |

[insight]: ../deep-dives/insight-experiment/README.md

Mỗi capability chuyển sang trạng thái “đã thiết kế” khi tài liệu của nó trả lời được:

1. Người dùng cần giải quyết điều gì?
2. Điều gì khởi động flow?
3. Happy path diễn ra ra sao?
4. Những nhánh lỗi hoặc trạng thái biên nào có ý nghĩa?
5. Business rules nào phải luôn đúng?
6. Capability đọc hoặc phát ra sự kiện nào?
7. Dữ liệu nào nhạy cảm và người dùng kiểm soát nó thế nào?
8. Làm sao biết flow tạo ra giá trị thật?
