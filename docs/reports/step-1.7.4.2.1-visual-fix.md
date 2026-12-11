# LotusVerse — Step 1.7.4.2.1: Visual & Collision Fix

**Cập nhật:** 2026-12-10  
**Phạm vi bản cập nhật:** Tượng Phật cao 3.4 m, bàn/collider altar mở rộng, sửa bóng đen trên lối đi và giữ toàn bộ cột đã gỡ. Chưa triển khai Step 1.7.4.3.

## 1. Tượng Phật và bệ

- GLB hiện có được giữ nguyên; không tải asset hay dependency mới.
- Model local-front hướng +Z ở yaw 0°, giữ cấu hình `rotationY: 0` để nhìn về phía người hành lễ/cửa.
- Tính scale từ bounding box GLB thật: kích thước nguồn **1.867745 × 1.918123 × 1.634725 m** (X/Y/Z). Scale đồng nhất là **1.772566×**, tạo kích thước render **3.310701 × 3.400000 × 2.897658 m**. Đáy nằm trên mặt bàn tại Y=1.28 m; đỉnh tượng ở Y=4.68 m. Đây là gấp đôi chiều cao placeholder nhân vật 1.7 m.
- Giới hạn footprint tối đa đặt 3.5 × 3.1 m. Mặt bàn 7.5 × 3.8 m bao đủ footprint: tượng nằm trong khoảng Z≈−10.329…−7.431 m, bàn trong khoảng Z=−10.6…−6.8 m. Không chạm tường sau (mặt trong khoảng Z≈−11.65 m).
- Model GLB đã có bệ đá bát giác. Không thêm bệ sen hoặc platform thứ hai; bệ tích hợp được đặt trực tiếp lên mặt bàn mở rộng.
- Toàn bộ mesh của tượng dùng một `MeshStandardMaterial` màu đồng nâu trầm `#704b2e`, `metalness=0.78`, `roughness=0.5`. Vật liệu không gắn map; không thêm texture ngoài. Các texture nhúng trong GLB vẫn nằm trong file tải, nhưng không dùng cho vật liệu render.

## 2. Bàn, collider và interaction

- Giữ tâm altar `[0, 0, -8.7]`, chiều rộng 8 m và cao 1.15 m; tăng sâu từ **1.8 lên 4 m** để có bệ đỡ/statue lớn.
- Collider altar đồng bộ thành tâm `[0, 0.58, -8.7]`, kích thước **8 × 1.15 × 4 m**. Collider tường và cửa không đổi.
- Mặt bàn giữ rộng 7.5 m, đổi sâu từ 1.45 lên **3.8 m**, tâm `[0, 1.2, -8.7]`. Chân, yếm và thanh giằng lấy nửa chiều sâu từ cùng config `hall.altar`.
- Placeholder sáu vật phẩm vẫn thuộc cùng bàn, được đưa thành hàng phía trước tượng (Z≈−7.05 m) để không chồng lấn footprint tượng. Không tạo interaction riêng.
- Vùng interaction được chuyển ra khu tiếp cận trước bàn: tâm `[0, 0, -5.45]`, kích thước **8 × 2.2 × 2.4 m**. Từ điểm đứng trống Z=−6.35 m, người chơi vẫn nằm trong zone và range; collider bàn chấm dứt tại Z=−6.7 m. Test xác nhận 20 chỗ ngồi vẫn không giao với collider altar mới.

## 3. Nguyên nhân và xử lý block đen

### Bằng chứng từ source audit

- Không có mesh box/material đen đặt giữa lối đi trong scene. Các mesh thật trên đường giữa là sàn `HallWalls.tsx`; sàn chỉ nhận bóng và material gạch của nó dùng các màu nâu, không dùng đen.
- Nhân vật đi xuyên qua vùng này và không có collider tương ứng, nên block không phải vật cản gameplay.
- Hai mặt mái lớn được tạo bằng `BufferGeometry` trong `HallRoof.tsx` và trước đây đều `castShadow`; mặt sàn trong `HallWalls.tsx` nhận bóng. Đây là nguồn khớp nhất với mảng chữ nhật tối không va chạm quan sát được.

### Sửa đổi

- Tắt `castShadow` riêng trên hai mặt mái liên tục; giữ nguyên hình học, màu/vật liệu và `receiveShadow`. Các bóng cục bộ khác vẫn hoạt động. Không thêm collider hoặc vật che.
- Không thấy gridHelper/debug mesh hoặc placeholder đen nào trong lối đi khi tìm toàn bộ scene. Mesh nhân vật mắt tối đi theo nhân vật; không phải khối tĩnh trên sàn. Các InstancedMesh không có instance zero/default ngoài số item được cấu hình.

