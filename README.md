# 🪷 LotusVerse

> A peaceful world, beyond reality.

**LotusVerse** là một thế giới chùa trực tuyến 3D lấy cảm hứng từ kiến trúc chùa truyền thống Việt Nam. Người dùng có thể điều khiển nhân vật đi lại trong chùa, hành lễ trước bàn Tam Bảo, ngồi thiền và trải nghiệm các hoạt động tâm linh trong một không gian yên tĩnh.

Dự án hướng đến trải nghiệm web 3D, có khả năng mở rộng thành một thế giới nhiều người dùng cùng tham gia (multiplayer).

**Trạng thái:** Đang lên kế hoạch và thiết kế MVP — Phase 1: Chánh điện.

## 1. Tính năng

### Chánh điện (Main Hall)

- Không gian 3D mang phong cách chùa truyền thống Việt Nam.
- Bàn Tam Bảo, tượng Phật, lư hương, hoa sen, đèn và các chi tiết kiến trúc.
- Chính xác 20 đệm ngồi thiền, chia thành hai bên, mỗi bên 10 chỗ.
- Lối đi chính giữa, lối đi hai bên và cửa dẫn ra sân chùa.
- Nhân vật di chuyển tự do với góc nhìn thứ ba, camera theo nhân vật và hệ thống va chạm.

### Bàn Tam Bảo (Main Altar)

Khi đến gần bàn Tam Bảo, người dùng nhấn `E` để mở menu tương tác. Tất cả năm chức năng dưới đây được truy cập tại cùng một bàn Tam Bảo, không bố trí thành các khu vực riêng trong chánh điện.

| Chức năng | Mô tả |
| --- | --- |
| Rút quẻ năm mới | Rút quẻ và đọc nội dung, lời chiêm nghiệm. |
| Vị thần của những quyết định | Nhập câu hỏi và nhận gợi ý mang tính giải trí, suy ngẫm. |
| Bỏ thùng công đức | Thực hiện hoạt động công đức ảo. |
| Gõ mõ | Gõ mõ, tích điểm công đức ảo theo từng người dùng. |
| Thắp nhang | Thắp nhang với hiệu ứng hình ảnh trong không gian 3D. |

### Ngồi thiền (Meditation)

- Đây là chức năng duy nhất thực hiện tại chỗ ngồi trong chánh điện thay vì bàn Tam Bảo.
- Người dùng có thể chọn một trong 20 đệm ngồi còn trống.
- Nhân vật tự căn chỉnh vị trí và hướng về bàn Tam Bảo khi ngồi.
- Có thể đứng dậy để tiếp tục di chuyển.
- Hỗ trợ nghe nhạc Phật trong tương lai; phương án tích hợp YouTube sẽ được xem xét sau.

### Sân chùa và bờ sông (Courtyard & Riverside)

- Di chuyển từ chánh điện ra sân chùa một cách liền mạch.
- Không gian cây xanh, sông và cảnh quan thiên nhiên.
- Phóng sinh cá ảo tại bờ sông.
- Phóng sinh chim ảo tại sân chùa.

### Multiplayer (định hướng mở rộng)

- Nhiều người dùng cùng hiện diện trong thế giới 3D.
- Đồng bộ vị trí, hướng di chuyển và trạng thái nhân vật.
- Đồng bộ trạng thái chỗ ngồi để tránh nhiều người chiếm cùng một chỗ.
- Lưu hồ sơ, lịch sử hoạt động và điểm công đức theo tài khoản.

> Các hoạt động công đức, rút quẻ và phóng sinh là trải nghiệm mô phỏng. Điểm công đức là điểm trong ứng dụng, không đại diện cho công đức thực tế. MVP không xử lý quyên góp hoặc thanh toán tiền thật.

## 2. Công nghệ dự kiến (Tech Stack)

| Công nghệ | Vai trò |
| --- | --- |
| Next.js | Web framework, routing và nền tảng ứng dụng. |
| TypeScript | Kiểm soát kiểu dữ liệu và tổ chức source code. |
| Three.js | Render thế giới và mô hình 3D. |
| React Three Fiber | Tích hợp Three.js với React. |
| Drei | Các tiện ích hỗ trợ xây dựng không gian 3D. |
| Tailwind CSS | HUD, menu, modal và giao diện ngoài canvas. |
| GLB / glTF | Định dạng model 3D và animation. |
| WebSocket | Đồng bộ multiplayer trong giai đoạn sau. |

Database, authentication, thư viện physics và state management sẽ được lựa chọn khi có nhu cầu thực tế. Không bắt buộc tích hợp chúng trong bước khởi tạo.

## 3. Kiến trúc dự án (Project Structure)

Cấu trúc đề xuất, chỉ tạo các file và thư mục cần thiết ở từng bước:

```text
lotus-verse/
├── public/
│   └── assets/
│       ├── models/             # Model 3D GLB/glTF
│       ├── textures/           # Texture và vật liệu
│       └── audio/              # Âm thanh
├── src/
│   ├── app/
│   │   └── temple/
│   │       └── page.tsx        # Trang trải nghiệm chùa 3D
│   ├── components/
│   │   └── temple/             # HUD, menu và modal tương tác
│   ├── game/
│   │   ├── core/              # Canvas, game world và cấu hình chung
│   │   ├── scenes/            # MainHall; Courtyard, Riverside về sau
│   │   ├── environment/       # Kiến trúc, bàn Tam Bảo, ánh sáng
│   │   ├── entities/          # Player, chỗ ngồi và vật thể
│   │   ├── controllers/       # Input, movement và camera
│   │   ├── systems/           # Collision, interaction, seating, animation
│   │   └── config/            # Tọa độ, kích thước, thông số scene
│   ├── features/
│   │   └── temple/             # Nghiệp vụ các hoạt động đi chùa
│   └── types/                 # Kiểu dữ liệu dùng chung
├── docs/
│   ├── architecture.md        # Kiến trúc và quyết định kỹ thuật
│   ├── roadmap.md             # Kế hoạch triển khai
│   └── asset-sources.md       # Nguồn và giấy phép asset
├── package.json
└── README.md
```

