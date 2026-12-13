# Crucible — Project Work — Use Cases và Acceptance Criteria

> **Trạng thái:** Use cases và acceptance criteria đã đồng bộ với baseline sản phẩm
>
> **Context:** Crucible / Project Work
>
> **Mục đích:** Mô tả tương tác người dùng chính cho lát cắt Work Item/backlog và các tiêu chí có thể quan sát để kiểm chứng hành vi đã chấp nhận.

---

## 1. Tài liệu liên quan

- `01-ba-overview.md` — vấn đề, nhu cầu, kết quả mong muốn và phạm vi của Project Work.
- `02-functional-requirements-business-rules.md` — yêu cầu chức năng và quy tắc nghiệp vụ đã chấp nhận.
- `../project/04-use-cases-acceptance-criteria.md` — use case và hành vi lifecycle Project V1.
- `../project/05-product-specification.md` — baseline sản phẩm Projects V1.
- `04-product-specification.md` — baseline hành vi sản phẩm đã chấp nhận cho Work Item/backlog.

Tài liệu này chỉ phân tích Work Item và backlog. Subtask, Iteration, progress note và evidence không thuộc acceptance baseline này.

---

## 2. Nguyên tắc use case

### UCP-PW-001 — Đại diện cho mục đích người dùng

Mỗi use case mô tả một kết quả người dùng muốn đạt, không gộp mọi thay đổi thành thao tác cập nhật tổng quát.

### UCP-PW-002 — Acceptance Criteria có thể quan sát

Tiêu chí mô tả điều người dùng có thể nhận biết sau thao tác. Không quy định endpoint, schema, repository, framework hay cơ chế event.

### UCP-PW-003 — Từ chối không tạo trạng thái thành công một phần

Khi thao tác bị từ chối, Work Item và thứ tự backlog phải giữ nguyên; hệ thống không được trình bày lỗi như một kết quả thành công.

### UCP-PW-004 — Không đánh đồng trạng thái Work Item và Project

Thao tác Work Item không tự chuyển lifecycle Project, mở/đóng Project Cycle hoặc xác nhận intended outcome.

### UCP-PW-005 — Không dùng evidence làm lệnh

Activity từ nguồn ngoài có thể cung cấp ngữ cảnh, nhưng không thay thế hành động xác nhận của người dùng đối với trạng thái Work Item.

---

## 3. Actor và điều kiện chung

### Actor chính

Chủ sở hữu Project đã đăng nhập.

### Điều kiện chung

- Project Work được truy cập trong ngữ cảnh của một Project.
- Nhãn giao diện cho Work Item là **Công việc**.
- Người dùng chỉ được xem hoặc thay đổi dữ liệu thuộc Project mà họ có quyền sở hữu.
- Tạo và cập nhật Work Item không yêu cầu kết nối GitHub, WakaTime hay provider khác.

Work Item mutation được phép khi Project `NOT_STARTED`, `ACTIVE` hoặc `PAUSED`; ở `STOPPED` và `COMPLETED` chỉ được đọc. Reopen Project giữ nguyên Work Item state, backlog order và history.

---

## 4. Tóm tắt Use Case

```text
UC-PW-001 — Ghi nhận Work Item
UC-PW-002 — Xem công việc trong Project
UC-PW-003 — Cập nhật nội dung Work Item
UC-PW-004 — Cập nhật trạng thái Work Item
UC-PW-005 — Sắp xếp backlog
UC-PW-006 — Hủy Work Item không còn cần thiết
```

---

## 5. UC-PW-001 — Ghi nhận Work Item

### Mục tiêu

Ghi lại một đơn vị công việc cụ thể để biến ý định của Project thành hành động có thể theo dõi.

### Actor

Chủ sở hữu Project.

### Tiền điều kiện

- Project tồn tại.
- Người dùng có quyền sở hữu Project.
- Người dùng đang ở ngữ cảnh Project đó.

### Kích hoạt

Người dùng chọn tạo Work Item mới.

### Luồng chính

