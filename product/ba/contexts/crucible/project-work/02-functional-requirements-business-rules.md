# Crucible — Project Work — Yêu cầu chức năng và Quy tắc nghiệp vụ

> **Trạng thái:** Baseline requirements và business rules đã được chấp nhận
>
> **Context:** Crucible / Project Work
>
> **Mục đích:** Chuyển nhu cầu trong BA Overview thành yêu cầu chức năng và quy tắc nghiệp vụ cho capability Work Item/backlog. Tài liệu không quy định API, schema hay kiến trúc triển khai.

---

## 1. Tài liệu liên quan

- `01-ba-overview.md` — vấn đề, nhu cầu, kết quả mong muốn và phạm vi khám phá của Project Work.
- `../project/05-product-specification.md` — baseline hành vi Projects V1.
- `../project-activity/06-product-specification.md` — baseline trình bày bằng chứng hoạt động tùy chọn.

Projects V1 hiện không bao gồm quản lý Work Item. Các yêu cầu dưới đây mô tả phần mở rộng được đề xuất; chúng không sửa lại lịch sử hoặc phạm vi của baseline V1.

---

## 2. Nguyên tắc phân tích yêu cầu

### RP-PW-001 — Có thể truy nguyên

Mỗi yêu cầu chức năng phải truy nguyên về ít nhất một nhu cầu người dùng hoặc kết quả mong muốn trong `01-ba-overview.md`. Không đưa tính năng vào chỉ vì thường thấy ở các công cụ quản lý dự án.

### RP-PW-002 — Phân biệt yêu cầu và quy tắc

Yêu cầu chức năng mô tả người dùng hoặc hệ thống cần có khả năng gì. Quy tắc nghiệp vụ mô tả điều kiện, ranh giới hoặc invariant chi phối khả năng đó.

### RP-PW-003 — Không khóa thiết kế kỹ thuật quá sớm

Yêu cầu và quy tắc không quy định endpoint, database, framework, aggregate, event hay cách tổ chức module.

### RP-PW-004 — Tách quyết định sản phẩm khỏi chi tiết triển khai

Các quyết định sản phẩm đã chấp nhận được ghi rõ trong Product Specification. Chi tiết API, schema, validation limit và kiến trúc triển khai thuộc technical design.

---

## 3. Phạm vi phân tích

Tài liệu này tập trung vào lát cắt đầu tiên đã chấp nhận:

```text
Project
  └── Work Item và backlog
        ├── Ghi nhận công việc
        ├── Sắp xếp công việc chưa lên kế hoạch
        ├── Theo dõi trạng thái
        └── Giữ phân biệt giữa hoàn tất và không hoàn tất
```

Ngoài phạm vi lát cắt đầu:

- Subtask và quy tắc trạng thái cha/con.
- Iteration và review cuối Iteration.
- Ghi chú tiến triển, attachment hoặc evidence thủ công.
- Tích hợp trạng thái Work Item với GitHub, WakaTime hay provider khác.
- Phân công nhiều người, dependency, estimate, deadline riêng của Work Item.

Các capability này cần được phân tích ở giai đoạn riêng sau khi lát cắt Work Item/backlog được xác nhận.

---

## 4. Yêu cầu chức năng

### FR-PW-001 — Tạo Work Item trong Project

Hệ thống phải cho phép chủ sở hữu Project ghi nhận một Work Item thuộc Project đó.

**Truy nguyên:** UN-PW-001, DO-PW-001.

Title bắt buộc, description tùy chọn. Tạo Work Item được phép khi Project `NOT_STARTED`, `ACTIVE` hoặc `PAUSED`; chỉ đọc khi `STOPPED` hoặc `COMPLETED`.

### FR-PW-002 — Xem danh sách Work Item của Project

Hệ thống phải cho phép chủ sở hữu Project xem các Work Item trong ngữ cảnh Project tương ứng và phân biệt các trạng thái công việc.

**Truy nguyên:** UN-PW-002, DO-PW-002.

Danh sách phân biệt các trạng thái; backlog chỉ gồm Work Item `TODO`, còn `CANCELED` có thể được xem trong nhóm đã hủy.

### FR-PW-003 — Cập nhật nội dung Work Item

Hệ thống phải cho phép chủ sở hữu Project cập nhật thông tin mô tả của Work Item khi kế hoạch hoặc cách hiểu công việc thay đổi.

**Truy nguyên:** UN-PW-001, UN-PW-004.

