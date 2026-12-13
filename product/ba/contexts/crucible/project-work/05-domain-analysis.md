# Crucible — Project Work — Domain Analysis

> **Trạng thái:** Domain analysis đồng bộ với baseline sản phẩm đã chấp nhận
>
> **Context:** Crucible / Project Work
>
> **Phạm vi:** Phân tích domain cho lát cắt Work Item/backlog theo Product Specification đã chấp nhận. Chi tiết kỹ thuật chưa quyết định được ghi riêng, không làm thay đổi product invariant.

---

## 1. Tài liệu liên quan

- `01-ba-overview.md` — vấn đề và nhu cầu người dùng.
- `02-functional-requirements-business-rules.md` — requirements và business rules đã chấp nhận.
- `03-use-cases-acceptance-criteria.md` — use cases và acceptance criteria.
- `04-product-specification.md` — baseline hành vi sản phẩm đã chấp nhận.
- `../project/06-domain-analysis.md` — domain boundary của Project hiện tại.
- `../project-activity/03-integration-architecture.md` — precedent về reader port, module ownership và outbox.
- `../../../../../docs/modules/project-work.md` — technical direction cho module.
- `06-api-contract.md` — public contract proposal.
- `07-database-schema.md` — persistence và transaction proposal.

---

## 2. Nguyên tắc phân tích domain

### DAP-PW-001 — Domain model derive từ product behavior

Work Item, state transition và backlog order được mô hình hóa vì người dùng cần chúng, không vì một bảng database thuận tiện.

### DAP-PW-002 — Mỗi aggregate bảo vệ invariant thuộc ownership của nó

Work Item aggregate chịu trách nhiệm về nội dung và state transition của chính Work Item. Nó không sở hữu Project lifecycle hoặc danh sách toàn bộ Work Item của Project.

### DAP-PW-003 — Không nhúng Work Item vào Project

Project và Project Work cùng nằm trong Crucible nhưng có vòng đời, tần suất thay đổi và invariant khác nhau. Project identity giữ reference tới công việc qua `projectId`; không sở hữu collection Work Item trong aggregate.

### DAP-PW-004 — Current state và lịch sử là hai khái niệm

Work Item row/current aggregate state là trạng thái hiện tại có thẩm quyền. Transition history là các sự kiện nghiệp vụ đã xảy ra, append-only; không replay history để dựng Work Item.

### DAP-PW-005 — Backlog không phải Project Cycle

Backlog biểu diễn thứ tự tương đối của công việc chưa bắt đầu. Project Cycle tiếp tục biểu diễn một giai đoạn theo đuổi Project; chưa có Iteration trong lát cắt đầu.

### DAP-PW-006 — Ownership và quyền hạn kiểm tra tại use case

Work Item domain không xác thực JWT hoặc query Project persistence. Application orchestration xác minh Project/owner và lifecycle policy qua port do Project Work sở hữu.

---

## 3. Khái niệm domain

### 3.1. Project Work

Capability trong Crucible giúp người sở hữu Project ghi nhận công việc, điều khiển trạng thái và ưu tiên việc chưa bắt đầu. Project Work không thay thế Project; nó hoạt động trong ngữ cảnh Project.

### 3.2. Project Work Item

Một đơn vị công việc cụ thể do chủ sở hữu Project chọn làm. Work Item có identity, nội dung, state và vòng đời riêng. Trong lát cắt đầu, mỗi Work Item thuộc đúng một Project và một owner.

### 3.3. Work Item Status

Trạng thái hiện tại do người dùng xác nhận. Vocabulary đã chấp nhận trong Product Specification:

- `TODO` — chưa bắt đầu, thuộc backlog;
- `IN_PROGRESS` — đã bắt đầu;
- `BLOCKED` — không thể tiếp tục lúc này;
- `DONE` — người dùng xác nhận hoàn tất;
- `CANCELED` — không còn dự định làm, không đồng nghĩa hoàn tất.

Transition hợp lệ được liệt kê tại mục 6.