1. Người dùng nhập thông tin cần thiết để nhận biết công việc.
2. Người dùng xác nhận tạo Work Item.
3. Hệ thống tạo Work Item thuộc Project hiện tại ở trạng thái chưa bắt đầu.
4. Hệ thống hiển thị Work Item mới trong danh sách backlog của Project.

### Luồng thay thế A — Dữ liệu không hợp lệ

1. Người dùng gửi thông tin không đáp ứng yêu cầu đã được chốt.
2. Hệ thống chỉ rõ phần cần sửa.
3. Work Item không được tạo.

### Luồng ngoại lệ A — Project không tồn tại hoặc không thuộc người dùng

Hệ thống từ chối thao tác và không tiết lộ dữ liệu Project hoặc Work Item mà người dùng không có quyền truy cập.

### Hậu điều kiện

- Thành công: có một Work Item mới thuộc Project và chưa được đánh dấu hoàn tất.
- Thất bại: không có Work Item mới nào được tạo.

### Requirement liên quan

FR-PW-001, FR-PW-008.

### Acceptance Criteria

#### AC-PW-001-01 — Tạo Work Item trong Project

**Given** người dùng có quyền sở hữu một Project  
**When** người dùng ghi nhận Work Item với thông tin hợp lệ  
**Then** Work Item xuất hiện trong danh sách của đúng Project  
**And** Work Item không được trình bày như đã hoàn tất.

#### AC-PW-001-02 — Work Item không cần Project Activity

**Given** Project không kết nối provider hoạt động nào  
**When** người dùng tạo Work Item hợp lệ  
**Then** Work Item vẫn được tạo và hiển thị bình thường.

#### AC-PW-001-03 — Thiếu thông tin bắt buộc

**Given** người dùng gửi nội dung không đáp ứng yêu cầu đã được xác nhận  
**When** người dùng tạo Work Item  
**Then** hệ thống chỉ rõ dữ liệu cần sửa  
**And** không tạo Work Item.

#### AC-PW-001-04 — Project không truy cập được

**Given** Project không tồn tại hoặc không thuộc người dùng  
**When** người dùng cố tạo Work Item trong Project đó  
**Then** thao tác bị từ chối  
**And** không có Work Item nào được tạo.

#### AC-PW-001-05 — Tạo Work Item không khởi động Project

**Given** Project đang `NOT_STARTED`  
**When** người dùng tạo Work Item  
**Then** Project vẫn `NOT_STARTED`  
**And** không có Project Cycle nào được mở chỉ do thao tác tạo Work Item.

#### AC-PW-001-06 — Tạo Work Item khi Project đang tạm dừng

**Given** Project đang `PAUSED`  
**When** người dùng tạo Work Item hợp lệ  
**Then** Work Item được tạo bình thường  
**And** Project vẫn `PAUSED`.

---

## 6. UC-PW-002 — Xem công việc trong Project

### Mục tiêu

Hiểu công việc nào được ghi nhận và trạng thái hiện tại của chúng.

### Actor

Chủ sở hữu Project.

### Tiền điều kiện

Project tồn tại và người dùng có quyền sở hữu.

### Kích hoạt

Người dùng mở vùng công việc của Project.

### Luồng chính

1. Người dùng mở danh sách công việc của Project.
2. Hệ thống hiển thị Work Item thuộc Project cùng trạng thái hiện tại.
3. Hệ thống phân biệt Work Item chưa bắt đầu, đang thực hiện, bị chặn, hoàn tất và bị hủy theo state vocabulary cuối cùng.
4. Hệ thống thể hiện backlog và các Work Item đã hoàn tất/bị hủy theo cách trình bày đã được chốt.

### Luồng thay thế A — Project chưa có Work Item

Hệ thống hiển thị trạng thái rỗng rõ ràng và cho phép người dùng bắt đầu ghi nhận công việc.

### Luồng ngoại lệ A — Project không truy cập được

Hệ thống từ chối truy cập và không trả danh sách Work Item của Project.

### Hậu điều kiện

