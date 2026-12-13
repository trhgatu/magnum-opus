# Crucible — Project Work — Tổng quan BA

> **Trạng thái:** Baseline phạm vi Project Work đã được chấp nhận
>
> **Context:** Crucible / Project Work
>
> **Mục đích:** Xác định vấn đề sản phẩm, nhu cầu người dùng, kết quả mong muốn và phạm vi Project Work đã được chấp nhận. Tài liệu này chưa quy định cách triển khai và không thay thế baseline Projects V1 đã được chấp nhận.

---

## 1. Tài liệu liên quan

### Baseline Project hiện tại

- `../project/01-ba-overview.md` — vấn đề, phạm vi và quyết định sản phẩm ban đầu của Project.
- `../project/05-product-specification.md` — hành vi sản phẩm Projects V1 đã được chấp nhận.
- `../project/06-domain-analysis.md` — boundary domain và mô hình lifecycle của Project.

Projects V1 chủ ý không bao gồm quản lý Work Item đa mục đích. Project Work là phần mở rộng đã được chấp nhận riêng; capability chưa được triển khai.

### Bằng chứng hoạt động của Project

- `../project-activity/01-ba-overview.md` — nhu cầu bổ sung bằng chứng hoạt động tùy chọn bên cạnh tuyên bố của Project.
- `../project-activity/06-product-specification.md` — cách trình bày bằng chứng hoạt động hiện tại.
- `02-functional-requirements-business-rules.md` — yêu cầu chức năng và quy tắc nghiệp vụ đã đồng bộ với baseline.
- `03-use-cases-acceptance-criteria.md` — tương tác và acceptance criteria đã đồng bộ với baseline.
- `04-product-specification.md` — baseline hành vi sản phẩm đã chấp nhận cho Work Item/backlog.
- `05-domain-analysis.md` — domain model và invariant cho Work Item/backlog.
- `06-api-contract.md` — request/response contract đề xuất.
- `07-database-schema.md` — schema và transaction contract đề xuất.
- `../../../../../docs/modules/project-work.md` — technical direction đề xuất; chưa triển khai.

Project Activity quan sát các nguồn bằng chứng được chọn. Project Work giải quyết nhu cầu khác: xác định và quản lý chính công việc cần làm. Trong giao diện, work item được gọi là **Công việc**; `Work Item` là thuật ngữ domain/API. Không capability nào nên được xem là thay thế cho capability còn lại.

---

## 2. Bối cảnh

Projects hiện cho người dùng nơi xác định kết quả mong muốn và quản lý lifecycle của Project. Project Activity có thể cung cấp bằng chứng từ các nguồn đã kết nối như GitHub hoặc WakaTime. Các capability này giúp trả lời:

- Project này nhằm đạt điều gì?
- Hiện nó đang hoạt động, tạm dừng, dừng hay hoàn tất?
- Có thể quan sát hoạt động nào từ những nguồn đã kết nối?

Nhưng hiện chưa có cách trực tiếp để trả lời:

- Cần làm những công việc cụ thể nào để tiến tới kết quả này?
- Người dùng đang làm gì, việc nào bị chặn hoặc đã hoàn tất?
- Công việc nào đã được dự định nhưng vẫn còn dang dở?

Điều này để lại khoảng trống giữa **ý định** của Project và hoạt động được quan sát. Project Work lấp phần còn thiếu trong hành trình sản phẩm: **công việc và thực thi**.

```text
Ý định → Công việc → Theo dõi thực hiện
```

Capability này cần hữu ích cho dự án phần mềm, việc học, dự án cá nhân và các nỗ lực có chủ đích khác. Tích hợp bên ngoài có thể bổ sung bằng chứng, nhưng không được là điều kiện để lập kế hoạch hoặc cập nhật công việc.

---

## 3. Vấn đề

Người dùng có thể xác định kết quả mong muốn cho Project nhưng chưa có cách tích hợp sẵn để chia kết quả đó thành công việc có thể quản lý và theo dõi quá trình thực hiện. Chỉ dựa vào feed hoạt động bên ngoài sẽ thiên về công việc liên quan đến code; phụ thuộc vào integration cũng loại trừ những Project không có provider phù hợp.

