# Crucible — Project Work — API Contract

> **Trạng thái:** Contract đã duyệt; triển khai V1
>
> **Context:** Crucible / Project Work
>
> **Phạm vi:** HTTP request/response cho Work Item, backlog order và transition history.

---

## 1. Tài liệu liên quan

- `01-ba-overview.md` — nhu cầu và phạm vi đã chấp nhận.
- `02-functional-requirements-business-rules.md` — requirements và business rules.
- `03-use-cases-acceptance-criteria.md` — use cases và acceptance criteria.
- `04-product-specification.md` — nguồn sự thật về hành vi sản phẩm.
- `05-domain-analysis.md` — aggregate, invariant và concurrency boundary.
- `07-database-schema.md` — persistence schema đã duyệt.
- `../../../../../docs/modules/project-work.md` — technical direction và module boundary.
- `../project/07-api-contract.md` — convention API của Projects V1.

## 2. Quy ước API

### 2.1. Base path và xác thực

```text
/projects/:projectId/work-items
```

Tất cả endpoint yêu cầu JWT qua `JwtAuthGuard`. `ownerId` lấy từ principal đã xác thực, không nhận từ body/query. `projectId` và `workItemId` được parse theo UUID contract hiện hành.

### 2.2. Response và lỗi

- Resource detail trả object trực tiếp; danh sách dùng `{ data, total, page, limit }` khi có phân trang.
- Lỗi validation DTO theo `ValidationPipe`; lỗi domain dùng `DomainExceptionFilter` và error `code` ổn định trong `@repo/contracts`.
- Project không tồn tại hoặc không thuộc owner trả 404 để không tiết lộ tài nguyên.
- Mutation bị lifecycle policy chặn trả 409; stale revision/reorder cũng trả 409 với code phân biệt.

### 2.3. Revisions

- Mỗi Work Item trả `revision`, bắt đầu từ `1`.
- Mỗi mutation Work Item hiện hữu gửi `expectedRevision`; stale write bị từ chối, không tự retry.
- Board trả `backlogRevision`, bắt đầu từ `1`; reorder phải gửi `expectedBacklogRevision`.
- Tạo Work Item và đổi status vào/ra `TODO` nối đuôi backlog dưới transaction lock, tăng `backlogRevision`; không cần expected board revision vì không ghi đè vị trí do client gửi.
- Reorder là thao tác thay toàn bộ thứ tự backlog, có compare-and-swap bằng `expectedBacklogRevision`.

## 3. Response contracts

```typescript
type WorkItemStatus = 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'DONE' | 'CANCELED';

interface ProjectWorkItemResponse {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: WorkItemStatus;
  blockedReason: string | null;
  position: number | null; // 1-based; non-null only for TODO
  revision: number;
  createdAt: string; // ISO-8601 UTC
  updatedAt: string; // ISO-8601 UTC
}

interface ProjectWorkItemBoardResponse {
  projectId: string;
  backlogRevision: number;
  items: ProjectWorkItemResponse[];
}

interface ProjectWorkItemMutationResponse {
  workItem: ProjectWorkItemResponse;
  backlogRevision: number;
}

interface ProjectWorkItemTransitionResponse {
  id: string;
  fromStatus: WorkItemStatus;
  toStatus: WorkItemStatus;
  occurredAt: string; // ISO-8601 UTC
}

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
```

`items` trả toàn bộ Work Item của Project ở phiên bản đầu, được nhóm theo status order `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`, `CANCELED`; trong `TODO`, sắp theo `position`. Canceled và Done vẫn có trong response để UI trình bày lịch sử. Pagination có thể thêm khi volume/use case yêu cầu; không cắt danh sách dùng cho reorder.

Transition history endpoint trả `PaginatedResponse` theo `occurredAt` tăng dần, `id` tăng dần làm tie-breaker để đọc như timeline ổn định. `page` mặc định `1`, `limit` mặc định `20`, tối đa `100`. Response không có actor hoặc reason.

## 4. Endpoints

### 4.1. List Project Work Items

```http
GET /projects/:projectId/work-items
```

**Response:** `200 ProjectWorkItemBoardResponse`

Chỉ owner của Project đọc được. Đọc được ở mọi lifecycle state, kể cả `STOPPED` và `COMPLETED`.

### 4.2. Create Work Item

```http
POST /projects/:projectId/work-items
```

```typescript
interface CreateProjectWorkItemRequest {
  title: string; // required, trimmed, 1..200 Unicode code points
  description?: string | null; // optional, same nullable-text semantics as Project
}
```

**Response:** `201 ProjectWorkItemMutationResponse`

Work Item được tạo ở `TODO`, đưa vào cuối backlog, `revision = 1`; không tạo transition giả `null → TODO`. Title trim trước khi validate/lưu, giới hạn theo Unicode code points (không đếm UTF-16 code units). Description trim và chuỗi rỗng được chuẩn hóa thành `null`.

### 4.3. Update Work Item content

```http
PUT /projects/:projectId/work-items/:workItemId
```

```typescript
interface UpdateProjectWorkItemRequest {
  expectedRevision: number; // integer >= 1
  title: string; // required, trimmed, 1..200 Unicode code points
  description: string | null; // required; null clears it
}
```

**Response:** `200 ProjectWorkItemMutationResponse`

Chỉ cập nhật title/description. Nếu nội dung không đổi, không tăng revision. Không ghi Work Item status history cho content update. Description không có giới hạn độ dài riêng trong V1, nhất quán với Project description (`TEXT`); request body tiếp tục chịu giới hạn chung của API server.

### 4.4. Change Work Item status

```http
PATCH /projects/:projectId/work-items/:workItemId/status
```

