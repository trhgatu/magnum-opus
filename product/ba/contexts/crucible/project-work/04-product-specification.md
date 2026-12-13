# Crucible — Project Work — Product Specification

> **Trạng thái:** Baseline sản phẩm đã được chấp nhận / Chưa triển khai
>
> **Context:** Crucible / Project Work
>
> **Phạm vi:** Đặc tả sản phẩm đã chấp nhận cho lát cắt đầu tiên: Work Item và backlog trong Project. Chưa có phần nào được triển khai.

---

## 1. Tài liệu liên quan

| Tài liệu                                          | Vai trò                                              |
| ------------------------------------------------- | ---------------------------------------------------- |
| `01-ba-overview.md`                               | Vấn đề, nhu cầu, kết quả và phạm vi khám phá         |
| `02-functional-requirements-business-rules.md`    | Yêu cầu chức năng và quy tắc nghiệp vụ               |
| `03-use-cases-acceptance-criteria.md`             | Luồng người dùng và tiêu chí chấp nhận               |
| `05-domain-analysis.md`                           | Domain model và invariant                            |
| `06-api-contract.md`                              | API contract đề xuất                                 |
| `07-database-schema.md`                           | Database schema và transaction đề xuất               |
| `../project/05-product-specification.md`          | Baseline lifecycle Project và Project Cycle hiện tại |
| `../project-activity/06-product-specification.md` | Baseline bằng chứng hoạt động tùy chọn               |
| `../../../../../docs/modules/project-work.md`     | Technical Design đề xuất, chưa triển khai            |

---

## 2. Authority và trạng thái quyết định

Các quyết định sản phẩm trong tài liệu này đã được chấp nhận cho lát cắt đầu. Chúng **không** thay đổi baseline Projects V1, vốn chưa có Work Item management.

Khi có mâu thuẫn với Projects V1, Projects V1 vẫn là nguồn sự thật cho behavior hiện tại; tài liệu này định nghĩa phần mở rộng Project Work đã được chấp nhận.

Tài liệu xác định người dùng nhìn thấy gì và có thể làm gì. Nó không quyết định schema, API, aggregate, persistence, framework hoặc module implementation.

---

## 3. Product definition

**Project Work** là capability giúp chủ sở hữu Project ghi nhận công việc cụ thể, chọn việc cần làm trước, cập nhật tiến triển và xem lại các việc đã hoàn tất hoặc không còn cần thiết.

```text
Project intention
        ↓
Work Item trong Project
        ↓
Trạng thái do người dùng cập nhật
        ↓
Người dùng đánh giá Project outcome
```

Project Work bổ sung phần **“Làm”** vào Projects. Đây là quản lý công việc cá nhân ở mức gọn nhẹ, không nhằm thay thế công cụ project management đa mục đích.

| Project Work là                                           | Project Work không phải                                  |
| --------------------------------------------------------- | -------------------------------------------------------- |
| Cách nối ý định Project với công việc người dùng chọn làm | Hệ thống quản lý dự án nhóm                              |
| Danh sách Work Item có trạng thái và thứ tự backlog       | Công cụ tối ưu số Work Item hoặc năng suất               |
| Dùng được cho việc code, học tập và effort khác           | Capability chỉ dành cho software development             |
| Tự dùng được khi không kết nối integration                | Bản sao của GitHub Issues, Jira hoặc Linear              |
| Trạng thái công việc do người dùng kiểm soát              | Công cụ tự xác minh Work Item hoặc Project đã hoàn thành |

---

## 4. Vocabulary

| Khái niệm         | Định nghĩa trong capability                                                               |
| ----------------- | ----------------------------------------------------------------------------------------- |
| Project Work      | Capability ghi nhận và quản lý công việc thuộc một Project                                |
| Work Item         | Đối tượng domain/API của một đơn vị công việc; nhãn giao diện là **Công việc**            |
| Backlog           | Danh sách Work Item chưa bắt đầu, được chủ sở hữu Project sắp xếp theo thứ tự             |
| Work Item status  | Trạng thái hiện tại do người dùng xác nhận                                                |
| Work Item history | Các lần đổi trạng thái được giữ lại để xem tiến trình                                     |
| Project Cycle     | Giai đoạn theo đuổi Project như Projects V1 định nghĩa; không phải backlog hoặc iteration |

Trong UI chỉ dùng nhãn **Công việc**; `Work Item` là thuật ngữ domain và API, không hiển thị đồng thời như một nhãn sản phẩm.