- Thành công: danh sách phản ánh các Work Item hiện có và trạng thái gần nhất.
- Thất bại: không hiển thị dữ liệu Project không thuộc người dùng.

### Requirement liên quan

FR-PW-002, FR-PW-007.

### Acceptance Criteria

#### AC-PW-002-01 — Xem danh sách Work Item

**Given** người dùng có quyền sở hữu Project có các Work Item  
**When** người dùng mở danh sách công việc  
**Then** hệ thống hiển thị Work Item thuộc Project đó cùng trạng thái hiện tại.

#### AC-PW-002-02 — Project chưa có Work Item

**Given** Project chưa có Work Item  
**When** người dùng mở danh sách công việc  
**Then** hệ thống hiển thị trạng thái rỗng  
**And** không hiển thị Work Item thuộc Project khác.

#### AC-PW-002-03 — Cô lập Work Item giữa các Project

**Given** người dùng xem danh sách của Project A  
**And** người dùng có một Work Item thuộc Project B  
**When** danh sách của Project A được hiển thị  
**Then** Work Item thuộc Project B không xuất hiện trong danh sách đó.

#### AC-PW-002-04 — Xem không thay đổi trạng thái

**Given** Project có Work Item ở nhiều trạng thái  
**When** người dùng chỉ xem danh sách  
**Then** trạng thái Work Item và lifecycle Project không thay đổi.

#### AC-PW-002-05 — Project không truy cập được

**Given** Project không tồn tại hoặc không thuộc người dùng  
**When** người dùng yêu cầu danh sách Work Item của Project đó  
**Then** hệ thống từ chối truy cập  
**And** không trả dữ liệu Work Item.

#### AC-PW-002-06 — Đọc Work Item của Project đã đóng

**Given** Project đang `STOPPED` hoặc `COMPLETED`  
**When** người dùng có quyền sở hữu mở danh sách công việc  
**Then** hệ thống hiển thị Work Item và history hiện có ở chế độ chỉ đọc  
**And** không đổi Work Item state, backlog order hoặc Project lifecycle.

---

## 7. UC-PW-003 — Cập nhật nội dung Work Item

### Mục tiêu

Điều chỉnh mô tả công việc khi người dùng hiểu rõ hơn hoặc kế hoạch thay đổi.

### Actor

Chủ sở hữu Project.

### Tiền điều kiện

- Work Item tồn tại trong một Project mà người dùng sở hữu.
- Work Item chưa bị xóa vĩnh viễn.

### Kích hoạt

Người dùng chọn sửa nội dung Work Item.

### Luồng chính

1. Hệ thống hiển thị nội dung hiện tại của Work Item.
2. Người dùng cập nhật nội dung.
3. Người dùng xác nhận thay đổi.
4. Hệ thống lưu thay đổi và hiển thị nội dung mới.
5. Trạng thái thực hiện của Work Item không đổi chỉ do nội dung được sửa.

### Luồng thay thế A — Nội dung không hợp lệ

Hệ thống thông báo trường cần sửa và giữ nguyên nội dung Work Item hiện tại.

### Luồng ngoại lệ A — Work Item không thuộc người dùng

Hệ thống từ chối thao tác và không tiết lộ nội dung Work Item không thuộc người dùng.

### Hậu điều kiện

- Thành công: nội dung Work Item phản ánh thay đổi được xác nhận.
- Thất bại: nội dung Work Item giữ nguyên.

### Requirement liên quan

FR-PW-003.

### Acceptance Criteria

#### AC-PW-003-01 — Sửa nội dung Work Item

**Given** người dùng có quyền sở hữu Project chứa Work Item  
**When** người dùng cập nhật Work Item với nội dung hợp lệ  
**Then** nội dung mới được hiển thị cho Work Item đó  
**And** Work Item vẫn thuộc cùng Project.

#### AC-PW-003-02 — Sửa nội dung không tự đổi trạng thái

**Given** Work Item đang ở một trạng thái thực hiện  
**When** người dùng chỉ sửa nội dung Work Item  
**Then** trạng thái Work Item không đổi  
**And** lifecycle Project không đổi.

