# Crucible — Project Work — Technical Design

> **Trạng thái:** Technical baseline đã duyệt; V1 implementation đang tiến hành
>
> **Context:** Crucible / Project Work
>
> **Phạm vi:** Technical direction và implementation cho lát cắt Work Item/backlog dựa trên product baseline đã chấp nhận. Migration đã được tạo nhưng chưa áp dụng vào database.

---

## 1. Tài liệu liên quan

- `../../product/ba/contexts/crucible/project-work/01-ba-overview.md` — vấn đề, nhu cầu và phạm vi khám phá.
- `../../product/ba/contexts/crucible/project-work/02-functional-requirements-business-rules.md` — requirements và business rules đã chấp nhận.
- `../../product/ba/contexts/crucible/project-work/03-use-cases-acceptance-criteria.md` — luồng và tiêu chí chấp nhận.
- `../../product/ba/contexts/crucible/project-work/04-product-specification.md` — product baseline đã chấp nhận.
- `../../product/ba/contexts/crucible/project-work/05-domain-analysis.md` — domain concepts và aggregate boundary.
- `../../product/ba/contexts/crucible/project-work/06-api-contract.md` — route, DTO, response và error contract đã duyệt.
- `../../product/ba/contexts/crucible/project-work/07-database-schema.md` — Prisma/PostgreSQL schema, locking và migration.
- `../../product/ba/contexts/crucible/project/06-domain-analysis.md` — boundary và semantics của Project hiện tại.
- `../../product/ba/contexts/crucible/project-activity/03-integration-architecture.md` — precedent cho sibling modules, reader ports và outbox.
- `../01-architecture.md` — dependency direction, bounded contexts và module composition.
- `./backend.md` — cấu trúc backend feature.

---

## 2. Mục tiêu thiết kế

1. Thêm khả năng quản lý việc thực hiện mà không làm phình `Project` aggregate.
2. Giữ Project, Work Item và Activity là các capability có ownership riêng trong cùng bounded context `Crucible`.
3. Hỗ trợ Project code và non-code như nhau; không yêu cầu integration ngoài.
4. Bảo vệ quyền sở hữu, trạng thái Work Item, thứ tự backlog và lịch sử trước request stale hoặc race.
5. Dùng persistence và delivery infrastructure hiện có; không thêm broker, worker hoặc service vận hành mới nếu chưa có use case cần chúng.
6. Giữ rõ ranh giới giữa trạng thái công việc và kết luận Project đã đạt intended outcome.

---

## 3. Boundary và composition

### 3.1. Module layout đề xuất

```text
apps/server/src/contexts/crucible/
├── crucible.module.ts
├── project/                  Project identity, lifecycle, Cycle, outcome
├── project-work/             Work Item, backlog, state history
└── project-activity/         Activity sources, evidence, snapshots
```

`ProjectWorkItemModule` là sibling của `ProjectModule` và `ProjectActivityModule`, được thêm vào `CrucibleModule`. Nó sở hữu Work Item, backlog order và các use case tương ứng. `Project` tiếp tục sở hữu lifecycle, Project Cycle và intended outcome.

Không thêm `WorkItem[]` vào `Project` aggregate, không để Project repository ghi Work Item, và không biến Project revision thành revision của toàn bộ công việc. Work Item có thể thay đổi thường xuyên hơn ý định/lifecycle của Project; hai loại thay đổi không nên tranh cùng một aggregate revision.

### 3.2. Dependency direction

```text
ProjectWorkItem presentation
        ↓
ProjectWorkItem application ──► ProjectWorkItem domain
        │                           ▲
        ├──► ProjectWorkItem ports ─────┤
        ▲                           │
ProjectWorkItem infrastructure ─────────┘
```