Khi chưa có mô hình công việc chính thức, người dùng phải quản lý chi tiết thực hiện ở nơi khác hoặc dùng bằng chứng hoạt động như một chỉ dấu gián tiếp của tiến độ. Cả hai cách đều không kết nối đáng tin cậy kết quả mong muốn với công việc người dùng đã chọn làm.

---

## 4. Hiện trạng

Capability Project hiện tại sở hữu định danh Project, kết quả mong muốn, lifecycle và Project Cycle. Project Cycle đại diện cho một giai đoạn theo đuổi Project; bản thân nó không phải là một iteration lập kế hoạch ngắn hạn.

Capability Project Activity riêng biệt trình bày bằng chứng từ các nguồn đã liên kết và lưu snapshot hoạt động liên quan. Bằng chứng là tùy chọn, không định nghĩa hay điều khiển công việc của Project.

Sản phẩm hiện chưa triển khai capability Project Work. Baseline đã chấp nhận bao gồm Work Item và backlog; Subtask và Iteration nằm ngoài lát cắt đầu.

---

## 5. Nhu cầu người dùng

### UN-PW-001 — Chuyển ý định thành công việc

Là chủ sở hữu Project, tôi cần ghi lại những công việc cụ thể đóng góp vào kết quả mong muốn, để kết quả đó định hướng hành động thay vì chỉ là một tuyên bố.

### UN-PW-002 — Nhìn thấy trạng thái công việc

Là chủ sở hữu Project, tôi cần phân biệt công việc chưa bắt đầu, đang thực hiện, bị chặn hoặc đã hoàn tất, để biết việc nào cần chú ý.

### UN-PW-003 — Chia nhỏ công việc

Là chủ sở hữu Project, tôi cần chia một công việc lớn thành các bước nhỏ khi hữu ích, nhưng không bắt buộc mọi work item đều phải có subtask.

### UN-PW-004 — Giữ lại công việc chưa hoàn tất

Là chủ sở hữu Project, tôi cần công việc dang dở hoặc đã hủy vẫn được thể hiện rõ khi kế hoạch thay đổi, để lịch sử không khiến người khác hiểu nhầm rằng công việc đã hoàn thành.

### UN-PW-005 — Dùng Projects không cần integration

Là chủ sở hữu Project, tôi cần lập kế hoạch và theo dõi công việc mà không phải kết nối dịch vụ bên ngoài, để Projects vẫn hữu ích cho việc học và các nỗ lực không liên quan đến code.

### UN-PW-006 — Xem lại việc đã dự định và hoàn thành

Là chủ sở hữu Project, tôi cần so sánh công việc đã dự định với những gì thực sự hoàn thành, để điều chỉnh kế hoạch tiếp theo.

---

## 6. Mục tiêu sản phẩm

Mở rộng Projects từ việc thể hiện và quan sát một nỗ lực có chủ đích sang hỗ trợ cả công việc người dùng chọn để tiến tới mục tiêu đó, đồng thời giữ quyền kiểm soát của người dùng và tính đa dụng của Projects.

Sản phẩm nên kết nối ý định với hành động; không tối ưu người dùng theo số lượng work item, cũng không thay thế đánh giá của chủ sở hữu Project về việc kết quả mong muốn đã đạt được hay chưa.

---

## 7. Kết quả mong muốn

### DO-PW-001 — Project có thể chuyển thành hành động

Chủ sở hữu Project có thể chuyển kết quả mong muốn thành một tập hợp công việc có thể nhìn thấy.

### DO-PW-002 — Trạng thái thực hiện rõ ràng

Chủ sở hữu Project có thể thấy công việc nào sắp làm, đang thực hiện, bị chặn, đã hoàn tất hoặc không còn cần thiết.

### DO-PW-003 — Lịch sử trung thực

Công việc đã hoàn tất, còn dang dở và đã hủy vẫn phân biệt được; thay đổi kế hoạch không viết lại những gì đã xảy ra.

### DO-PW-004 — Không phụ thuộc lĩnh vực