#### AC-PW-003-03 — Nội dung không hợp lệ không được lưu

**Given** nội dung mới không đáp ứng yêu cầu đã được xác nhận  
**When** người dùng lưu thay đổi  
**Then** hệ thống thông báo dữ liệu cần sửa  
**And** nội dung cũ vẫn được giữ.

#### AC-PW-003-04 — Work Item không truy cập được

**Given** Work Item không tồn tại hoặc thuộc Project người dùng không sở hữu  
**When** người dùng cố cập nhật Work Item  
**Then** thao tác bị từ chối  
**And** dữ liệu Work Item không bị thay đổi.

#### AC-PW-003-05 — Không sửa nội dung khi Project đã đóng

**Given** Project đang `STOPPED` hoặc `COMPLETED`  
**When** người dùng gửi thay đổi title hoặc description của Work Item  
**Then** thao tác bị từ chối  
**And** Work Item không thay đổi.

Cho phép cập nhật title/description trong Project state cho phép mutation; không lưu phiên bản nội dung cũ trong lát cắt đầu.

---

## 8. UC-PW-004 — Cập nhật trạng thái Work Item

### Mục tiêu

Thể hiện người dùng đã bắt đầu, bị chặn hoặc hoàn tất công việc.

### Actor

Chủ sở hữu Project.

### Tiền điều kiện

Work Item tồn tại trong Project mà người dùng sở hữu.

### Kích hoạt

Người dùng chọn trạng thái mới cho Work Item.

### Luồng chính

1. Hệ thống hiển thị trạng thái Work Item hiện tại.
2. Người dùng chọn trạng thái đích.
3. Hệ thống xác nhận transition được phép theo state model đã chốt.
4. Hệ thống lưu trạng thái mới.
5. Danh sách công việc phản ánh trạng thái mới.
6. Lifecycle Project và Project Cycle không đổi.

### Luồng thay thế A — Transition không hợp lệ

Hệ thống từ chối transition, giữ trạng thái hiện tại và giải thích rằng người dùng cần chọn hành động hợp lệ.

### Luồng ngoại lệ A — Work Item không truy cập được

Hệ thống từ chối thao tác và không tiết lộ dữ liệu Work Item không thuộc người dùng.

### Hậu điều kiện

- Thành công: trạng thái Work Item phản ánh lựa chọn được xác nhận.
- Thất bại: trạng thái Work Item và Project giữ nguyên.

### Requirement liên quan

FR-PW-004, FR-PW-007.

### Acceptance Criteria

#### AC-PW-004-01 — Cập nhật trạng thái Work Item

**Given** người dùng có quyền sở hữu Work Item  
**And** transition được phép theo state model đã chấp nhận  
**When** người dùng xác nhận trạng thái mới  
**Then** trạng thái mới được hiển thị cho Work Item.

#### AC-PW-004-02 — Trạng thái bị chặn

**Given** Work Item đang `IN_PROGRESS`  
**When** người dùng đánh dấu Work Item là bị chặn  
**Then** Work Item được phân biệt với Work Item chưa bắt đầu và Work Item đang thực hiện.

Blocked reason tùy chọn. Nếu có nhập, đây là ngữ cảnh hiện tại; khi Work Item rời `BLOCKED`, reason được xóa và không được giữ trong history.

#### AC-PW-004-03 — Hoàn tất cần người dùng xác nhận

**Given** Work Item chưa hoàn tất  
**When** người dùng chủ động chọn trạng thái hoàn tất  
**Then** Work Item được trình bày là hoàn tất  
**And** activity từ provider không thay thế cho xác nhận này.

#### AC-PW-004-04 — Evidence không tự hoàn tất Work Item

**Given** Project có activity từ một provider  
**When** activity mới được ghi nhận  
**Then** trạng thái Work Item không tự chuyển sang hoàn tất hoặc trạng thái khác.

#### AC-PW-004-05 — Work Item không tự hoàn tất Project