---

## 5. Phạm vi capability

### 5.1. Trong phạm vi phiên bản đầu

- Tạo Work Item trong Project.
- Xem Work Item trong ngữ cảnh Project.
- Sửa title và description của Work Item.
- Cập nhật trạng thái Work Item.
- Sắp xếp backlog gồm Work Item chưa bắt đầu.
- Hủy Work Item không còn cần làm mà không giả thành công việc đã hoàn tất.
- Xem lịch sử thay đổi trạng thái cơ bản.
- Dùng toàn bộ capability mà không cần GitHub, WakaTime hay provider khác.

### 5.2. Chưa thuộc phiên bản đầu

- Subtask.
- Iteration/sprint, lập kế hoạch theo đợt và review cuối đợt.
- Work Item dependency, recurring Work Item, estimate, due date hoặc time tracking.
- Assignee, cộng tác nhóm, permission theo role hoặc workload.
- Progress journal, attachment, comment hoặc evidence thủ công.
- Tự động ánh xạ commit/PR/coding time sang Work Item status.
- Dashboard điểm số, streak, ranking hoặc productivity metric.

Các mục ngoài scope có thể được phân tích riêng sau khi luồng Work Item/backlog được kiểm chứng.

---

## 6. Work Item information

### 6.1. Title

- Bắt buộc.
- Mô tả một đơn vị công việc đủ cụ thể để người dùng nhận ra mình cần làm gì.
- Không được chỉ chứa khoảng trắng.
- Technical contract đề xuất giới hạn 200 Unicode code points sau trim, đồng nhất với Project title; API/UI phải dùng cùng semantics.

### 6.2. Description

- Tùy chọn.
- Bổ sung ngữ cảnh hoặc tiêu chí chủ quan giúp người dùng hiểu Work Item.
- Không bắt buộc để tạo hoặc cập nhật trạng thái Work Item.

### 6.3. Thông tin chưa có trong bản đầu

Work Item không có due date, estimate, assignee, tag, dependency hoặc liên kết bắt buộc tới external issue. Không suy diễn các thuộc tính này từ Project Cycle hoặc Project target end date.

---

## 7. Work Item state specification — đã chấp nhận

State model dưới đây là baseline được chấp nhận.

| Trạng thái    | Nghĩa người dùng nhìn thấy                       | Vị trí trong trải nghiệm |
| ------------- | ------------------------------------------------ | ------------------------ |
| `TODO`        | Chưa bắt đầu; sẽ được xem xét để làm             | Backlog có thứ tự        |
| `IN_PROGRESS` | Người dùng đã bắt đầu làm                        | Nhóm đang làm            |
| `BLOCKED`     | Chưa thể tiếp tục; cần người dùng xử lý trở ngại | Nhóm cần chú ý           |
| `DONE`        | Người dùng xác nhận đã hoàn tất                  | Nhóm đã hoàn tất         |
| `CANCELED`    | Không còn dự định làm; không đồng nghĩa hoàn tất | Lịch sử/nhóm đã hủy      |

### 7.1. Transition được chấp nhận

```text
TODO ─────────────► IN_PROGRESS
  ▲                      │
  │                      ├────────► DONE
  │                      │            │
  │                      │            └── reopen ──► IN_PROGRESS
  │                      ▼
  └──────────────── BLOCKED
                         │
                         └────────► IN_PROGRESS

TODO / IN_PROGRESS / BLOCKED ──► CANCELED
CANCELED ── restore ──► TODO
```

- `TODO → IN_PROGRESS`: người dùng bắt đầu làm; Work Item rời backlog.
- `IN_PROGRESS → BLOCKED`: người dùng báo không thể tiếp tục.
- `BLOCKED → IN_PROGRESS`: người dùng xác nhận có thể tiếp tục.
- `IN_PROGRESS → TODO`: người dùng dừng việc đang làm và đưa lại vào backlog.
- `BLOCKED → TODO`: người dùng quyết định chưa tiếp tục; Work Item lại vào backlog.
- `IN_PROGRESS → DONE`: người dùng xác nhận Work Item hoàn tất.
- `DONE → IN_PROGRESS`: người dùng mở lại Work Item vì cần tiếp tục công việc.
- `TODO`, `IN_PROGRESS` hoặc `BLOCKED → CANCELED`: người dùng xác nhận Work Item không còn cần làm.
- `CANCELED → TODO`: người dùng khôi phục Work Item vào backlog.

