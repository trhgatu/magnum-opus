# V5.9.0 · Magnum Opus đầu Cycle #6

Ngày 27/12/2026, mốc [be2f049](https://github.com/trhgatu/magnum-opus/commit/be2f049). [Phụ lục](baseline-inventory.md) liệt kê 33 trang client, 41 model và 122 thao tác trong 26 controller. Các con số mô tả phạm vi cần kiểm tra, không đo mức hoàn thành.

**Kết luận.** Có thể ghi nhanh một trải nghiệm, tìm lại bài gốc và xem tổng kết tháng. Còn thiếu bước lưu một điều nhận ra sau khi nhìn lại tuần. Garden đã cho phép quan sát và chuyển toàn màn hình. Đi bộ tới cây và mở đúng lịch sử từ góc nhìn thứ nhất là mục tiêu mới.

## Đọc bằng chứng

- **Có mã** khi tìm thấy giao diện hoặc dịch vụ và đường dữ liệu tương ứng. Bảng dưới chỉ liệt kê các phần đã có mã.
- **Có kiểm thử** khi có kịch bản liên quan trong [client](../apps/client/e2e), [server](../apps/server/test) hoặc [admin](../apps/admin/e2e). Tên trong bảng là tên file bỏ đuôi spec. [CI #353](https://github.com/trhgatu/magnum-opus/actions/runs/51714930519) ghi nhận lượt chạy trên PR. Đợt kiểm kê này không chạy lại toàn bộ test.
- **Nghiệm thu** chỉ áp dụng cho đúng tình huống đã ghi tại [Phase 0](roadmap.md). Kiểm tra tài khoản mới trên Chromium chưa chứng minh trải nghiệm trên thiết bị thật hay dữ liệu nhiều năm.
- **Sử dụng thực tế** đã xác nhận ở Project qua cycle và backlog của Magnum Opus. Với các nhóm còn lại, chưa có báo cáo sử dụng đủ để kết luận về tần suất hay hiệu quả. Không đưa nội dung riêng tư vào Git.

## Đối chiếu theo hành trình

| Màn hình hoặc thao tác                 | API và dữ liệu chính                                                                                     | Kịch bản liên quan                                                            | Cần xác nhận                                                                        |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Đăng ký, đăng nhập, /me, /settings     | auth, users · User, Role, Permission                                                                     | client auth, first-visit                                                      | Phiên hết hạn giữa lúc nhập và đổi tài khoản                                        |
| /today                                 | forge/today cùng các thẻ dự án và nhật ký                                                                | server today, client project-work                                             | Một nguồn lỗi vẫn mở được các thẻ khác                                              |
| /journal, ghi nhanh, cảm xúc           | journal/entries, journal/summary · JournalEntry, Mood                                                    | client journal, server mood                                                   | Bản nháp khi mất mạng và lưu từ hai tab                                             |
| /memories                              | memories · Memory                                                                                        | client memory                                                                 | Khôi phục và xóa vĩnh viễn                                                          |
| Ctrl/Cmd + K                           | [Tìm chung](../apps/client/features/search/actions.ts) qua journal/entries và memories                   | client journal                                                                | Mở đúng nguồn, giữ việc đang làm                                                    |
| /timeline và ngày này năm xưa          | reflection/timeline, reflection/on-this-day · ReflectionTimelineEntry                                    | client timeline, server on-this-day                                           | Ngày nhuận, múi giờ, nguồn đã xóa                                                   |
| /habits                                | habits, check-ins · HabitCheckIn, HabitRelapse, HabitScheduleVersion                                     | client và server habit                                                        | Đổi lịch không làm sai kỳ trước                                                     |
| /routines                              | routines · RoutineHabitMembership                                                                        | client và server routine                                                      | Thêm và rút thói quen giữa kỳ                                                       |
| /projects và chi tiết dự án            | projects · ProjectCycle, ProjectCycleOutcomeEntry                                                        | server project                                                                | Đóng và mở lại giữ đúng outcome cũ                                                  |
| Bảng công việc                         | projects/:projectId/work-items · ProjectWorkItem, ProjectWorkItemTransition                              | client project-work                                                           | Xung đột hai tab và thứ tự backlog. Work Item thuộc dự án, chưa có khóa cycle riêng |
| Kết nối và hoạt động dự án             | integrations/github, integrations/wakatime, projects/:id/activity · ActivityEvent, CycleActivitySnapshot | server github-integration, wakatime-integration, project-activity             | Đối chiếu nguồn thật và thử ngắt kết nối                                            |
| /chronicle và tháng cụ thể             | chronicle · ChronicleSnapshot, ChronicleSnapshotSection                                                  | client và server chronicle                                                    | Ranh giới tháng và cập nhật dữ liệu muộn                                            |
| /garden                                | garden · GardenSubject, GardenEntry, GardenLantern, [mô phỏng](../packages/garden-sim)                   | server garden, [client project-work](../apps/client/e2e/project-work.spec.ts) | So lịch sử khi hoàn tác, F trước focus và thiết bị cảm ứng                          |
| [Quản trị](../apps/admin/src/features) | dashboard, users, roles, audit-logs, notifications, auth                                                 | admin auth                                                                    | Phân quyền theo thao tác, kiểm tra audit                                            |
| Hạ tầng dùng chung                     | menus, storage, OutboxEvent                                                                              | server outbox-order cho thứ tự sự kiện                                        | Kiểm tra riêng quyền tệp và menu, thử phát lại sự kiện                              |

## Bàn giao nghiệm thu

1. **V5.9.1** thống nhất cách thể hiện dữ liệu thiếu, ngày nghỉ và quyền xóa trước khi mở rộng thế giới. Không suy ra thất bại từ một ngày thiếu ghi nhận.
2. **V5.9.2** đối chiếu bản ghi nguồn, snapshot và mô phỏng. Ghi rõ trường nào có thể tái dựng trước khi hứa hẹn du hành thời gian.
3. **V5.9.3** chạy [ca nghiệm thu](ba/contexts/daily-experience/03-use-cases-acceptance-criteria.md), sau đó dùng [mẫu 14 ngày](ba/contexts/daily-experience/04-pilot.md). Ghi phiên bản, thiết bị, kết quả mong đợi, thực tế và lỗi. Báo cáo tổng hợp riêng số ngày có thử và số ngày bỏ qua.
4. **V5.9.4** thử trên hai tài khoản kiểm thử tách biệt. Đối chiếu nội dung sau khôi phục thay vì chỉ đếm dòng. Dừng thử nếu mất nội dung, lưu trùng ngoài ý muốn hoặc lộ dữ liệu chéo tài khoản.

Chưa xếp Experiment, công trình 3D, VR, AI hay phát lại toàn thế giới vào tiêu chí kết thúc cycle này.