- Command/query handlers chỉ phụ thuộc Work Item domain và các port Work Item sở hữu.
- `ProjectWorkItem` không import Project aggregate, Project repository, Prisma model trong domain, hoặc Project Activity.
- Để xác nhận Project tồn tại/quyền sở hữu và đọc lifecycle policy, Work Item application khai báo một `ProjectWorkItemProjectReader` port. Adapter của Work Item ở infrastructure đọc dữ liệu Project bằng `PrismaService` theo pattern đang dùng trong `project-activity`.
- Port trả về một contract nhỏ do Work Item định nghĩa, không trả Project domain object. Ví dụ: `NOT_FOUND`, `WORK_ITEMS_READ_ONLY`, `WORK_ITEMS_MUTABLE`; adapter ánh xạ các lifecycle state theo policy ở mục 10.
- Không cần import `ProjectModule` vào `ProjectWorkItemModule` nếu việc tích hợp chỉ là đọc qua adapter Prisma. Tránh dependency hai chiều.
- Activity hiện không cần biết Work Item. Chỉ khi có consumer thực tế mới bổ sung event contract riêng, không để Work Item phụ thuộc vào Activity.

### 3.3. Composition root

`ProjectWorkItemModule` đăng ký controller, command/query handlers, reader port, Work Item repository/read model và mapper; `CrucibleModule` ghép module. Không đặt logic nghiệp vụ ở `CrucibleModule`.

---

## 4. Domain model đề xuất

### 4.1. Work Item aggregate

`ProjectWorkItem` là aggregate root độc lập, thuộc một Project và một owner. Nó bảo vệ:

- Tiêu đề bắt buộc, description tùy chọn.
- Trạng thái Work Item.
- Revision optimistic-concurrency riêng.
- Thời điểm tạo/cập nhật.
- Các transition domain hợp lệ theo state model đã chấp nhận.

Domain factory tự normalize/validate và tạo identity; rehydrate chỉ dựng state đã persist. Handler chịu trách nhiệm authorization, đọc Project policy và orchestration. Repository chịu trách nhiệm compare-and-swap trong database.

### 4.2. State model đã chấp nhận

```text
TODO ──► IN_PROGRESS ──► DONE
             │              │
             ▼              └──► IN_PROGRESS (nếu cho phép reopen)
          BLOCKED ──► IN_PROGRESS
             │
             └──► TODO (thêm cuối backlog)

TODO / IN_PROGRESS / BLOCKED ──► CANCELED
CANCELED ──► TODO (restore về cuối backlog)
```

Các transition khác không được hỗ trợ. Không cho phép trạng thái tự đổi do Project lifecycle hoặc provider activity. Blocked reason tùy chọn; khi rời `BLOCKED`, reason hiện tại bị xóa và không ghi vào transition history.

### 4.3. Backlog không phải Iteration

Ở lát cắt đầu, backlog là danh sách ưu tiên có thứ tự chỉ gồm Work Item `TODO`. Chưa tạo Iteration, sprint hoặc liên kết Work Item với Project Cycle. Work Item quay lại hoặc được restore về `TODO` sẽ được thêm cuối backlog.

---

## 5. Persistence design ứng viên

PostgreSQL/Prisma hiện có tiếp tục là persistence. Models, constraints, indexes và migration được mô tả ở schema design; migration đã tạo nhưng chưa áp dụng vào database.

### 5.1. `ProjectWorkItem`

| Field                    | Vai trò                                                     |
| ------------------------ | ----------------------------------------------------------- |
| `id`                     | Identity Work Item                                          |
| `projectId`              | Project sở hữu Work Item                                    |
| `ownerId`                | Scope authorization và composite relation                   |
| `title`                  | Nội dung bắt buộc                                           |
| `description`            | Nội dung tùy chọn                                           |
| `status`                 | Work Item state                                             |
| `blockedReason`          | Tùy chọn khi `BLOCKED`; xóa khi rời trạng thái              |
| `position`               | Thứ tự trong backlog; chỉ có ý nghĩa với trạng thái backlog |
| `revision`               | Optimistic concurrency version, riêng với Project revision  |
| `createdAt`, `updatedAt` | Thời điểm tạo/cập nhật                                      |

Database invariants:

- Composite foreign key `(projectId, ownerId)` tham chiếu Project `(id, ownerId)`, giống pattern `ProjectActivitySource`; không thể gắn Work Item vào Project của owner khác.
- Unique `(id, projectId, ownerId)` hỗ trợ relation tới transition history có cùng owner/Project; index phục vụ list theo `(projectId, ownerId, status, position)`.
- Prisma field nhiều từ dùng camelCase cùng `@map` snake_case; bảng dùng tên số nhiều snake_case.
- Thêm migration mới, không sửa migration đã chạy.