```typescript
interface ChangeProjectWorkItemStatusRequest {
  expectedRevision: number; // integer >= 1
  status: WorkItemStatus;
  blockedReason?: string | null; // optional context when target status is BLOCKED
}
```

**Response:** `200 ProjectWorkItemMutationResponse`

- Chỉ transition trong `04-product-specification.md` được chấp nhận.
- Khi chuyển sang `BLOCKED`, reason là tùy chọn; trim và blank thành `null`.
- Có thể gửi `blockedReason` khi status đích là `BLOCKED`; gửi reason không-null cùng status đích khác `BLOCKED` trả validation error. Khi rời `BLOCKED`, reason hiện tại tự xóa.
- Với status đích `BLOCKED` bằng status hiện tại: field bị bỏ qua giữ reason hiện tại; `null` xóa reason; string thay reason hiện tại.
- Nếu status không đổi nhưng reason của Work Item đang `BLOCKED` thay đổi, cập nhật Work Item revision nhưng không tạo status transition.
- Nếu cả status và reason đều không đổi, thao tác no-op: không tăng revision và không tạo history.
- Status transition, history, position và board revision được persist atomically.

### 4.5. Reorder backlog

```http
PUT /projects/:projectId/work-items/backlog/order
```

```typescript
interface ReorderProjectWorkItemBacklogRequest {
  expectedBacklogRevision: number; // integer >= 1
  workItemIds: string[]; // complete ordered set of current TODO Work Items
}
```

**Response:** `200 ProjectWorkItemBoardResponse`

Danh sách phải chứa chính xác mỗi Work Item `TODO` của Project một lần; không thiếu, thừa hoặc trùng ID. Compare revision, kiểm tra membership, cập nhật position `1..n` và tăng board revision trong một transaction. Empty list hợp lệ khi backlog rỗng và revision khớp. Nếu thứ tự yêu cầu đã đúng thứ tự hiện tại, trả board hiện tại như no-op, không tăng revision. Danh sách không hợp lệ trả 400; revision stale trả 409; không có partial write.

### 4.6. Read Work Item status history

```http
GET /projects/:projectId/work-items/:workItemId/history
```

Query:

```typescript
interface GetProjectWorkItemHistoryQuery {
  page?: number; // default 1
  limit?: number; // default 20, maximum 100
}
```

**Response:** `200 PaginatedResponse<ProjectWorkItemTransitionResponse>`

Chỉ owner đọc được. Work Item không tồn tại/không thuộc Project trả 404. History là status transition history, không phải content version history.

## 5. Error contract

| HTTP | Stable code                                                | Điều kiện                                                    |
| ---- | ---------------------------------------------------------- | ------------------------------------------------------------ |
| 400  | DTO validation response                                    | Field thiếu/sai kiểu hoặc status ngoài vocabulary            |
| 400  | `INVALID_PROJECT_WORK_ITEM_TITLE`                          | Title rỗng sau trim hoặc vượt 200 Unicode code points        |
| 400  | `INVALID_PROJECT_WORK_ITEM_BLOCKED_REASON`                 | Gửi blocked reason không-null khi status đích khác `BLOCKED` |
| 400  | `PROJECT_WORK_ITEM_BACKLOG_ORDER_INVALID`                  | Reorder thiếu/thừa/trùng ID hoặc chứa item không ở backlog   |
| 401  | `UNAUTHORIZED`                                             | JWT thiếu/không hợp lệ                                       |
| 404  | `PROJECT_NOT_FOUND`                                        | Project không tồn tại hoặc không thuộc owner                 |
| 404  | `PROJECT_WORK_ITEM_NOT_FOUND`                              | Work Item không tồn tại trong Project/owner scope            |
| 409  | `PROJECT_WORK_ITEM_REVISION_CONFLICT`                      | `expectedRevision` stale                                     |
| 409  | `PROJECT_WORK_ITEM_BACKLOG_REVISION_CONFLICT`              | `expectedBacklogRevision` stale                              |
| 409  | `INVALID_PROJECT_WORK_ITEM_TRANSITION`                     | Transition không có trong state model                        |
| 409  | `PROJECT_WORK_ITEM_MUTATION_NOT_ALLOWED_FOR_PROJECT_STATE` | Project đang `STOPPED` hoặc `COMPLETED`                      |

Domain errors đi qua `DomainExceptionFilter`; codes được export từ `packages/contracts`. Error không được làm lộ Project/Work Item không thuộc owner.

## 6. Project deletion

Không thêm endpoint delete Work Item. Project delete tiếp tục dùng endpoint/revision contract Projects V1. UI confirmation phải nêu rõ rằng xóa Project đủ điều kiện sẽ xóa vĩnh viễn toàn bộ Work Item và status history cùng Project, kể cả Project chưa có Cycle. Database cascade là bảo đảm cuối cùng, không thay thế confirmation UX.

## 7. Traceability và handoff

| API behavior                         | Product baseline                |
| ------------------------------------ | ------------------------------- |
| Create/list/update Work Item         | FR-PW-001–003; UC-PW-001–003    |
| Status transition/history            | FR-PW-004, FR-PW-007; UC-PW-004 |
| Ordered backlog/reorder              | FR-PW-005; UC-PW-005            |
| Cancel/restore                       | FR-PW-006; UC-PW-006            |
| Lifecycle and owner restrictions     | BR-PW-002, BR-PW-010            |
| No partial write/history on conflict | UCP-PW-003; INV-PW-DOM-012      |

Routes, response/error types đã được triển khai theo contract này. Còn cần integration/E2E verification với database thật trước khi release. Không thêm event bus/Kafka cho các endpoint này.
