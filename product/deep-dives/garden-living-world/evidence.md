# 14 · Bằng chứng và benchmark

[Phân tích](README.md) · [Ca nghiệm thu](acceptance.md)

## Đường dữ liệu

| Mã nguồn                                                                                                                                                                                             | Điều có thể xác minh                                                                                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [GetGardenHandler](../../../apps/server/src/contexts/garden/application/queries/handlers/get-garden.handler.ts) và [contract](../../../packages/contracts/src/garden/garden.ts)                      | Xác định ngày theo tài khoản, từ chối tương lai. Trường today trả ngày đích khi truyền at. Cây có id riêng, subjectId, simVersion, tuần và bậc cỏ. Không có danh sách check-in từng ngày                                                          |
| [Reader](../../../apps/server/src/contexts/garden/infrastructure/readers/prisma-garden-ledger.reader.ts) và [lịch sử cây](../../../apps/server/src/contexts/garden/domain/garden-subject-history.ts) | Tên và ẩn/hiện được xét theo mốc nếu có lịch sử. Thiếu RENAMED thì dùng tên hiện tại. bedId và bedName lấy trực tiếp từ chủ thể. Chưa đủ để khẳng định luống ngày cũ                                                                              |
| [Đèn](../../../apps/server/src/contexts/garden/domain/garden-lantern.ts) và [lời kể](../../../apps/client/features/garden/lib/garden-story.ts)                                                       | Ngày đại diện để xếp đèn khác nhãn ngày theo precision. Reader lấy đèn chưa ẩn của owner, giới hạn lần thắp theo ngày xem. Truy vấn đèn không lọc ngày tạo theo mốc xem. Cần chốt khi xem quá khứ có cho thấy đèn thêm sau hay không              |
| [Bố cục](../../../apps/client/features/garden/lib/garden-layout.ts) và [lựa chọn](../../../apps/client/features/garden/components/garden-view.tsx)                                                   | Lối theo thứ tự ngày. Cây cùng luống gom nhóm. Chọn theo id, mở Habit theo subjectId và Memory theo memoryId. Cần kiểm tra lại tọa độ khi đổi bố cục                                                                                              |
| [Cảnh](../../../apps/client/features/garden/components/garden-scene.tsx) và [toàn màn hình](../../../apps/client/features/garden/components/garden-immersion.ts)                                     | Three.js, OrbitControls, raycasting, requestAnimationFrame, theo dõi hiển thị và dọn tài nguyên. Toàn màn hình có phương án dùng vùng nhìn. Chưa có luồng đi bộ trong [thiết kế tương tác](../../living-world/07-interaction-design.md) ở bản này |

## Thử tính lại sau hoàn tác

Chạy [gardenWeeks và weedsAfter](../../../apps/server/src/contexts/garden/domain/garden-week.ts) trong bộ nhớ. BUILD có lịch DAILY từ 07/12/2026, xem 01/01/2027. Không ghi dữ liệu thử vào production.

| Sổ sự kiện sau khai báo lịch | Ba tuần đầu  | Tuần từ 28/12 |  Cỏ |
| ---------------------------- | ------------ | ------------- | --: |
| Không có ghi dấu             | RESTED cả ba | PENDING       |   1 |
| Thêm TENDED ngày 01/01       | RESTED cả ba | CARED         |   0 |
| Thêm UNTENDED cùng ngày      | RESTED cả ba | PENDING       |   1 |

BUILD có chăm ngoài lịch vẫn có thể được tính CARED. Tuần không có ngày đến hạn và không chăm là SKIPPED, cắt chuỗi RESTED. Cỏ tăng từ tuần RESTED thứ ba, tối đa bậc 5. QUIT xét còn hoạt động và sẹo riêng. Đây là phép thử hàm nghiệp vụ, chưa kiểm chứng độ trễ Outbox hay hình ảnh sau hoàn tác.

## Đo tại mốc 2daebbc

Ngày 01/01/2027, chạy một lượt pnpm --filter client benchmark:garden bằng [harness của dự án](../../../apps/client/scripts/benchmark-garden.mjs). Chromium 153.0.8010.12, ANGLE Vulkan SwiftShader. Cùng máy, cảnh ban ngày đứng yên, không đèn, cây BUILD với các tuần được chăm. Không có API hoặc người dùng thật.

| CSS px | Cây | Tuần mỗi cây | Mẫu | Trung vị ms |  p95 ms | Lệnh vẽ đỉnh | Tam giác đỉnh |
| -----: | --: | -----------: | --: | ----------: | ------: | -----------: | ------------: |
|    390 |   0 |            0 |  18 |       268,2 |   380,7 |           55 |       890 152 |
|    390 |  12 |           12 |   9 |       427,9 |   641,6 |          203 |     1 474 830 |
|    390 |  12 |          261 |   5 |     1 081,4 | 1 358,0 |          203 |     2 563 266 |
|   1280 |   0 |            0 |  11 |       417,5 |   662,8 |           55 |     1 091 900 |
|   1280 |  12 |           12 |   5 |       773,0 | 1 136,1 |          203 |     2 026 796 |
|   1280 |  12 |          261 |   5 |     1 317,0 | 1 997,9 |          203 |     3 124 880 |

Ở 1280 px, lịch sử dài có thêm khoảng 54% tam giác đỉnh trong khi lệnh vẽ đỉnh vẫn là 203. Cảnh trống cũng có chi phí đáng kể. Cần đo riêng nền, cây và phản chiếu trước khi quy nguyên nhân. Thử giảm hình học tán xa và so hình dáng khi tới gần, giữ nguyên lịch sử nguồn.

Đây là khoảng cách giữa các lần gửi lệnh dựng hình bằng phần mềm, không phải FPS mà người dùng nhìn thấy trên GPU thật. Với năm mẫu chỉ có bốn khoảng, p95 là khoảng lâu nhất. Hai chiều rộng là cấu hình trình duyệt, không đại diện hai thiết bị. [Quy trình đo](../../../docs/modules/garden-performance.md) yêu cầu đo thêm trên phần cứng thật. So cùng đường đi, độ phân giải và nguồn dữ liệu, tách lần tải đầu với lần đã có cache.