### 5.2. `ProjectWorkItemTransition`

Lưu lịch sử thay đổi trạng thái cần cho việc xem lại:

| Field                                | Vai trò                          |
| ------------------------------------ | -------------------------------- |
| `id`                                 | Identity transition              |
| `workItemId`, `projectId`, `ownerId` | Work Item và authorization scope |
| `fromStatus`, `toStatus`             | Chuyển trạng thái                |
| `occurredAt`                         | Thời điểm transition             |

Transition được ghi **cùng transaction** với cập nhật Work Item. Chỉ ghi khi trạng thái thực sự đổi; no-op không tạo history row. Tạo Work Item tạo baseline state trong Work Item row, không cần giả tạo transition `null → TODO`.

Đây là audit/history cho use case sản phẩm, không phải event sourcing: Work Item row là trạng thái hiện tại có thẩm quyền; transition log không được replay để dựng aggregate.

### 5.3. `ProjectWorkItemBacklog` và thứ tự

Một lần reorder tác động nhiều Work Item, nên revision riêng trên từng Work Item không ngăn hai tab ghi đè thứ tự của nhau. `ProjectWorkItemBacklog` có một row cho mỗi Project và giữ `revision` riêng:

- Tạo Work Item `TODO`, đổi status vào/ra `TODO`, và reorder thực sự làm đổi thứ tự tăng backlog revision.
- Reorder gửi danh sách đầy đủ ID `TODO` cùng `expectedBacklogRevision`.
- Repository kiểm tra revision và xác nhận danh sách ID đúng tập Work Item `TODO` thuộc Project/owner trong một transaction; sau đó ghi positions `1..n` và tăng revision.
- Gửi đúng thứ tự hiện tại là no-op, không tăng revision. Status transition không đổi backlog membership cũng không tăng revision.
- Mọi mutation khóa Project row trước, kiểm tra lifecycle, rồi khóa backlog row; GET không khởi tạo hoặc sửa backlog row.
- Revision mismatch trả conflict; không áp dụng thứ tự một phần.

Backlog order đã được chấp nhận là ưu tiên tương đối và reorder phải conflict-safe. Contract đề xuất dùng backlog revision riêng; không dựa vào thứ tự `createdAt` thay cho ưu tiên do người dùng chủ động sắp xếp.

### 5.4. Xóa Project và Work Item

Project hiện cho phép xóa vĩnh viễn khi chưa từng có Cycle. Nếu người dùng có thể tạo Work Item cho Project `NOT_STARTED`, xóa Project có thể xóa cả Work Item và transition history của chúng.

Product decision đã chấp nhận giữ nguyên eligibility xóa Project hiện tại và cascade Work Item cùng history khi Project bị xóa hợp lệ. Delete confirmation phải cảnh báo rõ việc xóa vĩnh viễn dữ liệu Work Item/history, kể cả khi Project chưa từng có Cycle.

---

## 6. Application use cases và persistence

### Commands

- `CreateProjectWorkItem`
- `UpdateProjectWorkItem`
- `ChangeProjectWorkItemStatus`
- `ReorderProjectWorkItemBacklog`

Cancel và restore là các status transition qua `ChangeProjectWorkItemStatus`, không phải command hay endpoint riêng. Mỗi mutation nhận owner từ principal đã xác thực; không tin owner ID từ body. Update/status dùng `expectedRevision`; reorder dùng `expectedBacklogRevision`. Handler trả lỗi nghiệp vụ tường minh qua `Result` theo convention module hiện tại; lỗi ngoài dự kiến được ném tiếp, không bị đổi thành success-shaped fallback.

### Queries

- `ListProjectWorkItems` — lọc bằng `projectId + ownerId`, trả toàn bộ Work Item ở V1; sắp theo status order và `position` đã chốt.
- `ListProjectWorkItemTransitions` — đọc history theo `occurredAt`, phân trang mặc định 20, tối đa 100.
- `GetProjectWorkItem` chỉ khi UI/use case cần trang chi tiết riêng; chưa cần tạo sớm nếu Work Item hiển thị trong Project detail.