Cùng một luồng lập kế hoạch công việc cốt lõi có thể dùng cho code, học tập và các loại Project khác mà không cần integration với provider.

### DO-PW-005 — Ý định và kết quả vẫn là hai khái niệm riêng

Work Item hoàn tất cung cấp thông tin về công việc đã làm; điều đó không tự động tuyên bố kết quả mong muốn của Project đã đạt được.

---

## 8. Phạm vi đã chấp nhận

### Work Item và backlog trong lát cắt đầu

- Tạo, xem, sửa, sắp xếp lại và hủy công việc trong một Project.
- Giữ Work Item `TODO` trong backlog có thứ tự ưu tiên tương đối.
- Theo dõi state set `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`, `CANCELED`.
- Lưu lịch sử status transition, không lưu phiên bản nội dung, actor hoặc reason.
- Xem công việc trong ngữ cảnh Project tương ứng.

### Các phase sau

- Chia Work Item thành subtask và xác định quy tắc nhất quán giữa trạng thái cha/con.
- Lên kế hoạch một nhóm công việc vào Iteration có giới hạn thời gian, độc lập với Project Cycle.
- Cuối Iteration, xem lại công việc đã lên kế hoạch so với việc đã hoàn thành và còn dang dở.
- Thêm ghi chú tiến triển do người dùng viết hoặc đính kèm bằng chứng liên quan.
- Trình bày bằng chứng hoạt động tùy chọn bên cạnh công việc mà không coi đó là trạng thái Work Item có thẩm quyền.

Lát cắt đầu chỉ bao gồm Work Item/backlog. Subtask, Iteration và tiến triển/bằng chứng được phân tích riêng khi có nhu cầu cho phase tiếp theo.

---

## 9. Ngoài phạm vi capability ban đầu

- Thay thế các công cụ đa mục đích như Jira, Linear hoặc GitHub Issues.
- Giao việc theo nhóm, vai trò cộng tác hoặc cân bằng khối lượng công việc.
- Đồ thị phụ thuộc giữa work item, critical path hoặc biểu đồ Gantt.
- Bắt buộc ước lượng, theo dõi thời gian hoặc chấm điểm năng suất theo work item.
- Tự động hoàn tất dựa trên commit, thời gian code hoặc hoạt động bên ngoài khác.
- Bắt buộc kết nối GitHub, WakaTime hoặc provider khác để dùng Project Work.
- Tự quyết định Project đã đạt kết quả mong muốn chỉ vì mọi work item đều hoàn tất.
- Cây work item có độ sâu tùy ý hoặc workflow engine có thể cấu hình.

Các giới hạn này giữ phiên bản đầu tập trung vào việc kết nối ý định của Project với công việc do người dùng quản lý. Chỉ xem xét lại khi nhu cầu đã được kiểm chứng cho thấy cần thiết.

---

## 10. Khái niệm sản phẩm

### Project Work Item

Một công việc mà chủ sở hữu Project chọn làm để tiến tới kết quả mong muốn của Project. Thuật ngữ domain/API là **Work Item**; nhãn giao diện là **Công việc**.

### Subtask

Một bước nhỏ hơn, không bắt buộc, nằm dưới Work Item. Nó giúp diễn đạt việc chia nhỏ công việc nhưng không tự định nghĩa lại kết quả mong muốn của Project.

### Backlog

Trong lát cắt đầu, backlog là danh sách ưu tiên có thứ tự của Work Item `TODO`. Trạng thái thực hiện là thông tin riêng; Iteration và việc chọn Work Item vào một đợt chưa thuộc phạm vi ban đầu.

### Iteration

Một giai đoạn có giới hạn được đề xuất để chọn và xem lại công việc. Nếu được đưa vào sản phẩm, Iteration khác với Project Cycle: Project Cycle hiện tại mô tả lifecycle theo đuổi Project, còn Iteration mô tả nhịp lập kế hoạch công việc.

### Bằng chứng tiến triển