Transition không được hỗ trợ bởi state model đã chấp nhận bị từ chối, không đổi trạng thái và không được ghi như transition thành công.

### 7.2. Blocked reason

Lý do bị chặn là **tùy chọn**. Người dùng có thể đánh dấu blocked mà không bị buộc viết giải thích; nếu có nhập, nội dung là ngữ cảnh do người dùng ghi. Khi Work Item rời `BLOCKED`, lý do hiện tại được xóa; transition history không lưu reason.

### 7.3. Work Item history

- Ghi nhận mỗi lần trạng thái thực sự thay đổi, gồm trạng thái trước, trạng thái sau và thời điểm.
- Không ghi transition khi người dùng lưu lại cùng trạng thái.
- Không yêu cầu lịch sử từng phiên bản title/description trong phiên bản đầu.
- Không lưu actor hoặc reason trong transition history ở phiên bản đầu.
- Không dùng Work Item history để suy ngược hoặc tự sửa Project lifecycle.
- Người dùng có thể mở phần lịch sử cơ bản của Work Item để xem các lần chuyển trạng thái; lịch sử không cần chiếm vị trí nổi bật hơn trạng thái hiện tại.

---

## 8. Backlog behavior — được chấp nhận

Backlog ban đầu là danh sách các Work Item `TODO` thuộc cùng Project, sắp theo thứ tự do người dùng đặt. Backlog không phải một trạng thái thứ hai ngoài Work Item state.

1. Work Item mới bắt đầu ở `TODO` và được đưa vào backlog.
2. Người dùng có thể đổi thứ tự các Work Item `TODO`; thứ tự biểu thị **ưu tiên tương đối**, không tự bắt đầu Work Item.
3. Chuyển Work Item sang `IN_PROGRESS` hoặc `BLOCKED` loại nó khỏi backlog; Work Item hiển thị trong nhóm trạng thái tương ứng.
4. Chuyển Work Item từ `IN_PROGRESS` hoặc `BLOCKED` về `TODO` đưa nó vào cuối backlog để không tự phá thứ tự ưu tiên đã được chọn trước đó.
5. `DONE` và `CANCELED` không thuộc backlog.
6. Mở lại `DONE` đưa Work Item về `IN_PROGRESS`, không tự đưa vào backlog.
7. Khôi phục `CANCELED` đưa Work Item về `TODO` ở cuối backlog.
8. Reorder là hành động sắp xếp; tự nó không đổi status hay Project lifecycle.

Chưa có Iteration trong phiên bản đầu. Không dùng cụm “đưa vào sprint/iteration” hoặc “kết thúc đợt” trong UI capability này.

---

## 9. Quan hệ với Project và Project Cycle — được chấp nhận

### 9.1. Ownership

- Work Item luôn thuộc đúng một Project.
- Work Item không tồn tại độc lập ngoài Project ở phiên bản đầu.
- Work Item chỉ được xem hoặc thay đổi bởi chủ sở hữu Project.
- Work Item thuộc Project identity xuyên các Project Cycle; không gắn vào Cycle cụ thể.

### 9.2. Lifecycle policy

| Project state | Xem Work Item | Tạo/sửa nội dung | Đổi trạng thái/reorder |
| ------------- | ------------- | ---------------- | ---------------------- |
| `NOT_STARTED` | Có            | Có               | Có                     |
| `ACTIVE`      | Có            | Có               | Có                     |
| `PAUSED`      | Có            | Có               | Có                     |
| `STOPPED`     | Có            | Không            | Không                  |
| `COMPLETED`   | Có            | Không            | Không                  |

Có thể lên kế hoạch trước khi Start; pause không làm mất quyền điều chỉnh công việc; Project đã đóng thì Work Item trở thành historical context cho tới khi Project được reopen.

Khi Project được `REOPEN`:

- Project tiếp tục dùng cùng danh sách Work Item.
- Work Item giữ nguyên status, backlog order và transition history.
- Không tự đưa Work Item cũ về `TODO`, `IN_PROGRESS` hay `DONE`.

Khi Project `STOPPED` hoặc `COMPLETED`, Work Item đang mở vẫn là việc chưa hoàn tất; không được tự đổi thành `DONE` hoặc `CANCELED`.

### 9.3. Xóa Project và Work Item

