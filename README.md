# Magnum Opus

**Dự án này là cả cuộc đời tôi.**

Ban đầu, tôi chỉ muốn có một nơi để viết về ngày hôm nay.

Rồi tôi viết thêm vài dòng code. Một thói quen mọc thành một cái cây. Đến một hôm, tôi mở máy và thấy cả một khu vườn.

**Và phần còn lại là lịch sử.**

---

Magnum Opus là một hệ điều hành cá nhân để ghi lại trải nghiệm, nhận ra những điều cứ lặp lại và chọn điều mình muốn thay đổi. Ước mơ của tôi là một ngày nào đó, tôi có thể bước vào thế giới đã lớn lên cùng mình.

Mỗi tính năng đều phục vụ vòng lặp này.

```text
Ghi nhận điều đang xảy ra
        ↓
Nhìn lại và tìm ra ý nghĩa
        ↓
Nhận biết mẫu hình
        ↓
Chọn điều cần thay đổi
        ↓
Hành động trong đời sống thật
        ↓
Quay lại quan sát
```

## Product map

- [Vision](product/vision.md): mục đích, nguyên tắc và những điều sản phẩm không cố trở thành.
- [Journey](product/journey.md): hành trình chuyển hóa xuyên suốt các capability.
- [Features](product/features/README.md): trạng thái và flow của từng tính năng.

## Engineering handbook

[Engineering Handbook](docs/README.md) là lộ trình đọc kỹ thuật từ kiến trúc tổng thể đến từng module, runtime flow, CI/CD, bản đồ file và cách xây một vertical slice mới. Phần `product/` giải thích hệ thống cần phục vụ điều gì; phần `docs/` giải thích code hiện thực điều đó như thế nào.

## Trạng thái hiện tại

Reflection kết nối Journal, Mood và Memory qua Timeline và On This Day. Forge hỗ trợ Habit, Check-in, Relapse và Routine. Trang Today tập hợp nhịp sinh hoạt, nhật ký và dự án đang tập trung.

Crucible quản lý dự án theo chu kỳ, bảng công việc và hoạt động từ GitHub, WakaTime. Chronicle tổng hợp dữ liệu theo tháng. Garden phản chiếu lịch sử thói quen và ký ức trong khu vườn 3D. Xem [kế hoạch nghiệm thu](product/roadmap.md).

Client hiện dùng một ngôn ngữ trải nghiệm thống nhất: yên, riêng tư, ưu tiên nội dung và không biến hành trình cá nhân thành dashboard năng suất. [Product vision](product/vision.md) ghi lại các nguyên tắc để những capability tiếp theo không tự phát minh một phong cách hoặc interaction contract khác.

Magnum Opus duy trì tài liệu kỹ thuật gắn trực tiếp với code hiện tại trong `docs/`. Những hướng dẫn nền tảng chung vẫn có thể được cải tiến ở starter, nhưng architecture, flow và quyết định riêng của Magnum Opus phải được cập nhật ngay tại repository này khi code thay đổi.