### 3.4. Backlog

Danh sách có thứ tự các Work Item `TODO` của một Project. Backlog không phải Work Item, Project Cycle hay Iteration riêng. Không có Work Item nào ngoài Project backlog ở lát cắt đầu.

### 3.5. Work Item Status Transition

Một sự thật lịch sử bất biến rằng một Work Item đã đổi từ status này sang status khác tại một thời điểm. Transition không chứa toàn bộ phiên bản Work Item và không phải message tự động điều khiển consumer.

### 3.6. Blocked Reason

Ngữ cảnh tùy chọn do người dùng ghi khi Work Item ở `BLOCKED`. Đây không phải nguyên nhân được hệ thống suy ra từ activity bên ngoài.

---

## 4. Aggregate và ownership

### 4.1. `ProjectWorkItem` Aggregate

```text
ProjectWorkItem (Aggregate Root)
├── WorkItemId
├── ProjectId
├── OwnerId
├── WorkItemTitle
├── WorkItemDescription?
├── WorkItemStatus
├── BlockedReason?          (chỉ có ý nghĩa khi BLOCKED)
├── BacklogPosition?        (chỉ có ý nghĩa khi TODO)
├── Revision
├── CreatedAt
└── UpdatedAt
```

Aggregate chịu trách nhiệm:

- Tạo Work Item ở trạng thái ban đầu `TODO`.
- Chuẩn hóa và xác thực title/description.
- Enforce transition hợp lệ giữa các Work Item status.
- Giữ state nhất quán khi vào/ra `BLOCKED`, `DONE`, `CANCELED` và backlog.
- Tăng Work Item revision khi có thay đổi nghiệp vụ thực sự; no-op không giả tạo revision.
- Phát biểu rõ transition xảy ra để application/infrastructure có thể lưu history trong cùng transaction.

Aggregate không chịu trách nhiệm:

- Kiểm tra owner có đăng nhập hay không.
- Đọc Project lifecycle hoặc áp dụng policy thao tác theo Project state.
- Query/giữ toàn bộ Work Item khác để quyết định thứ tự backlog.
- Đổi Project lifecycle, Project Cycle hay intended outcome.
- Gọi GitHub, WakaTime, Prisma hoặc HTTP.

### 4.2. Work Item không nằm trong `Project` Aggregate

`Project` aggregate hiện sở hữu title/description, Project lifecycle và Project Cycle. Thêm toàn bộ Work Item vào đó sẽ khiến mọi mutation work cạnh tranh revision với lifecycle và làm ranh giới transaction tăng theo số Work Item. Product behavior không yêu cầu mọi Work Item được load hoặc lưu cùng một lần đổi Project state; vì vậy Work Item là aggregate riêng.

Quan hệ domain là reference bằng `ProjectId`, không phải object graph `Project.workItems[]`.

### 4.3. Backlog có phải aggregate riêng?

Không tạo aggregate chứa toàn bộ Work Item. Backlog là ordered collection concept theo `ProjectId`; mỗi Work Item `TODO` có vị trí trong order. Thứ tự được thay đổi qua use case reorder với validation/consistency scope của đúng Project.

Đây là boundary nhỏ nhất phù hợp nếu collection cần được đọc/sắp xếp nhưng không có thêm behavior độc lập như Iteration, capacity, commitment hoặc planning lifecycle.

Reorder nhiều Work Item cần atomicity và conflict detection. Technical proposal dùng một `ProjectWorkItemBacklog` row làm revision/concurrency token theo Project; đây là persistence consistency mechanism, không biến backlog thành domain aggregate. Nếu sau này backlog có lifecycle/behavior riêng, đánh giá lại aggregate boundary dựa trên requirements cụ thể.

---

## 5. Value Objects và Entity