Title và description có thể cập nhật trong các Project state cho phép mutation. Lát cắt đầu không lưu lịch sử phiên bản nội dung; Work Item history chỉ ghi nhận status transition.

### FR-PW-004 — Cập nhật trạng thái thực hiện

Hệ thống phải cho phép chủ sở hữu Project thể hiện trạng thái hiện tại của Work Item, bao gồm công việc chưa bắt đầu, đang thực hiện, bị chặn và hoàn tất.

**Truy nguyên:** UN-PW-002, DO-PW-002.

Dùng state set `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`, `CANCELED` và transition đã định nghĩa trong Product Specification. Blocked reason tùy chọn; cho phép mở lại `DONE` thành `IN_PROGRESS` và khôi phục `CANCELED` thành `TODO`.

### FR-PW-005 — Sắp xếp backlog

Hệ thống phải cho phép chủ sở hữu Project sắp xếp thứ tự các Work Item chưa bắt đầu trong backlog, để người dùng có thể xác định việc nào cần ưu tiên xem xét trước. Ở lát cắt đầu chưa có Iteration; chuyển Work Item sang `IN_PROGRESS` thể hiện người dùng đã bắt đầu công việc.

**Truy nguyên:** UN-PW-001, DO-PW-001.

Thứ tự biểu thị ưu tiên tương đối. Chỉ Work Item `TODO` được sắp xếp; Work Item quay lại `TODO` được thêm cuối backlog.

### FR-PW-006 — Hủy Work Item mà không ghi nhận hoàn tất

Hệ thống phải cho phép chủ sở hữu Project thể hiện Work Item không còn cần thực hiện, đồng thời giữ rõ rằng Work Item đó đã bị hủy chứ không phải hoàn tất.

**Truy nguyên:** UN-PW-004, DO-PW-003.

Work Item bị hủy không bị xóa riêng lẻ; có thể khôi phục về `TODO`. Xóa Project đủ điều kiện sẽ xóa Work Item và history sau xác nhận destructive action.

### FR-PW-007 — Xem lại trạng thái công việc

Hệ thống phải cung cấp cách để chủ sở hữu Project nhận biết công việc đã hoàn tất, đang thực hiện, bị chặn, chưa bắt đầu hoặc không còn cần thiết.

**Truy nguyên:** UN-PW-002, UN-PW-006, DO-PW-002.

Phải lưu lịch sử status transition gồm trạng thái trước/sau và thời điểm. Không lưu actor, reason hoặc phiên bản nội dung trong lát cắt đầu.

### FR-PW-008 — Sử dụng không cần tích hợp ngoài

Hệ thống phải cho phép người dùng tạo, sắp xếp và cập nhật trạng thái Work Item mà không cần kết nối provider bên ngoài.

**Truy nguyên:** UN-PW-005, DO-PW-004.

---

## 5. Quy tắc nghiệp vụ

### BR-PW-001 — Work Item thuộc một Project

Trong phạm vi ban đầu, một Work Item chỉ có ý nghĩa bên trong một Project; không tạo Work Item độc lập ngoài Project.

**Truy nguyên:** giả định phạm vi trong UN-PW-001 và mục 12 của BA Overview.
**Trạng thái:** Đã chấp nhận.

### BR-PW-002 — Quyền sở hữu theo Project

Người dùng chỉ được xem hoặc thay đổi Work Item thuộc Project mà họ có quyền sở hữu.

**Truy nguyên:** ranh giới quyền sở hữu của Project trong baseline hiện tại.
**Trạng thái:** Đã chấp nhận; enforcement theo authorization baseline của Project.

### BR-PW-003 — Work Item không quyết định trạng thái Project

Thay đổi trạng thái Work Item không tự động thay đổi lifecycle state, Project Cycle hoặc intended outcome của Project.

**Truy nguyên:** DO-PW-005, DEC-PW-004.
**Trạng thái:** Đã chấp nhận.

### BR-PW-004 — Bằng chứng ngoài không tự đổi trạng thái Work Item

Activity từ integration có thể được trình bày làm ngữ cảnh, nhưng không tự động hoàn tất, mở lại hoặc hủy Work Item.

**Truy nguyên:** nguyên tắc 1 trong mục 11 của BA Overview; Project Activity là evidence tùy chọn.
**Trạng thái:** Đã chấp nhận.

### BR-PW-005 — Hoàn tất và hủy là kết quả khác nhau