Các module không gian là thành phần của cùng một game world, không phải các trang web độc lập. Tách hệ thống render, điều khiển nhân vật, tương tác và nghiệp vụ để có thể mở rộng sân chùa mà không phải viết lại chánh điện.

## 4. Điều khiển (Controls)

| Phím / thao tác | Hành động dự kiến |
| --- | --- |
| `W A S D` hoặc phím mũi tên | Di chuyển nhân vật |
| `Shift` | Chạy |
| Chuột | Xoay camera |
| Cuộn chuột | Zoom camera |
| `E` | Tương tác với bàn Tam Bảo, ngồi hoặc đứng dậy |
| `Esc` | Đóng menu tương tác |

Khi menu đang mở, khóa thao tác di chuyển để tránh xung đột với giao diện. Hỗ trợ điều khiển cảm ứng trên mobile ở giai đoạn sau.

## 5. Roadmap

### Phase 1 — Main Hall MVP

- [ ] Step 1.1 — Audit source code, thống nhất kiến trúc và cấu trúc thư mục.
- [ ] Step 1.2 — Khởi tạo Three.js, Canvas, camera và ánh sáng.
- [ ] Step 1.3 — Dựng blockout chánh điện, bàn Tam Bảo và 20 đệm ngồi.
- [ ] Step 1.4 — Nhân vật, movement, camera và collision.
- [ ] Step 1.5 — Interaction System và menu năm chức năng tại bàn Tam Bảo (placeholder).
- [ ] Step 1.6 — Hệ thống ngồi thiền và đứng dậy.
- [ ] Step 1.7 — Tích hợp model 3D, texture, animation và hoàn thiện hình ảnh.
- [ ] Step 1.8 — Kiểm thử và tối ưu hiệu năng.

**Tiêu chí hoàn thành Phase 1:** Nhân vật có thể di chuyển trong chánh điện, không xuyên qua vật cản, mở đúng menu tại bàn Tam Bảo, ngồi và đứng dậy tại bất kỳ đệm nào trong 20 chỗ. Chưa yêu cầu nghiệp vụ hoàn chỉnh, database hoặc multiplayer.

### Các phase tiếp theo

| Phase | Nội dung |
| --- | --- |
| 2 | Hoàn thiện nghiệp vụ rút quẻ, quyết định, công đức ảo, gõ mõ và thắp nhang. |
| 3 | Authentication, hồ sơ người dùng và lưu lịch sử hoạt động. |
| 4 | Multiplayer và đồng bộ trạng thái chỗ ngồi. |
| 5 | Sân chùa, bờ sông, phóng sinh cá và chim ảo. |
| 6 | Âm thanh, nhạc Phật, mobile controls và tối ưu trải nghiệm. |

## 6. Khởi chạy dự án (Getting Started)

Yêu cầu dự kiến: Node.js tương thích với phiên bản Next.js được chọn, npm và trình duyệt hỗ trợ WebGL.

Sau khi repository đã được khởi tạo và có `package.json`, cài đặt dependency và chạy môi trường phát triển:

```bash
npm install
npm run dev
```

Truy cập `http://localhost:3000/temple` sau khi route chánh điện được triển khai.

Các lệnh kiểm tra dự kiến (tùy theo scripts thực tế trong `package.json`):

```bash
npm run lint
npm run build
```

## 7. Nguyên tắc phát triển (Development Guidelines)

- Không viết toàn bộ thế giới 3D trong một component.
- Tách cấu hình tọa độ và kích thước khỏi logic nghiệp vụ.
- Ưu tiên asset GLB/glTF cho tượng Phật, nhân vật và kiến trúc phức tạp; dùng hình khối procedural chủ yếu cho blockout và placeholder.
- Không tự ý sử dụng asset, texture hoặc âm thanh chưa rõ giấy phép; ghi nhận nguồn tại `docs/asset-sources.md`.
- Tái sử dụng geometry/material, cân nhắc instancing cho vật thể lặp lại và giải phóng tài nguyên Three.js đúng vòng đời.
- Ưu tiên trải nghiệm di chuyển và tương tác ổn định trước khi hoàn thiện đồ họa.
- Không over-engineering, không triển khai chức năng ngoài phạm vi phase đang thực hiện.

### Quy trình làm việc với AI Coding Agent

1. Đọc README và kiểm tra source code hiện tại trước khi sửa.
2. Chỉ triển khai step đã được phê duyệt.
3. Báo cáo file đã tạo hoặc chỉnh sửa, chức năng hoàn thành, kết quả kiểm thử và vấn đề còn tồn tại.
4. Không đánh dấu hoàn thành khi chưa có kết quả kiểm chứng.
5. Dừng sau mỗi step để chủ dự án review trước khi tiếp tục.

## 8. License

Giấy phép mã nguồn chưa được quyết định. Asset bên thứ ba tuân theo giấy phép riêng của từng nguồn; không mặc định được phép phân phối lại cùng dự án.

---

**LotusVerse — A peaceful world, beyond reality.**