| Khái niệm             | Type đề xuất cho implementation                                      | Trách nhiệm                                                               |
| --------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Work Item identity    | `ProjectWorkItemId` value object                                     | Định danh, không cho ID rỗng/sai dạng theo convention domain              |
| Project reference     | `ProjectId` value object hoặc contract ID ổn định                    | Gắn Work Item với Project mà không import Project aggregate               |
| Work Item title       | `WorkItemTitle` value object                                         | Trim, bắt buộc có nội dung; API proposal giới hạn 200 Unicode code points |
| Work Item description | `WorkItemDescription` value object hoặc nullable string đã normalize | Chuẩn hóa blank thành null                                                |
| Status                | `WorkItemStatus` enum/value                                          | Tập trạng thái đã chấp nhận                                               |
| Blocked reason        | `BlockedReason` value object tùy chọn                                | Normalize và validate nội dung khi `BLOCKED`                              |
| Backlog position      | `BacklogPosition` value object hoặc primitive được kiểm soát         | Thứ tự tương đối trong phạm vi Project                                    |
| Revision              | integer concurrency value                                            | Tăng khi mutation có thay đổi thật                                        |

Không tạo Value Object cho mọi scalar chỉ để tăng số abstraction. Chỉ giữ những type giúp bảo vệ validation/invariant hoặc vocabulary domain.

### 5.1. `WorkItemStatusTransition`

Immutable domain record/value object gồm `workItemId`, `fromStatus`, `toStatus` và `occurredAt`. Không lưu actor hoặc reason trong lát cắt đầu.

Transition không phải entity thay đổi được và không có lifecycle riêng. Danh sách history không cần được load trọn vẹn vào `ProjectWorkItem` aggregate mỗi khi đổi state.

---

## 6. State transition ownership

Transition table đã được chấp nhận trong Product Specification:

| Từ            | Đến           | Ý nghĩa                           |
| ------------- | ------------- | --------------------------------- |
| `TODO`        | `IN_PROGRESS` | Bắt đầu làm; rời backlog          |
| `IN_PROGRESS` | `BLOCKED`     | Không thể tiếp tục                |
| `BLOCKED`     | `IN_PROGRESS` | Tiếp tục làm                      |
| `IN_PROGRESS` | `TODO`        | Dừng làm hiện tại; đưa về backlog |
| `BLOCKED`     | `TODO`        | Chưa tiếp tục; đưa về backlog     |
| `IN_PROGRESS` | `DONE`        | Người dùng xác nhận hoàn tất      |
| `DONE`        | `IN_PROGRESS` | Mở lại để tiếp tục                |
| `TODO`        | `CANCELED`    | Không còn cần làm                 |
| `IN_PROGRESS` | `CANCELED`    | Không còn cần làm                 |
| `BLOCKED`     | `CANCELED`    | Không còn cần làm                 |
| `CANCELED`    | `TODO`        | Khôi phục vào backlog             |

Aggregate method có thể diễn đạt intent bằng hành vi rõ ràng (`start`, `block`, `resume`, `returnToBacklog`, `complete`, `reopen`, `cancel`, `restore`) thay vì setter `setStatus()` cho phép mọi transition tùy ý.

Mỗi method:

1. Kiểm tra trạng thái hiện tại có cho phép hành động không.
2. Không mutate nếu transition không hợp lệ.
3. Normalize input phụ thuộc transition, ví dụ BlockedReason.
4. Cập nhật state và timestamp/revision đúng một lần nếu state thay đổi.
5. Tạo một transition fact/event đúng một lần.

Transition không được liệt kê trong bảng bị từ chối; không suy diễn `TODO → BLOCKED` hoặc `CANCELED → DONE`.

---

## 7. Domain invariants

### INV-PW-DOM-001 — Work Item luôn có Project

Work Item không thể được tạo hoặc rehydrate như work item độc lập không có Project reference hợp lệ.

### INV-PW-DOM-002 — Owner scope nhất quán

Project reference và owner của Work Item phải cùng chỉ tới một Project thuộc cùng owner. Application reader và persistence constraint cùng bảo vệ ranh giới này.

### INV-PW-DOM-003 — State thuộc vocabulary hợp lệ