Read path nên dùng reader/query model riêng thay vì load toàn bộ Work Item aggregate collection. Board không phân trang ở V1 để client có đủ tập `TODO` khi reorder; transition history có phân trang.

### Transaction boundary

- Mọi mutation: lock Project row, kiểm tra lifecycle state, đảm bảo backlog row tồn tại rồi lock backlog row; sau đó compare-and-swap Work Item theo `(id, projectId, ownerId, expectedRevision)` khi cần.
- Tạo Work Item: persist Work Item ở `TODO`, thêm cuối backlog và tăng backlog revision atomically.
- Đổi trạng thái: lưu history row nếu status đổi; cập nhật/renumber backlog positions và backlog revision nếu membership thay đổi — tất cả trong cùng transaction.
- Reorder: compare-and-swap backlog revision, xác minh membership và cập nhật toàn bộ thứ tự atomically.
- Cập nhật nội dung không đổi state: ghi Work Item theo revision; không tạo transition row.

Không dùng Project aggregate mutation service cho Work Item. Không cập nhật Project revision khi Work Item đổi.

---

## 7. HTTP API và contracts

Backend giữ REST controller + CQRS dispatch theo Projects hiện tại. Contract chi tiết nằm trong [`06-api-contract.md`](../../product/ba/contexts/crucible/project-work/06-api-contract.md); các route đã triển khai:

```text
GET    /projects/:projectId/work-items
POST   /projects/:projectId/work-items
PUT    /projects/:projectId/work-items/:workItemId
PATCH  /projects/:projectId/work-items/:workItemId/status
PUT    /projects/:projectId/work-items/backlog/order
GET    /projects/:projectId/work-items/:workItemId/history
```

Mọi route dùng JWT guard; project/work item IDs được validate ở presentation boundary; owner lấy từ principal; response/errors theo contract hiện có. Revision conflict trả conflict có thể nhận biết được để client yêu cầu refresh thay vì ghi đè. Chưa có endpoint xóa Work Item riêng; cancel/restore dùng status endpoint.

Public response types và status vocabulary được đặt trong `packages/contracts`, không export Prisma enum hoặc domain types qua process boundary. DTO validate runtime input ở API; client Server Action cũng validate dữ liệu runtime trước khi gọi API.

---

## 8. Client integration

Thêm client capability riêng, candidate path `apps/client/features/project-work/`:

```text
features/project-work/
├── api/          server-only API reads
├── actions/      Server Actions và runtime validation
├── components/   backlog, work item editor, status controls
└── lib/          state labels/sorting helpers nếu thực sự cần
```

Project detail page tải Project và Work Item board ở server, sau đó render Kanban với một cột cho mỗi status trong ngữ cảnh Project. Kéo thẻ sang cột khác để thực hiện transition hợp lệ; kéo thẻ trong cột `TODO` để reorder backlog qua revision riêng. Nút transition và mũi tên reorder vẫn có mặt như lựa chọn không dùng kéo thả. Server Actions gọi API bằng `apiFetch`, trả mutation result phân biệt success/error, và revalidate Project detail sau khi ghi. Không để access token trong browser; state hiển thị sau mutation lấy từ response authoritative hoặc refetch khi conflict.

Chưa thêm sidebar section, dashboard, notification hay realtime chỉ để quảng bá Work Item. Điểm truy cập đầu tiên là Project detail, phù hợp với ownership hiện tại.

---

## 9. Events và tích hợp bất đồng bộ

- Không cần Kafka hoặc queue cho CRUD Work Item/backlog.
- Không cần phát domain event nếu hiện chưa có consumer nghiệp vụ độc lập.
- `ProjectWorkItemTransition` history được ghi đồng bộ trong transaction; đây không phải outbox và không phải message bus.
- Nếu một consumer sau này cần phản ứng với `ProjectWorkItemCompleted`, domain event có thể được ghi qua transactional outbox trong cùng transaction. Chỉ thêm event contract khi có consumer và failure/retry semantics cụ thể.
- Project Activity tiếp tục là evidence tùy chọn; không cập nhật Work Item state từ commit, PR hay coding time.

