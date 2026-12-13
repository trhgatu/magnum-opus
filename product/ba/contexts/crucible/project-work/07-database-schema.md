# Crucible — Project Work — Database Schema

> **Trạng thái:** Schema đã duyệt; migration đã tạo
>
> **Context:** Crucible / Project Work
>
> **Phạm vi:** Prisma/PostgreSQL models, constraints, indexes và transaction invariants cho Work Item, backlog và status history. Migration chưa được áp dụng vào database.

---

## 1. Tài liệu liên quan

- `04-product-specification.md` — semantics sản phẩm có thẩm quyền.
- `05-domain-analysis.md` — aggregate boundary và domain invariants.
- `06-api-contract.md` — request/response và concurrency tokens.
- `../project/08-database-schema.md` — Projects V1 schema conventions.
- `../../../../../docs/modules/project-work.md` — technical direction.

## 2. Schema decisions

- PostgreSQL/Prisma; UUID string IDs, snake_case columns/tables, timestamps theo convention hiện tại.
- `WorkItemStatus` được lưu enum; model/table names rõ là `ProjectWorkItem`, không dùng tên Task.
- Work Item title tối đa 200 Unicode code points, cùng giới hạn với Project title; description và blocked reason dùng nullable `TEXT`.
- Mỗi Project có đúng một backlog row, kể cả khi rỗng. Backlog row sở hữu `revision` để reorder conflict detection.
- `position` là 1-based, nullable ngoài `TODO`; với `TODO` phải có giá trị dương. Position được duy trì liên tục `1..n` trong transaction.
- Project lifecycle và Work Item mutation được serialize bằng row lock trên Project trước khi kiểm tra lifecycle. Vì vậy mutation đang chạy hoàn tất trước lifecycle close, hoặc đọc trạng thái đã đóng và bị từ chối.
- Backlog row được tạo khi Project tạo và backfill cho Project hiện có; mutation cũng `INSERT ... ON CONFLICT DO NOTHING` trước khi lock để tương thích an toàn trong rolling deployment.
- Delete Project cascade qua backlog → Work Items → transitions; đây là retention policy đã được chấp nhận.

## 3. Prisma enums

```prisma
enum WorkItemStatus {
  TODO
  IN_PROGRESS
  BLOCKED
  DONE
  CANCELED
}
```

## 4. Prisma models

Thêm relation fields tương ứng vào `Project`:

```prisma
workItemBacklog ProjectWorkItemBacklog?
```

```prisma
model ProjectWorkItemBacklog {
  projectId String   @map("project_id")
  ownerId   String   @map("owner_id")
  revision  Int      @default(1)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  project   Project           @relation(fields: [projectId, ownerId], references: [id, ownerId], onDelete: Cascade)
  workItems ProjectWorkItem[]

  @@id([projectId, ownerId])
  @@map("project_work_item_backlogs")
}

model ProjectWorkItem {
  id            String         @id @default(uuid())
  projectId     String         @map("project_id")
  ownerId       String         @map("owner_id")
  title         String         @db.VarChar(200)
  description   String?        @db.Text
  status        WorkItemStatus @default(TODO)
  blockedReason String?        @map("blocked_reason") @db.Text
  position      Int?
  revision      Int            @default(1)
  createdAt     DateTime       @default(now()) @map("created_at")
  updatedAt     DateTime       @updatedAt @map("updated_at")

  backlog    ProjectWorkItemBacklog      @relation(fields: [projectId, ownerId], references: [projectId, ownerId], onDelete: Cascade)
  transitions ProjectWorkItemTransition[]

  @@unique([id, projectId, ownerId])
  @@unique([projectId, ownerId, position])
  @@index([projectId, ownerId, status, position])
  @@map("project_work_items")
}

model ProjectWorkItemTransition {
  id         String         @id @default(uuid())
  workItemId String         @map("work_item_id")
  projectId  String         @map("project_id")
  ownerId    String         @map("owner_id")
  fromStatus WorkItemStatus @map("from_status")
  toStatus   WorkItemStatus @map("to_status")
  occurredAt DateTime       @map("occurred_at")
  createdAt  DateTime       @default(now()) @map("created_at")

  workItem ProjectWorkItem @relation(fields: [workItemId, projectId, ownerId], references: [id, projectId, ownerId], onDelete: Cascade)

  @@index([workItemId, occurredAt])
  @@map("project_work_item_transitions")
}
```