Work Item luôn có đúng một status trong state model đã chấp nhận.

### INV-PW-DOM-004 — Transition hợp lệ

Không thể thay đổi Work Item từ state này sang state khác nếu transition không được cho phép.

### INV-PW-DOM-005 — `DONE` và `CANCELED` khác nhau

Work Item bị hủy không bao giờ được biểu diễn hoặc tính như Work Item hoàn tất.

### INV-PW-DOM-006 — Backlog chỉ chứa Work Item chưa bắt đầu

Work Item `TODO` có backlog position; Work Item ở status khác không chiếm vị trí backlog. Reorder không làm đổi status.

### INV-PW-DOM-007 — Blocked reason chỉ có ý nghĩa với `BLOCKED`

Lý do là tùy chọn. Khi Work Item rời `BLOCKED`, reason hiện tại được xóa; transition history không lưu reason.

### INV-PW-DOM-008 — Work Item status do user xác nhận

External activity, elapsed time hoặc Project lifecycle không tự đổi Work Item status.

### INV-PW-DOM-009 — Work Item không sở hữu Project outcome

Work Item completion không kết luận Project hoặc intended outcome đã hoàn tất.

### INV-PW-DOM-010 — Project Cycle không sở hữu Work Item

Work Item reference tới Project identity và tồn tại xuyên các Project Cycle; không gắn vào Cycle trong V1.

### INV-PW-DOM-011 — History append-only khi Project còn tồn tại

Transition đã được ghi nhận không sửa/xóa bởi các mutation Work Item thông thường. Nếu Project đủ điều kiện bị xóa, Work Item và history bị cascade sau destructive confirmation theo product policy.

### INV-PW-DOM-012 — No-op không tạo history

Yêu cầu đặt lại đúng trạng thái hiện tại là no-op hoặc bị từ chối theo use case; không tạo transition giả.

---

## 8. Quan hệ với Project và Application orchestration

Work Item domain không phụ thuộc trực tiếp Project domain. Use case Project Work dùng một application reader port để lấy:

```text
ProjectWorkItemProjectContext
├── FOUND / NOT_FOUND
├── owner scope
└── mutation policy for current lifecycle state
```

Reader chỉ trả contract do Project Work định nghĩa, không trả `Project` aggregate hoặc Project enum nội bộ.

Application handler chịu trách nhiệm:

1. Lấy `ownerId` từ authenticated principal ở presentation boundary.
2. Xác minh Project tồn tại và thuộc owner.
3. Áp dụng mutation policy theo Project lifecycle đã được xác nhận.
4. Tải Work Item theo `(projectId, workItemId, ownerId)` cho mutation hiện hữu.
5. Gọi hành vi domain cụ thể.
6. Ghi Work Item state và status transition history atomically.
7. Trả lỗi nghiệp vụ rõ ràng nếu not found, invalid transition hoặc concurrency conflict.

Các business rule nội tại Work Item (ví dụ transition hợp lệ) ở aggregate; rule “Work Item có được sửa trong Project `COMPLETED` không?” là policy orchestration liên quan hai capability và cần reader/application enforcement.

---

## 9. Lifecycle policy của Project

Product Specification đã chấp nhận:

| Project state | Work Item mutations |
| ------------- | ------------------- |
| `NOT_STARTED` | Cho phép            |
| `ACTIVE`      | Cho phép            |
| `PAUSED`      | Cho phép            |
| `STOPPED`     | Chỉ đọc             |
| `COMPLETED`   | Chỉ đọc             |

Đây là policy sản phẩm đã chấp nhận. Khi Project Pause/Stop/Complete/Reopen:

- Không tự sửa Work Item status.
- Không tạo Work Item transition history giả.
- Reopen cho phép tiếp tục cùng Work Item của Project identity.

Port contract và use-case acceptance criteria phải enforce policy này; không đưa Project lifecycle enum vào Work Item domain.

---

## 10. Domain events và historical facts