**Given** một hoặc nhiều Work Item được hoàn tất  
**When** trạng thái Work Item được cập nhật  
**Then** Project không tự chuyển sang `COMPLETED`  
**And** intended outcome không tự được đánh dấu đạt.

#### AC-PW-004-06 — Transition không được phép

**Given** state model đã chấp nhận không cho phép transition từ trạng thái hiện tại tới trạng thái được chọn  
**When** người dùng yêu cầu transition đó  
**Then** hệ thống từ chối  
**And** trạng thái Work Item và Project giữ nguyên.

#### AC-PW-004-07 — Work Item không truy cập được

**Given** Work Item không tồn tại hoặc thuộc Project người dùng không sở hữu  
**When** người dùng cố cập nhật trạng thái  
**Then** thao tác bị từ chối  
**And** dữ liệu không bị thay đổi.

Transition phải theo state model đã chấp nhận: bao gồm reopen `DONE → IN_PROGRESS`, restore `CANCELED → TODO`, và từ chối các transition không được liệt kê.

#### AC-PW-004-08 — Mở lại Work Item đã hoàn tất

**Given** Work Item đang `DONE`  
**When** người dùng xác nhận mở lại Work Item  
**Then** Work Item chuyển sang `IN_PROGRESS`  
**And** Work Item không thuộc backlog  
**And** transition được ghi vào history.

#### AC-PW-004-09 — Khôi phục Work Item đã hủy

**Given** Work Item đang `CANCELED`  
**When** người dùng xác nhận khôi phục Work Item  
**Then** Work Item chuyển sang `TODO` ở cuối backlog  
**And** Work Item không được tính là hoàn tất  
**And** transition được ghi vào history.

#### AC-PW-004-10 — Status history chỉ ghi transition thật

**Given** một Work Item có status history  
**When** status thực sự thay đổi  
**Then** history ghi status trước, status sau và thời điểm  
**And** không ghi actor hoặc reason.

**Given** người dùng lưu lại cùng status hiện tại  
**Then** không tạo history entry mới.

---

## 9. UC-PW-005 — Sắp xếp backlog

### Mục tiêu

Giúp người dùng xác định thứ tự xem xét các Work Item chưa bắt đầu.

### Actor

Chủ sở hữu Project.

### Tiền điều kiện

- Người dùng có quyền sở hữu Project.
- Project có ít nhất hai Work Item đủ điều kiện được sắp xếp theo quy tắc backlog đã chốt.

### Kích hoạt

Người dùng thay đổi thứ tự Work Item trong backlog.

### Luồng chính

1. Hệ thống hiển thị các Work Item thuộc backlog theo thứ tự hiện tại.
2. Người dùng thay đổi vị trí tương đối của một hoặc nhiều Work Item.
3. Người dùng xác nhận thứ tự mới.
4. Hệ thống hiển thị backlog theo thứ tự vừa chọn.
5. Trạng thái thực hiện của Work Item không đổi chỉ do sắp xếp.

### Luồng thay thế A — Thứ tự không thay đổi

Hệ thống giữ nguyên thứ tự và không trình bày đây là một thay đổi nghiệp vụ.

### Luồng ngoại lệ A — Work Item không thuộc backlog của Project

Hệ thống từ chối thay đổi có Work Item không thuộc danh sách được sắp xếp và giữ nguyên thứ tự trước đó.

### Hậu điều kiện

- Thành công: backlog thể hiện thứ tự người dùng đã xác nhận.
- Thất bại: thứ tự cũ được giữ nguyên.

### Requirement liên quan

FR-PW-005.

### Acceptance Criteria

#### AC-PW-005-01 — Thay đổi thứ tự backlog

**Given** Project có các Work Item thuộc backlog  
**When** người dùng đổi thứ tự và xác nhận  
**Then** backlog được hiển thị theo thứ tự mới.

#### AC-PW-005-02 — Sắp xếp không đổi trạng thái

**Given** Work Item đang ở trạng thái hiện tại  
**When** người dùng chỉ thay đổi thứ tự backlog  
**Then** trạng thái Work Item không đổi.