Giữ nguyên điều kiện xóa Project hiện tại, kể cả khi Project chưa từng có Cycle. Khi người dùng chủ động xóa Project đủ điều kiện, xóa cùng các Work Item và Work Item history sau cảnh báo rõ rằng thao tác không thể hoàn tác. Không cho phép xóa Work Item riêng lẻ trong bản đầu; hủy Work Item là lựa chọn để giữ lại ngữ cảnh.

---

## 10. Trải nghiệm người dùng đề xuất

### 10.1. Vị trí

Work Item/backlog xuất hiện trong trang chi tiết Project, gần phần intended outcome/Cycle nhưng là một khu vực riêng. Không đặt Work Item vào Project Activity panel: Activity là evidence; Work Item là công việc người dùng chủ động quản lý.

Nếu Project chưa có intended outcome, người dùng vẫn có thể xem và quản lý Work Item theo Project policy. Work Item không bắt buộc phải được gắn vào một câu outcome cụ thể.

### 10.2. Cấu trúc hiển thị

```text
CÔNG VIỆC

Backlog
  [ ] Work Item A                                     ↑ ↓
  [ ] Work Item B                                     ↑ ↓

Đang thực hiện
  [↻] Work Item C

Cần chú ý
  [!] Work Item D — Bị chặn

Đã hoàn tất (n)
  [✓] Work Item E

Đã hủy (n)                                       [Mở]
```

Đây là nhóm trạng thái gợi ý; cách hiển thị trên mobile/desktop và affordance reorder cần được kiểm tra với design system trước khi implementation.

### 10.3. Thao tác chính

- **Thêm Work Item:** mở form ngắn với title bắt buộc, description tùy chọn.
- **Bắt đầu:** chuyển `TODO → IN_PROGRESS`.
- **Bị chặn:** chuyển `IN_PROGRESS → BLOCKED`; reason tùy chọn.
- **Tiếp tục:** chuyển `BLOCKED → IN_PROGRESS`.
- **Đưa lại vào backlog:** chuyển `IN_PROGRESS/BLOCKED → TODO`.
- **Hoàn tất:** yêu cầu hành động xác nhận rõ ràng; không suy ra tự động.
- **Mở lại:** chuyển `DONE → IN_PROGRESS`.
- **Hủy:** yêu cầu xác nhận, giải thích rằng Work Item không được tính là hoàn tất.
- **Khôi phục:** chuyển `CANCELED → TODO`.
- **Sắp xếp backlog:** chỉ cho Work Item `TODO`; thay đổi thứ tự không đổi status.

### 10.4. Empty state

Khi chưa có Work Item, hiển thị lời mời ngắn để ghi nhận việc đầu tiên. Không yêu cầu kết nối integration, đặt due date hoặc tạo intended outcome trước khi thêm Work Item.

Khi không có Work Item ở một nhóm status, không hiển thị nhóm rỗng gây nhiễu; nhóm đã hoàn tất/đã hủy có thể thu gọn và chỉ hiện khi có dữ liệu.

### 10.5. Feedback và lỗi

- Validation chỉ rõ trường cần sửa; không xóa nội dung người dùng vừa nhập.
- Lỗi quyền truy cập không để lộ Work Item thuộc Project khác.
- Nếu dữ liệu thay đổi ở nơi khác sau khi người dùng tải trang, không ghi đè im lặng; báo xung đột và cho tải lại dữ liệu mới.
- Thao tác bị lỗi không tạo một transition hoặc reorder một phần.
- Success feedback xác nhận hành động cụ thể; không dùng copy làm người dùng hiểu Work Item completion đồng nghĩa Project completion.

---

## 11. Product invariants

### INV-PW-001 — Work Item luôn nằm trong Project

Work Item thuộc đúng một Project và không phải capability toàn cục độc lập.

### INV-PW-002 — Trạng thái do người dùng kiểm soát

Chỉ hành động được người dùng xác nhận mới thay đổi Work Item status. Activity evidence không tự hoàn tất, mở lại hoặc hủy Work Item.

### INV-PW-003 — Project outcome không suy ra từ Work Item

Không có số lượng Work Item hoàn tất nào tự chuyển Project thành `COMPLETED` hoặc tuyên bố intended outcome đã đạt.

### INV-PW-004 — Hoàn tất khác hủy

Work Item `DONE` và `CANCELED` luôn được phân biệt trong trạng thái và cách tổng hợp.

### INV-PW-005 — Backlog không điều khiển state

Thứ tự backlog biểu thị ưu tiên tương đối; thao tác sắp xếp không bắt đầu, hoàn tất hay hủy Work Item.