Thông tin giúp người dùng xem lại việc đã xảy ra, chẳng hạn ghi chú tiến triển hoặc hoạt động tùy chọn từ integration. Bằng chứng có thể hỗ trợ đánh giá nhưng không âm thầm thay đổi trạng thái Work Item hay Project.

---

## 11. Nguyên tắc sản phẩm đã chấp nhận

1. **Người dùng sở hữu trạng thái công việc.** Có thể hiển thị bằng chứng bên ngoài nhưng không tự động hoàn tất hay mở lại Work Item.
2. **Hoàn tất Project và hoàn tất Work Item là khác nhau.** Hoàn tất các work item không tự động hoàn tất Project.
3. **Có thể đổi kế hoạch mà không xóa lịch sử.** Không được hiển thị công việc đã hủy hoặc còn dang dở như đã hoàn tất.
4. **Không bắt buộc integration.** Lập kế hoạch và thực thi cốt lõi phải dùng được cho Project không liên quan đến code.
5. **Project Cycle không phải Iteration.** Nhịp công việc không được làm quá tải khái niệm lifecycle Project hiện tại.
6. **Cố ý giữ capability nhỏ gọn.** Chỉ thêm cơ chế quản lý dự án khi có nhu cầu người dùng đã được kiểm chứng.

---

## 12. Giả định

- Trong bản phát hành đầu, work item chỉ có ý nghĩa trong ngữ cảnh một Project.
- Chủ sở hữu Project cần luồng thực thi cá nhân đơn giản trước khi cần quản lý dự án theo nhóm.
- Một số Project sẽ dùng công việc và bằng chứng do người dùng cập nhật thay vì integration bên ngoài.
- Work Item quay về `TODO` hoặc được khôi phục từ `CANCELED` sẽ vào cuối backlog.

---

## 13. Câu hỏi dành cho các phase sau

Các quyết định về state, backlog, lifecycle Project, Project Cycle, history và deletion cho lát cắt đầu đã được chấp nhận trong Product Specification. Các câu hỏi sau không chặn baseline V1:

### OQ-PW-001 — Subtask trong phase tương lai

Subtask nằm ngoài lát cắt đầu. Nếu được xem xét cho phase sau, cần quyết định độ sâu phân cấp và quy tắc hoàn tất giữa Work Item cha/con.

### OQ-PW-002 — Iteration trong phase tương lai

Iteration nằm ngoài lát cắt đầu. Nếu có nhu cầu, cần đánh giá riêng cách lập kế hoạch theo thời gian mà không làm thay đổi ý nghĩa Project Cycle.

Iteration và Subtask không thuộc scope đã chấp nhận cho lát cắt đầu; chỉ phân tích lại khi có nhu cầu cho phase tiếp theo.

---

## 14. Quyết định đã ghi nhận

| ID         | Quyết định                                                                                                     | Trạng thái   |
| ---------- | -------------------------------------------------------------------------------------------------------------- | ------------ |
| DEC-PW-001 | Projects hỗ trợ capability thực thi công việc bên cạnh ý định và quan sát hoạt động tùy chọn.                  | Đã chấp nhận |
| DEC-PW-002 | Lập kế hoạch công việc cốt lõi hỗ trợ Project không liên quan đến code và không yêu cầu integration bên ngoài. | Đã chấp nhận |
| DEC-PW-003 | Project Cycle và Iteration công việc (nếu có) là hai khái niệm khác nhau.                                      | Đã chấp nhận |
| DEC-PW-004 | Hoàn tất công việc không tự động tuyên bố kết quả Project đã đạt được.                                         | Đã chấp nhận |
| DEC-PW-005 | Projects V1 vẫn loại trừ quản lý work item đa mục đích; Project Work là phần mở rộng riêng.                    | Đã chấp nhận |
| DEC-PW-006 | Thuật ngữ domain/API là Work Item; nhãn giao diện là Công việc.                                                | Đã chấp nhận |

---

## 15. Bước tiếp theo

Các quyết định sản phẩm và API/schema baseline đã được chấp nhận. V1 đang được triển khai theo vertical slice; migration cần được chạy và kiểm chứng trước khi phát hành. Subtask, Iteration và tiến triển được phân tích riêng ở các phase sau.