### 10.1. Work Item status change

Một status transition được ghi thành historical fact đồng transaction với Work Item. Payload nội bộ có thể biểu diễn:

```text
workItemId
projectId
ownerId (nếu cần để lưu/authorize consumer)
fromStatus
toStatus
occurredAt
```

Transition history lưu status trước/sau và thời điểm; không lưu actor, reason, title hay description. `BlockedReason` là dữ liệu hiện tại của Work Item, bị xóa khi rời `BLOCKED`, không được copy vào history.

### 10.2. History record không đồng nghĩa message bus

Yêu cầu history được đáp ứng bằng một transition record append-only ghi cùng transaction với Work Item update. Đây không phải event sourcing và không bắt buộc publish Kafka, BullMQ hoặc outbox message.

Nếu tương lai có consumer nghiệp vụ độc lập cần nhận `WorkItemCompleted`, bổ sung outbox riêng cùng transaction khi có consumer/retry semantics cụ thể. Không tạo event integration cho mọi CRUD trước nhu cầu.

---

## 11. Concurrency và transaction consistency

### 11.1. Work Item mutation

- Mỗi Work Item có revision riêng.
- Repository update predicate gồm Work Item identity, owner, Project và expected revision.
- Stale revision làm mutation thất bại; không tự retry bằng revision mới.
- Update Work Item và transition history của cùng một mutation phải commit/rollback cùng transaction.

### 11.2. Backlog reorder

Reorder là mutation nhiều Work Item trong cùng Project:

- Kiểm tra đúng tập Work Item `TODO` thuộc Project; không chấp nhận ID trùng, thiếu hoặc thừa.
- `ProjectWorkItemBacklog` giữ revision riêng; reorder gửi `expectedBacklogRevision` và thay toàn bộ thứ tự atomically.
- Gửi đúng thứ tự hiện tại là no-op, không tăng revision.
- Thay đổi membership (vào/ra `TODO`) và vị trí backlog được tuần tự hóa, cập nhật cùng transaction.

Backlog revision là technical consistency mechanism, không phải domain aggregate.

### 11.3. Project policy race

Work Item mutation khóa Project row trước khi kiểm tra lifecycle, sau đó khóa backlog row. Project lifecycle mutation và delete tuần tự hóa trên cùng Project row: Work Item mutation hoàn tất trước lifecycle close, hoặc đọc state đã đóng và bị từ chối. Controller-only check không đủ làm ranh giới correctness.

---

## 12. Xóa và retention

Product Specification đã chấp nhận:

- Không xóa Work Item riêng lẻ; dùng `CANCELED` và restore.
- Project đủ điều kiện xóa sẽ xóa Work Item cùng transition history sau xác nhận destructive action.

Tuy nhiên, Projects V1 hiện cho phép xóa Project chưa từng có Cycle. Nếu Work Item có thể tạo trước khi Start, delete Project sẽ xóa dữ liệu Work Item/history dù Project vốn chưa có lifecycle history.

Giữ nguyên rule xóa Project hiện tại và cascade Work Item/history nếu Project đủ điều kiện bị xóa. Confirmation phải nói rõ rằng thao tác xóa không thể hoàn tác và sẽ xóa cả Work Item cùng history; history không tồn tại sau khi Project bị xóa.

---

## 13. Persistence candidates

Persistence model không quyết định domain semantics, nhưng cần biểu đạt các khái niệm đã xác nhận:

### `ProjectWorkItem`

- identity, `projectId`, `ownerId`;
- title, description;
- status, blocked reason tùy chọn chỉ khi `BLOCKED`;
- backlog position 1-based, chỉ có cho `TODO`;
- revision và timestamps.

### `ProjectWorkItemTransition`

- Work Item reference, `projectId` và owner scope;
- from/to status;
- occurred-at timestamp;
- không lưu actor, reason hoặc content snapshot.

### `ProjectWorkItemBacklog`