#### AC-PW-005-03 — Thứ tự riêng theo Project

**Given** người dùng sắp xếp backlog của Project A  
**When** hệ thống hiển thị backlog của Project B  
**Then** thứ tự của Project B không bị thay đổi bởi thao tác trên Project A.

#### AC-PW-005-04 — Thứ tự không hợp lệ

**Given** yêu cầu sắp xếp chứa Work Item không thuộc backlog của Project  
**When** hệ thống xử lý yêu cầu  
**Then** thao tác bị từ chối  
**And** thứ tự hiện tại không bị thay đổi một phần.

Backlog chỉ gồm Work Item `TODO`; thứ tự biểu thị ưu tiên tương đối. Work Item quay lại `TODO` hoặc được restore từ `CANCELED` được thêm cuối backlog.

#### AC-PW-005-05 — Work Item quay lại backlog ở cuối

**Given** Project có backlog đã sắp xếp và Work Item đang `IN_PROGRESS` hoặc `BLOCKED`  
**When** người dùng chuyển Work Item về `TODO`  
**Then** Work Item được thêm cuối backlog  
**And** thứ tự tương đối của các Work Item còn lại không đổi.

---

## 10. UC-PW-006 — Hủy Work Item không còn cần thiết

### Mục tiêu

Thể hiện công việc không còn cần làm mà không làm sai lệch lịch sử thành công.

### Actor

Chủ sở hữu Project.

### Tiền điều kiện

Work Item tồn tại trong Project mà người dùng sở hữu và chưa bị hủy.

### Kích hoạt

Người dùng chọn hủy Work Item.

### Luồng chính

1. Người dùng chọn hành động hủy Work Item.
2. Hệ thống cho biết thao tác sẽ phân biệt Work Item này với Work Item hoàn tất.
3. Người dùng xác nhận.
4. Hệ thống đánh dấu Work Item không còn cần thực hiện.
5. Hệ thống trình bày Work Item tách biệt khỏi công việc đang mở và đã hoàn tất theo quy tắc hiển thị đã chốt.

### Luồng thay thế A — Người dùng không xác nhận

Hệ thống không thay đổi Work Item.

### Luồng ngoại lệ A — Work Item không truy cập được

Hệ thống từ chối thao tác và không tiết lộ dữ liệu Work Item không thuộc người dùng.

### Hậu điều kiện

- Thành công: Work Item được phân biệt rõ là đã hủy, không phải hoàn tất.
- Thất bại hoặc không xác nhận: Work Item giữ trạng thái trước đó.

### Requirement liên quan

FR-PW-006, FR-PW-007.

### Acceptance Criteria

#### AC-PW-006-01 — Hủy Work Item

**Given** người dùng có quyền sở hữu Work Item chưa bị hủy  
**When** người dùng xác nhận hủy Work Item  
**Then** Work Item được nhận biết là đã hủy  
**And** không được trình bày như Work Item hoàn tất.

#### AC-PW-006-02 — Không xác nhận hủy

**Given** người dùng bắt đầu thao tác hủy Work Item  
**When** người dùng không xác nhận  
**Then** Work Item giữ nguyên trạng thái và nội dung trước đó.

#### AC-PW-006-03 — Hủy không thay đổi Project

**Given** Work Item thuộc một Project  
**When** Work Item bị hủy  
**Then** lifecycle Project, Project Cycle và intended outcome không đổi.

#### AC-PW-006-04 — Work Item không truy cập được

**Given** Work Item không tồn tại hoặc thuộc Project người dùng không sở hữu  
**When** người dùng cố hủy Work Item  
**Then** thao tác bị từ chối  
**And** dữ liệu không bị thay đổi.

Không yêu cầu reason khi hủy. Work Item có thể được restore về `TODO`; không có hard delete riêng lẻ. Status transition history được giữ lại; xóa Project đủ điều kiện cascade Work Item/history sau xác nhận destructive action.

---

## 11. Quy tắc xuyên use case

Các quy tắc sau áp dụng cho toàn bộ use case:

1. Work Item luôn nằm trong ngữ cảnh Project; không có Work Item độc lập ở lát cắt đầu.
2. Người dùng không có quyền với Project không được đọc hay sửa Work Item của Project đó.
3. Lỗi validation hoặc quyền truy cập không tạo Work Item, đổi trạng thái hay sắp xếp thành công một phần.
4. Work Item hoàn tất, Work Item bị hủy và Work Item chưa hoàn tất phải phân biệt được.
5. Work Item state không tự điều khiển Project lifecycle, Project Cycle hoặc kết luận intended outcome.
6. Activity evidence không tự cập nhật Work Item state.
7. Không yêu cầu integration ngoài để dùng Work Item/backlog.
8. Xóa Project đủ điều kiện sau xác nhận destructive action sẽ xóa Work Item cùng history; không có hard delete Work Item riêng lẻ.

Các quy tắc này được chấp nhận trong Product Specification và Requirements.

---

## 12. Quyết định sản phẩm đã áp dụng

1. **State model:** `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`, `CANCELED`, với reopen/restore và transition hợp lệ theo Product Specification.
2. **Backlog:** chỉ Work Item `TODO`; thứ tự là ưu tiên tương đối; quay lại/restore `TODO` thì thêm cuối.
3. **Project lifecycle:** mutation ở `NOT_STARTED`, `ACTIVE`, `PAUSED`; chỉ đọc ở `STOPPED`, `COMPLETED`; Project reopen không đổi Work Item.
4. **Cycle:** Work Item thuộc Project xuyên các Project Cycle; không có `cycleId` trong lát cắt đầu.
5. **Fields/history:** title bắt buộc, description và blocked reason tùy chọn; history chỉ ghi status transition và thời điểm, không actor/reason hay content revisions.
6. **Deletion:** hủy/restore thay cho xóa Work Item riêng; xóa Project đủ điều kiện cascade Work Item/history sau xác nhận.
7. **Terminology:** tên domain/API `Work Item`; nhãn UI **Công việc**.

Giới hạn độ dài nội dung và UI copy được chốt ở thiết kế API/UI; chúng không mở lại các quyết định sản phẩm trên.

---

## 13. Ma trận truy nguyên

| Use Case                                      | Functional Requirements | Business Rules / User Needs                                      |
| --------------------------------------------- | ----------------------- | ---------------------------------------------------------------- |
| UC-PW-001 — Ghi nhận Work Item                | FR-PW-001, FR-PW-008    | UN-PW-001, UN-PW-005; BR-PW-001, BR-PW-002                       |
| UC-PW-002 — Xem công việc trong Project       | FR-PW-002, FR-PW-007    | UN-PW-002; BR-PW-002                                             |
| UC-PW-003 — Cập nhật nội dung Work Item       | FR-PW-003               | UN-PW-001, UN-PW-004; BR-PW-002                                  |
| UC-PW-004 — Cập nhật trạng thái Work Item     | FR-PW-004, FR-PW-007    | UN-PW-002, UN-PW-004; BR-PW-003, BR-PW-004, BR-PW-005, BR-PW-006 |
| UC-PW-005 — Sắp xếp backlog                   | FR-PW-005               | UN-PW-001; BR-PW-007                                             |
| UC-PW-006 — Hủy Work Item không còn cần thiết | FR-PW-006, FR-PW-007    | UN-PW-004; BR-PW-003, BR-PW-005                                  |

---

## 14. Ngoài phạm vi

- Subtask và transition giữa parent/child.
- Iteration, chọn Work Item vào đợt, carry-over và review cuối đợt.
- Progress note, attachment và evidence thủ công.
- Tự động ánh xạ activity provider vào Work Item.
- Team assignment, dependency, estimate, deadline riêng của Work Item.
- Chi tiết API, database, domain model hoặc kiến trúc module.

---

## 15. Bước tiếp theo

API/schema và consistency contract dựa trên baseline đã được duyệt. V1 implementation đang tiến hành theo vertical slice; cần hoàn tất kiểm chứng migration và integration tests trước khi phát hành.