Work Item đã hoàn tất phải phân biệt với Work Item bị hủy hoặc còn dang dở. Không được tính Work Item bị hủy như Work Item đã hoàn tất khi tổng hợp tiến triển.

**Truy nguyên:** UN-PW-004, DO-PW-003.
**Trạng thái:** Đã chấp nhận.

### BR-PW-006 — Trạng thái Work Item do người dùng xác nhận

Hệ thống không suy ra rằng Work Item hoàn tất chỉ từ việc có activity, hết thời gian hoặc Project chuyển lifecycle.

**Truy nguyên:** nguyên tắc 1 và 2 trong mục 11 của BA Overview.
**Trạng thái:** Đã chấp nhận.

### BR-PW-007 — Thứ tự backlog không phải trạng thái thực hiện

Vị trí ưu tiên của Work Item trong backlog không tự biểu thị rằng Work Item đã bắt đầu hoặc hoàn tất. Trong lát cắt đầu, backlog là danh sách có thứ tự của Work Item chưa bắt đầu; trạng thái là thông tin thực thi riêng.

**Truy nguyên:** FR-PW-005.
**Trạng thái:** Đã chấp nhận.

### BR-PW-008 — Không dùng Project Cycle thay cho Iteration

Project Cycle tiếp tục biểu thị giai đoạn theo đuổi Project như định nghĩa trong Projects V1. Không diễn giải nó thành một sprint hoặc chu kỳ Work Item ngắn hạn.

**Truy nguyên:** DEC-PW-003.
**Trạng thái:** Đã chấp nhận.

### BR-PW-009 — Work Item tồn tại xuyên Project Cycle

Work Item thuộc Project identity, không gắn vào một Project Cycle cụ thể; Project Cycle không tự tạo, kết thúc hoặc chuyển trạng thái Work Item.

**Trạng thái:** Đã chấp nhận.

### BR-PW-010 — Project lifecycle kiểm soát quyền mutation

Work Item mutation được phép khi Project `NOT_STARTED`, `ACTIVE` hoặc `PAUSED`; Project `STOPPED` và `COMPLETED` chỉ cho phép đọc. Reopen không tự đổi Work Item state, backlog order hoặc history.

**Trạng thái:** Đã chấp nhận.

### BR-PW-011 — Deletion giữ đúng semantics

Không xóa Work Item riêng lẻ; dùng `CANCELED` và restore. Khi Project đủ điều kiện bị xóa, cascade Work Item cùng transition history sau destructive confirmation.

**Trạng thái:** Đã chấp nhận.

---

## 6. Ranh giới còn lại

Giới hạn độ dài title/description và chi tiết hiển thị/validation sẽ được chốt trong thiết kế API/UI. Các điểm này không thay đổi state model, lifecycle policy, backlog semantics hoặc history đã được chấp nhận.

---

## 7. Ma trận truy nguyên sơ bộ

| Nhu cầu / kết quả                                 | Requirement                                       |
| ------------------------------------------------- | ------------------------------------------------- |
| UN-PW-001 — Chuyển ý định thành công việc         | FR-PW-001, FR-PW-003, FR-PW-005                   |
| UN-PW-002 — Nhìn thấy trạng thái công việc        | FR-PW-002, FR-PW-004, FR-PW-007                   |
| UN-PW-003 — Chia nhỏ công việc                    | Chưa thuộc scope Work Item/backlog; phân tích sau |
| UN-PW-004 — Giữ lại công việc chưa hoàn tất       | FR-PW-003, FR-PW-006, FR-PW-007                   |
| UN-PW-005 — Dùng Projects không cần integration   | FR-PW-008                                         |
| UN-PW-006 — Xem lại việc đã dự định và hoàn thành | FR-PW-007; Iteration thuộc phase sau              |
| DO-PW-005 — Ý định và kết quả vẫn riêng biệt      | BR-PW-003, BR-PW-006                              |

---

## 8. Ngoài phạm vi

- Định nghĩa API, event, database schema hoặc domain model.
- Chốt module boundary hay dependency direction.
- Subtask và quy tắc hoàn thành parent.
- Iteration, lập kế hoạch theo thời gian và carry-over.
- Chấm điểm tiến độ hoặc năng suất.
- Đồng bộ work item với công cụ bên ngoài.

---

## 9. Bước tiếp theo

Use case và acceptance criteria trong `03-use-cases-acceptance-criteria.md` khớp baseline requirements này. API/schema và consistency contract đã được duyệt; V1 implementation đang tiến hành, còn Subtask, Iteration và progress evidence ở các phase sau.