### INV-PW-006 — Project Cycle giữ nguyên ý nghĩa

Work Item thuộc Project xuyên các Cycle. Project Cycle không phải backlog, sprint hoặc iteration.

### INV-PW-007 — Project đóng không kết luận Work Item hoàn tất

Pause, Stop, Complete hoặc Reopen Project không âm thầm đánh dấu Work Item hoàn tất hay thay đổi Work Item history.

### INV-PW-008 — Không cần external integration

Work Item/backlog dùng được khi Project không có nguồn activity nào.

### INV-PW-009 — Hành động bị từ chối không đổi một phần dữ liệu

Validation, authorization, transition hoặc reorder conflict bị từ chối không được để lại trạng thái Work Item/backlog thành công một phần.

---

## 12. Quyết định sản phẩm đã chấp nhận

| ID              | Quyết định đã chấp nhận                                                                                                     | Trạng thái   |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------ |
| DEC-PW-PROD-001 | Tên domain/API là **Work Item**; nhãn UI là **Công việc**.                                                                  | Đã chấp nhận |
| DEC-PW-PROD-002 | State set `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`, `CANCELED`; cho `DONE → IN_PROGRESS` và `CANCELED → TODO`.              | Đã chấp nhận |
| DEC-PW-PROD-003 | Backlog là danh sách có thứ tự ưu tiên của Work Item `TODO`; khi quay lại `TODO`, Work Item được thêm cuối.                 | Đã chấp nhận |
| DEC-PW-PROD-004 | Cho mutation ở Project `NOT_STARTED`, `ACTIVE`, `PAUSED`; chỉ đọc ở `STOPPED`, `COMPLETED`; Reopen giữ nguyên Work Item.    | Đã chấp nhận |
| DEC-PW-PROD-005 | Work Item thuộc Project xuyên các Project Cycle, không gắn Cycle trong phiên bản đầu.                                       | Đã chấp nhận |
| DEC-PW-PROD-006 | Lưu status transition history; không lưu phiên bản nội dung, actor hoặc reason trong phiên bản đầu.                         | Đã chấp nhận |
| DEC-PW-PROD-007 | Hủy/khôi phục thay cho xóa Work Item riêng lẻ; xóa Project đủ điều kiện cascade Work Item/history sau cảnh báo destructive. | Đã chấp nhận |
| DEC-PW-PROD-008 | Blocked reason tùy chọn; không có due date/estimate/assignee/subtask/Iteration trong lát cắt đầu.                           | Đã chấp nhận |

---

## 13. Acceptance baseline

Capability chỉ được xem là đáp ứng baseline khi người dùng có thể:

1. Mở một Project chưa kết nối integration và tạo các Work Item cho mục tiêu đó.
2. Xem Work Item được gom theo trạng thái với backlog `TODO` có thứ tự.
3. Bắt đầu, chặn, tiếp tục, hoàn tất hoặc hủy Work Item theo transition được chấp nhận.
4. Đưa Work Item đang làm về backlog và khôi phục Work Item bị hủy mà không làm mất phân biệt lịch sử.
5. Mở lại Work Item hoàn tất theo quy tắc được chấp nhận.
6. Thấy Work Item transition history không có trạng thái “thành công” giả cho mutation bị conflict.
7. Xác nhận thao tác Work Item không tự đổi Project lifecycle, Project Cycle hoặc intended outcome.
8. Xác nhận đóng/mở lại Project không tự hoàn tất hoặc viết lại Work Item.
9. Xem và xử lý Work Item theo Project lifecycle policy đã được xác nhận.

---

## 14. Chi tiết cần chốt ở thiết kế API/UI

1. Review giới hạn title 200 Unicode code points, description không có giới hạn riêng ngoài request-body limit chung, và validation copy trong API/UI contract.
2. Chốt cách trình bày lịch sử, nhóm trạng thái và xác nhận xóa với design system.

Các mục này không làm thay đổi các quyết định sản phẩm ở mục 12.

---

## 15. Handoff

Các quyết định sản phẩm và API/schema baseline đã được chấp nhận, đồng bộ trong BA/domain/technical documents. V1 implementation đang tiến hành; migration và kiểm thử integration cần được hoàn tất trước khi phát hành.

Subtask, Iteration và progress evidence tiếp tục ở các phase sau; không trì hoãn việc kiểm chứng giá trị của Work Item/backlog ban đầu.
