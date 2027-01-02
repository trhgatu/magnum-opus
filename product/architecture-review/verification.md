# Bằng chứng kiểm tra V5.9.2

[Quyết định](README.md) · [Hai luồng](flows.md) · 01/01/2027

## Đã kiểm tra

- Jest toàn bộ server qua cấu hình unit, 300 suite và 1.940 test qua. Vitest nhóm Garden, Chronicle, Journal, Memory, Today có 69 file và 396 test qua.
- Trên commit main 2daebbc, [CI](https://github.com/trhgatu/magnum-opus/actions/runs/52661289157) và [Security](https://github.com/trhgatu/magnum-opus/actions/runs/52661289231) thành công. [CI](../../.github/workflows/ci.yml) có quality, migrations, server E2E và browser. [Security](../../.github/workflows/security.yml) có quét bí mật và audit ngưỡng high. Kết quả này không xác nhận các kịch bản mới.
- [Ngân sách client](../../apps/client/scripts/verify-performance-budget.mjs) kiểm tra tải trang. [Benchmark Garden](../../docs/modules/garden-performance.md) riêng. Trong [Deep Dive 14](https://github.com/trhgatu/magnum-opus/pull/373), tại 1280 px với 12 cây, tăng lịch sử từ 12 lên 261 tuần làm số tam giác đỉnh tăng từ 2.026.796 lên 3.124.880, cùng đỉnh 203 lệnh vẽ. Đây là cảnh đứng yên trên SwiftShader.
- Chưa chạy lại E2E cục bộ. PostgreSQL test tại cổng 5434 từ chối kết nối và Docker Desktop Linux engine chưa khả dụng. Không dùng production làm môi trường thử.

## Bốn phép thử trong bộ nhớ

Đoạn mã dưới dùng reader thật với lớp Prisma giả chỉ mô phỏng các điều kiện reader đang gửi, hai tài khoản giả và hai Memory trùng chuỗi trạng thái. Đây là phép thử hành vi tại commit review, không thay kiểm thử phân quyền trên database. Chạy phần JavaScript từ apps/server bằng Node với -r ts-node/register/transpile-only -r tsconfig-paths/register.

| Phép thử                                                                                                        | Quan sát                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Timeline](../../apps/server/src/contexts/reflection/timeline/infrastructure/readers/prisma-timeline.reader.ts) | ACTIVE → TRASHED → ACTIVE vẫn có demo-A và sourceExists true cho A, tương tự demo-B cho B. Không quan sát đọc chéo. Reader tra theo owner và id, thiếu trạng thái cả hai loại. [On This Day](../../apps/server/src/contexts/reflection/on-this-day/infrastructure/readers/prisma-on-this-day.reader.ts) đã lọc ACTIVE cho Memory và loại TRASHED với Journal |
| [Ẩn cây](../../apps/server/src/contexts/garden/domain/garden-subject-history.ts)                                | Khi HIDDEN ngày 01/01, currentHidden true, hàm cho hiện ngày 31/12 và ẩn ngày 01/01. Chỉ chứng minh logic lịch sử, chưa kết luận vi phạm quyền đầu cuối                                                                                                                                                                                                      |
| [Bố cục](../../apps/client/features/garden/lib/garden-layout.ts)                                                | Hai cây trùng tên a, b. Thêm c gieo sớm hơn làm a từ (0, −1) thành (0,5, +1) theo cặp t và side, b cũng đổi phía. Định danh bền hơn tọa độ                                                                                                                                                                                                                   |
| [Biên tháng](../../apps/server/src/contexts/chronicle/domain/value-objects/chronicle-period.value-object.ts)    | Kết thúc tháng 12 bằng đầu tháng 1 ở cả hai vùng. Bangkok là 17 giờ UTC ngày 31/12, Los Angeles là 08 giờ UTC ngày 01/01. Cùng một thời điểm có thể thuộc hai ngày địa phương khác nhau                                                                                                                                                                      |

```js
const {
  PrismaTimelineReader,
} = require('./src/contexts/reflection/timeline/infrastructure/readers/prisma-timeline.reader');
const {
  isSubjectVisibleAt,
} = require('./src/contexts/garden/domain/garden-subject-history');
const { gardenLayout } = require('../client/features/garden/lib/garden-layout');
const {
  ChroniclePeriod,
} = require('./src/contexts/chronicle/domain/value-objects/chronicle-period.value-object');
async function probe() {
  const rows = ['A', 'B'].map((ownerId) => ({
    ownerId,
    id: ownerId,
    entryType: 'MEMORY_CREATED',
    sourceId: ownerId,
    occurredOn: new Date('2026-12-31'),
  }));
  let state = 'ACTIVE';
  const db = {
    $transaction: (parts) => Promise.all(parts),
    reflectionTimelineEntry: {
      findMany: ({ where }) => rows.filter((r) => r.ownerId === where.ownerId),
      count: ({ where }) =>
        rows.filter((r) => r.ownerId === where.ownerId).length,
    },
    memory: {
      findMany: ({ where }) =>
        rows
          .filter(
            (r) =>
              where.id.in.includes(r.id) &&
              r.ownerId === where.ownerId &&
              (!where.state || where.state === state),
          )
          .map((r) => ({ id: r.id, title: 'demo-' + r.id })),
    },
  };
  const reader = new PrismaTimelineReader(db);
  for (state of ['ACTIVE', 'TRASHED', 'ACTIVE']) {
    for (const user of ['A', 'B']) {
      const r = await reader.findAllForOwner(user, { skip: 0, take: 10 });
      console.log(
        user,
        state,
        r.entries.map((e) => [e.title, e.sourceExists]),
      );
    }
  }
  const entries = [{ kind: 'HIDDEN', occurredOn: '2027-01-01' }];
  for (const at of ['2026-12-31', '2027-01-01'])
    console.log(at, isSubjectVisibleAt({ entries, at, currentHidden: true }));
  const tree = (id, plantedOn) => ({
    id,
    plantedOn,
    name: 'Reading',
    bed: null,
  });
  const a = tree('a', '2026-12-30'),
    b = tree('b', '2026-12-31');
  for (const trees of [
    [a, b],
    [tree('c', '2026-12-29'), a, b],
  ])
    console.log(
      gardenLayout(trees).map((s) => [s.trees[0].tree.id, s.t, s.side]),
    );
  for (const zone of ['Asia/Bangkok', 'America/Los_Angeles']) {
    const d = ChroniclePeriod.forMonth(2026, 12, zone),
      j = ChroniclePeriod.forMonth(2027, 1, zone);
    console.log(zone, d.end.toISOString(), +d.end === +j.start);
  }
}
probe().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
```

## Ma trận bàn giao

| Cần chạy tiếp                                                                                                                                       | Điều kiện đạt                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hai tài khoản giả, tiêu đề trùng, trước và sau thùng rác, khôi phục, xóa vĩnh viễn                                                                  | Kiểm tra API và UI từ Journal, Memory qua Timeline, Today, tìm kiếm, Garden, bộ nhớ đệm và số đếm. Đổi phiên giữa lúc tải, không hiện kết quả cũ                                                                                                              |
| Kiểm tra [thứ tự Outbox](../../apps/server/test/outbox-order.e2e-spec.ts) và [Garden](../../apps/server/test/garden.e2e-spec.ts) trên DB đã migrate | Ghi, giao lặp, hoàn tác, ghi lại, trì hoãn rồi phục hồi cùng habitId. Kiểm tra nguồn và ledger kể cả sau khi xóa Habit                                                                                                                                        |
| Tuần 28/12/2026–03/01/2027 theo Bangkok                                                                                                             | Từ 17 giờ UTC ngày 27/12 tới trước 17 giờ ngày 03/01. Mỗi ngày xuất hiện một lần. Thử trang niêm phong sau khi chốt tháng, tuần trống, lịch đổi giữa kỳ, ngày nhuận và đổi múi giờ                                                                            |
| Insight sau khi có giao diện                                                                                                                        | Gắn cùng nguồn hai lần, hai nhận xét trái chiều, nguồn mất khi lưu và tra ngược sau khôi phục. Đo số câu SQL và độ trễ theo kích thước trang                                                                                                                  |
| Garden trên điện thoại và desktop thật                                                                                                              | Đo ba lần mỗi đường 30 giây, vườn trống và hai mức lịch sử. Ghi p50, p95, khựng, thời gian mở bảng, bộ nhớ sau mười lượt và đường vào không WebGL. So mục tiêu tham khảo 33,3 ms compact và 16,7 ms desktop, chưa dùng làm ngưỡng phát hành khi chưa có trace |
| CI sau khi có test mới                                                                                                                              | Đưa ca quyền và thứ tự vào server E2E, ca mất nguồn và bàn phím vào client E2E. Giữ báo cáo benchmark riêng và đánh giá lại thời lượng job trước khi đổi timeout                                                                                              |

## Đối chiếu V5.9.4 · 02/01/2027

Dùng dữ liệu giả trên PostgreSQL 16 riêng, từ base `86fc76d`. Kết quả này bổ sung cho ma trận trên.

- [Garden](../../apps/server/test/garden.e2e-spec.ts) · Tạo Memory, chờ đèn xuất hiện, chuyển Memory vào thùng rác rồi cố ý đặt lại đèn ở trạng thái hiện để mô phỏng Outbox chậm. Trước khi sửa, API vẫn trả ID và ngày của Memory cho chủ sở hữu. Sau khi sửa, cả ngày hiện tại và ngày cũ đều ẩn đèn. Khôi phục trả lại đúng tiêu đề, nội dung và độ chính xác ngày. Tạo lại đèn sau khi xóa vĩnh viễn không làm nguồn xuất hiện lại.
- [Tìm kiếm](../../apps/client/today-browser/today.spec.ts) · Giữ phản hồi tìm kiếm, ẩn tab, đổi tài khoản giả lập rồi trả phản hồi khi quay lại. Trên Chromium desktop và 360 × 800, hộp thoại đóng và lần mở sau không có từ khóa hay kết quả cũ.
- Khôi phục · Dừng ghi vào DB thử, chạy `pg_dump -Fc`, dùng `pg_restore -e -O -x` vào DB trống riêng. So sánh hai luồng dữ liệu theo thứ tự bảng và từng dòng JSON sắp theo collation C. Khớp 3.129 dòng trong 42 bảng public. Đây là kiểm tra nội dung, chưa kiểm tra quyền PostgreSQL hay tệp ngoài DB.
- Ở lần khôi phục riêng, tạo hai tài khoản có Memory cùng tiêu đề, khác nội dung. Đối chiếu nội dung và đèn theo ID từ danh sách của từng tài khoản qua API. Mô phỏng áp lại yêu cầu xóa cho tài khoản A qua API trước khi mở phục vụ. Đường dẫn cũ trả 404, tìm kiếm và Garden ngày cũ không trả bản ghi. B vẫn đọc đúng nội dung của B và không mở được ID của A. Thử nghiệm này chưa tự động hóa việc ghi nhận và phát lại yêu cầu xóa sau thời điểm sao lưu.