Composite relation từ backlog đến `(Project.id, Project.ownerId)` dùng unique key đã có trên Project. Quan hệ Work Item đến backlog buộc `projectId + ownerId` scope; transition relation tiếp tục ràng buộc cùng owner và Project của Work Item.

## 5. Database constraints

Prisma schema không biểu diễn mọi `CHECK`; migration SQL phải thêm và giữ các constraints sau:

```sql
ALTER TABLE "project_work_items"
  ADD CONSTRAINT "project_work_items_revision_check"
  CHECK ("revision" >= 1),
  ADD CONSTRAINT "project_work_items_position_check"
  CHECK ("position" IS NULL OR "position" >= 1),
  ADD CONSTRAINT "project_work_items_status_position_check"
  CHECK (("status" = 'TODO') = ("position" IS NOT NULL)),
  ADD CONSTRAINT "project_work_items_blocked_reason_check"
  CHECK ("status" = 'BLOCKED' OR "blocked_reason" IS NULL);

ALTER TABLE "project_work_item_backlogs"
  ADD CONSTRAINT "project_work_item_backlogs_revision_check"
  CHECK ("revision" >= 1);

ALTER TABLE "project_work_item_transitions"
  ADD CONSTRAINT "project_work_item_transitions_distinct_status_check"
  CHECK ("from_status" <> "to_status");
```

`ProjectWorkItemBacklog` composite primary key đã bảo đảm unique `(project_id, owner_id)`. Unique index `(project_id, owner_id, position)` bảo đảm không có hai Work Item chiếm cùng vị trí; PostgreSQL cho phép nhiều `NULL` trong unique index mặc định. Constraint kiểm tra title không rỗng sau trim phải được enforce trong domain/API vì PostgreSQL `varchar(200)` không thể bảo đảm cùng semantics Unicode code point của ứng dụng.

Unique position constraint không deferred; reorder/membership mutation đã serialize qua backlog row lock và cập nhật positions theo hai pha (temporary offset cao hơn vị trí hiện tại rồi final positions) trong cùng transaction để tránh va chạm trung gian.

## 6. Index strategy

| Table                           | Index                                      | Mục đích                                             |
| ------------------------------- | ------------------------------------------ | ---------------------------------------------------- |
| `project_work_item_backlogs`    | PK `(project_id, owner_id)`                | Lấy board/revision và serialise mutation một Project |
| `project_work_items`            | `(project_id, owner_id, status, position)` | Đọc groups và ordered TODO backlog                   |
| `project_work_item_transitions` | `(work_item_id, occurred_at, id)`          | Đọc status history theo timeline ổn định             |

Không thêm owner-only index dư thừa: backlog bắt đầu từ Project đã được xác thực và composite relation/index đã scope theo owner.

## 7. Transaction and concurrency contract

Mọi Work Item mutation mở một Prisma interactive transaction với isolation mặc định hiện tại, theo thứ tự lock cố định để giảm deadlock:

1. `SELECT ... FROM projects WHERE id = projectId AND owner_id = ownerId FOR UPDATE`; không có hàng thì trả not-found.
2. Kiểm tra lifecycle state. `STOPPED`/`COMPLETED` từ chối mutation; các state khác cho phép.
3. `INSERT ... ON CONFLICT DO NOTHING` backlog row để tương thích Project được tạo bởi app instance cũ trong rolling deployment; sau đó lock row để serialize mutations trong cùng Project. GET có thể trả board rỗng mặc định revision `1` nếu row chưa có; thao tác đầu tiên khởi tạo row trong transaction.
4. Với mutation Work Item hiện hữu, compare `expectedRevision` và cập nhật có điều kiện theo `(id, projectId, ownerId, revision)`.
5. Ghi Work Item, transition history khi status thực sự đổi, positions và board revision atomically.
6. Commit; bất kỳ lỗi nào rollback toàn bộ dữ liệu.

Project lifecycle mutation hiện dùng optimistic revision. `UPDATE projects ... WHERE revision = expectedRevision` sẽ chờ transaction giữ row lock; sau khi Work Item transaction commit, handler lifecycle vẫn phải recheck revision và conflict nếu phiên bản Project stale. Nếu lifecycle mutation commit trước, Work Item transaction đọc state đã đóng và từ chối. Như vậy không có Work Item mutation được commit theo lifecycle state cũ sau khi close đã thành công.

### 7.1. Board revision behavior

- Khởi tạo backlog cùng Project ở revision `1` trong transaction tạo Project; backfill row cho mọi Project hiện có khi migration chạy. Idempotent ensure trong transaction mutation là guard cho rolling deployment, không phải lazy initialization của đường đọc.
- Create Work Item `TODO`: append cuối, tăng board revision.
- Status rời `TODO` hoặc vào `TODO`: renumber các item liên quan và tăng board revision.
- Status transition không đổi backlog membership: không tăng board revision.
- Reorder hợp lệ: tăng board revision đúng một lần.
- Reorder gửi đúng thứ tự hiện tại: no-op, không tăng board revision.
- Content-only update hoặc status no-op: không tăng board revision.
- Mọi mutation Work Item có expected revision stale hoặc Project policy không cho phép đều rollback, không ghi transition.

### 7.2. Backlog ordering atomicity

Reorder kiểm tra `expectedBacklogRevision` khi board row đã lock; set ID phải bằng chính xác tập `TODO` hiện tại của Project. Renumber `1..n` cùng transaction. Khi status/create mutation đồng thời, lock board serialize thứ tự; reorder từ client stale nhận conflict nếu backlog revision đã thay đổi.

## 8. Deletion behavior

Project delete giữ nguyên eligibility của Projects V1. Khi Project đủ điều kiện bị xóa, cascade theo thứ tự quan hệ:

```text
Project
└── ProjectWorkItemBacklog
    └── ProjectWorkItem
        └── ProjectWorkItemTransition
```

Không soft-delete Work Item, không giữ history sau Project deletion. Delete confirmation ở client là bắt buộc và phải nói rõ cascade; backend `ON DELETE CASCADE` là integrity guarantee, không thay thế UX confirmation.

## 9. Migration plan

1. Thêm enum `WorkItemStatus`.
2. Thêm `project_work_item_backlogs`, `project_work_items`, `project_work_item_transitions` cùng foreign keys/indexes/check constraints.
3. Backfill backlog revision `1` cho mỗi Project hiện có; không thay đổi Project revision.

   ```sql
   INSERT INTO "project_work_item_backlogs"
     ("project_id", "owner_id", "revision", "created_at", "updated_at")
   SELECT "id", "owner_id", 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
   FROM "projects"
   ON CONFLICT ("project_id", "owner_id") DO NOTHING;
   ```

4. Cập nhật Project creation flow để tạo backlog cùng transaction với Project.
5. API contract và delete-confirmation change đã được duyệt; migration hiện đã được tạo nhưng chưa áp dụng vào database.
6. Migration phải additive; không chỉnh migration Projects đã áp dụng.
7. Trước release, verify Prisma schema, SQL foreign key/cascade behavior, check constraints, atomic reorder và rollback behavior trong integration tests.

Chưa tồn tại dữ liệu Work Item cần backfill. Không sửa Project revision hoặc Project Cycle khi tạo/sửa Work Item.