**Giới hạn xác nhận:** WebGL không khởi tạo được trong browser automation hiện có, nên việc mảng đen biến mất trên ảnh scene mới là **NOT_TESTED**. Kết luận nguyên nhân trên dựa trên đường render và shadow receiver/caster trong source; cần nghiệm thu trực quan trên browser WebGL.

## 4. Cột và phần còn lại của kiến trúc

- Không có cột/chân/đầu cột hoặc collider `column-*`; component `HallColumns.tsx` vẫn đã xóa từ lần cập nhật trước và `MainHall.tsx` không import nó.
- Xà ngang giữ nguyên số lượng/tiết diện và tựa trên đỉnh tường; các mesh mái, tường, trần, cửa và nền khác không đổi trong cập nhật này.
- `hall.colliders` chỉ mở rộng collider altar; collider tường và cửa giữ nguyên.
- Giữ nguyên 20 seat ID/vị trí, movement, camera controller, interaction system, menu năm chức năng và seating logic.

## 5. File thay đổi

- `src/game/config/altar.ts` — target height, footprint, màu/metalness/roughness và vị trí placeholder vật phẩm.
- `src/game/config/hall.ts` — chiều sâu altar, collider đồng bộ và interaction zone phía trước.
- `src/game/entities/BuddhaStatue.tsx` — scale từ bounds, material đồng cổ không map.
- `src/game/environment/AltarTable.tsx` — tabletop/khung bàn lấy chiều sâu mới từ config; viền căn theo mép mặt bàn.
- `src/game/environment/HallRoof.tsx` — tắt shadow casting trên hai mặt mái lớn để tránh block shadow trên đường.
- `tests/gameplay.test.mjs` — kiểm tra collider/interaction mới, khoảng tiếp cận và 20 seat.
- `tests/altar-asset.test.mjs` — kiểm tra file GLB, scale 3.4 m, hướng và footprint giới hạn.
- `docs/reports/step-1.7.4.2.1-visual-fix.md` — báo cáo cập nhật này.

Không đổi asset, texture bên ngoài, dependency, player, camera, movement hoặc hệ thống interaction/seating.

## 6. Kiểm thử

| Kiểm tra | Trạng thái | Kết quả |
|---|---|---|
| Scale tượng 3.4 m, đồng nhất và trong footprint bàn | **PASS (GLB/config unit)** | 3.3107 × 3.4000 × 2.8977 m; test xác nhận giới hạn footprint và targetHeight. |
| Material Antique Bronze | **PASS (source/typecheck)** | `#704b2e`, metalness 0.78, roughness 0.5; không gắn texture map. Render màu trực quan **NOT_TESTED**. |
| Mặt tượng nhìn +Z | **PASS (config)** | Yaw 0 theo orienting trực quan đã được người dùng xác nhận ở vòng trước; scene mới sau scale **NOT_TESTED**. |
| Bệ không vượt mặt bàn / không xuyên tường | **PASS (bounds/config)** | GLB bounds nằm trong mặt bàn sâu 3.8 m và cách tường sau; chưa xác nhận render bằng mắt. |
| Collider altar và vùng tương tác mới | **PASS (unit)** | Collider 8 × 1.15 × 4 m; điểm tiếp cận phía trước nằm ngoài collider và tương tác được. |
| Seat | **PASS (unit)** | Đủ 20 vị trí, không seat nào chạm collider altar mở rộng. |
| Không còn collider cột và đường cũ | **PASS (unit)** | Test trước đó vẫn xác nhận không còn collider `column-*`, và movement đi qua các tọa độ cũ không bị altar chiếm. |
| Black block biến mất trong scene | **NOT_TESTED** | Tắt nguồn shadow chính được xác định bằng source audit; chưa có browser WebGL để kiểm tra ảnh sau sửa. |
| Movement/collision/interaction/seating | **PASS (unit)** | `npm.cmd run test:seating`: 10/10 tests. |
| GLB integrity/scale | **PASS (unit)** | `tests/altar-asset.test.mjs`: 1/1 test. |
| Lint | **PASS** | `npm.cmd run lint`. |
| TypeScript | **PASS** | `npm.cmd run typecheck`. |
| Production build | **PASS** | `npm.cmd run build`; route `/temple` được tạo. |
| Screenshot, browser console, FPS/draw calls | **NOT_TESTED** | Không có WebGL context trong browser automation. |

## 7. Hạn chế và nghiệm thu

- Cần xác nhận trực quan trên browser có WebGL: hướng mặt tượng, chất liệu đồng dưới ánh sáng scene, bệ/mặt bàn, và mảng đen trên lối đi.
- Tượng cao 3.4 m, đỉnh ở 4.68 m. Không có collider cho tượng/bệ render; va chạm gameplay vẫn dùng collider altar AABB đã đồng bộ.
- Mười hai cột vẫn không được render; không thêm cột thay thế.
- Chỉ thực hiện yêu cầu Step 1.7.4.2.1. Chưa triển khai Step 1.7.4.3.