---

## 10. Project lifecycle policy đã chấp nhận

| Project state | Policy                                                         |
| ------------- | -------------------------------------------------------------- |
| `NOT_STARTED` | Cho phép mutation Work Item                                    |
| `ACTIVE`      | Cho phép mutation Work Item                                    |
| `PAUSED`      | Cho phép mutation Work Item                                    |
| `STOPPED`     | Chỉ đọc                                                        |
| `COMPLETED`   | Chỉ đọc                                                        |
| Sau `REOPEN`  | Cho phép mutation tiếp tục; giữ nguyên Work Item state/history |

Bảng này là behavior đã chấp nhận nhưng chưa implement. Adapter `ProjectWorkItemProjectReader` phải cung cấp đủ thông tin để application enforce policy. Mọi chuyển Project lifecycle giữ nguyên Work Item state/history; không có bulk auto-complete hoặc auto-cancel.

---

## 11. Concurrency, authorization và lỗi

- Mỗi Work Item mutation dùng owner/project scope ở cả read lẫn atomic write predicate.
- Revision mismatch là conflict nghiệp vụ có chủ đích; không tự retry mutation bằng revision mới vì sẽ ghi đè intent của user.
- Reorder kiểm tra toàn bộ ID thuộc đúng owner, Project và backlog state; thiếu/thừa/duplicate ID làm từ chối cả thao tác.
- Không phân biệt lỗi “ID tồn tại nhưng thuộc người khác” bằng response làm lộ tài nguyên.
- Project lifecycle policy được đọc trong transaction sau khi lock Project row; không chỉ dựa vào controller-side check.
- Lỗi database, programming error hoặc adapter failure không bị nuốt thành Work Item not found hoặc success.

---

## 12. Chiến lược kiểm thử

### Domain unit tests

- Normalize/validate title và description.
- State transitions hợp lệ/không hợp lệ theo state model đã chốt.
- No-op không tăng revision hoặc tạo history.
- DONE/CANCELED và thao tác restore/reopen theo product decision.

### Application tests

- Ownership/project reader outcomes.
- Project state policy cho từng lifecycle state.
- Revision conflict và lỗi repository.
- Status mutation tạo đúng history; nội dung-only update không tạo history.
- Reorder yêu cầu tập ID chính xác và không có partial success.

### Infrastructure integration tests

- Prisma mapper enum tường minh.
- Composite owner/project relation và index/constraint.
- Atomic compare-and-swap.
- Work Item + history + backlog revision commit/rollback cùng transaction.
- Project deletion/cascade behavior theo decision đã chốt.

### API/client tests

- JWT/owner scope, DTO validation, response/error contracts.
- Client Action runtime validation, success/error mapping, revalidation.
- Project detail hiển thị empty/backlog/status/conflict states.
- E2E: tạo Work Item → bắt đầu → bị chặn/tiếp tục → hoàn tất; xác nhận Project lifecycle/outcome không tự đổi.

---

## 13. Implementation status

V1 có Prisma schema/migration, public contracts, backend domain/API, Client Project detail UI, status history và cảnh báo cascade delete. Migration chưa được apply vào database. Trước release, hoàn tất mục 14 và integration/E2E tests trên PostgreSQL thật.

---

## 14. Các kiểm tra còn lại trước release

1. **Migration/database integration:** apply migration trên PostgreSQL test DB; xác minh composite relations, cascades và CHECK constraints.
2. **Concurrency integration:** kiểm tra Project row → backlog row lock ordering, stale revision, position renumbering và rollback.
3. **API/client E2E:** kiểm tra owner scope, lifecycle restrictions, CRUD, backlog ordering, history pagination và destructive confirmation.
4. **Repository validation:** chạy `verify:migrations`, full tests, build/typecheck, lint và docs verification trong môi trường Node được hỗ trợ.

Các lựa chọn sản phẩm về state, backlog semantics, lifecycle policy, Project deletion, history, fields và terminology đã được chấp nhận trong BA baseline; không mở lại nếu không có thay đổi sản phẩm được duyệt. Không triển khai Subtask, Iteration, progress journal, Kafka hoặc event consumer trong lát cắt này.