Một row cho mỗi Project, composite key `(projectId, ownerId)`, sở hữu backlog revision và quan hệ tới Work Items. Project creation tạo row trong cùng transaction; migration backfill revision `1` cho Project hiện hữu. Work Item chỉ thuộc backlog khi `TODO`; unique position và check constraints bảo vệ persistence invariants.

Chi tiết Prisma models, constraints, indexes, locking và migration nằm trong `07-database-schema.md`.

---

## 14. Domain exception candidates

- `InvalidProjectWorkItemTitleException`
- `InvalidProjectWorkItemDescriptionException` (chỉ nếu description có validation riêng)
- `InvalidBlockedReasonException` chỉ khi reason có validation riêng ngoài trim/blank normalization
- `InvalidProjectWorkItemTransitionException`
- `ProjectWorkItemNotFoundException`
- `ProjectWorkItemRevisionConflictException`
- `ProjectWorkItemBacklogRevisionConflictException`
- `ProjectWorkItemBacklogOrderInvalidException`
- `ProjectWorkItemMutationNotAllowedForProjectStateException`

Public error codes tương ứng được đề xuất trong `06-api-contract.md`; cần bổ sung vào `@repo/contracts` trước implementation. Không để adapter/database exception lọt nguyên dạng ra HTTP.

---

## 15. Transition fact payload

```ts
interface ProjectWorkItemStatusChanged {
  workItemId: string;
  projectId: string;
  ownerId: string;
  fromStatus: WorkItemStatus;
  toStatus: WorkItemStatus;
  occurredAt: Date;
}
```

Đây là shape phân tích, không phải public API contract. `ownerId` chỉ giữ nếu persistence/history hoặc consumer cần; không mang description/title nếu không có use case tiêu thụ.

---

## 16. Invariant summary

| ID             | Invariant                                             | Owner candidate                             |
| -------------- | ----------------------------------------------------- | ------------------------------------------- |
| INV-PW-DOM-001 | Work Item thuộc đúng một Project                      | ProjectWorkItem + application/persistence   |
| INV-PW-DOM-002 | Owner và Project reference nhất quán                  | application reader + persistence constraint |
| INV-PW-DOM-003 | Status thuộc vocabulary đã duyệt                      | ProjectWorkItem aggregate                   |
| INV-PW-DOM-004 | Chỉ transition hợp lệ mới làm đổi status              | ProjectWorkItem aggregate                   |
| INV-PW-DOM-005 | DONE khác CANCELED                                    | ProjectWorkItem aggregate/read model        |
| INV-PW-DOM-006 | Chỉ TODO có backlog position                          | ProjectWorkItem + reorder use case          |
| INV-PW-DOM-007 | Blocked reason chỉ thuộc trạng thái BLOCKED           | ProjectWorkItem aggregate                   |
| INV-PW-DOM-008 | Evidence không tự đổi Work Item status                | application/product policy                  |
| INV-PW-DOM-009 | Work Item không quyết định Project completion         | boundary giữa Project và Work Item          |
| INV-PW-DOM-010 | Work Item không gắn cứng vào Project Cycle            | Project Work domain policy                  |
| INV-PW-DOM-011 | Transition history append-only                        | transition record/repository                |
| INV-PW-DOM-012 | Reorder và Work Item transition không partial success | application transaction/repository          |

---

## 17. Các điểm xác minh trước phát hành

1. Xác minh migration trên PostgreSQL, gồm composite relations, cascading delete và check constraints.
2. Kiểm thử Project row → backlog row lock ordering, compare-and-swap, position renumbering và rollback.
3. Dùng cùng title limit (200 Unicode code points), nullable text normalization và request-body limit chung trong mọi API entry point.
4. Xác nhận stable public error codes của API contract được export qua `@repo/contracts`.

---

## 18. Bước tiếp theo

Hoàn tất các điểm xác minh ở mục 17 trước khi phát hành. Giữ các quyết định sản phẩm tại `04-product-specification.md` và API/schema contract đã duyệt làm baseline; migration chưa được áp dụng vào database.
