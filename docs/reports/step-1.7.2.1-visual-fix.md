# LotusVerse — Step 1.7.2.1: Visual Fix & Optimization

**Trạng thái:** Fix màu/vùng giao mái đã kiểm tra trực quan trong browser từ góc cửa chính; kiểm thử logic và production build PASS.  
**Phạm vi:** Bỏ texture mái ngói, sửa giao tuyến mái/cửa và vùng soffit tối. Không triển khai Step 1.7.3.

## 1. Nguyên nhân đã xác định

### Mái và vùng giao phía trên cửa

Trong `MainHall.tsx`, hai mặt mái trước đây dốc ngược vào giữa (`rotation.z` lần lượt `-0.34` và `+0.34`). Với tâm mái `y=6.25`, mép trong hạ xuống khoảng `y=4.73`, tạo một valley ở giữa thay vì ridge. Mỗi mái rộng 9.1m, tâm đặt tại `x=±4.05`; sau khi tính phép chiếu do góc nghiêng, hai hộp giao nhau khoảng 0.49m theo X. Vùng giao thấp này nằm gần dải ngang tại `y=4.7` và khu vực đầu cửa, tạo khối chồng lấn và bóng dày tại điểm người dùng phản ánh.

Mặt hộp có normals do `BoxGeometry` của Three.js tạo sẵn; không thấy dấu hiệu normal bị đảo. Đây là lỗi hướng đặt/hình học giao nhau, không phải camera clipping. Hai mặt có độ dốc khác nhau nên không phải hai mặt phẳng lớn trùng nhau; giao thể tích và bóng đổ mới là vấn đề chính, kèm nguy cơ artifact ở các mặt đầu hộp.

Phần đầu hồi trước đây chưa khép khoảng trống giữa đỉnh tường cửa và đường mái. Đã thêm một `ShapeGeometry` render-only, hai mặt, khớp profile mái phía trước; không thêm collider.

### Mảng tối dưới trần tại lối vào

Screenshot sau khi đảo lại hướng mái cho thấy mặt dưới của hộp ngang rộng tại `y=4.25` vẫn rất tối: mesh này dùng wood-plank diffuse với tint nâu đậm `#87583d`, roughness cao và nằm dưới mái đang cast shadow. Phần hiển thị giống một mảng đen ở mép trần/cửa dù request map và material đã tải bình thường. Đã đổi riêng soffit/trần này sang material vữa ngà matte dùng chung với tường; vật liệu và texture gỗ trên cột/trim không đổi. Đây là nguyên nhân màu/material dưới vùng bóng, không phải lỗi loader hoặc cần tắt shadow.

`Lighting.tsx` được audit nhưng không sửa: vẫn chỉ có một directional light tạo bóng; không có bằng chứng cần thay bias, shadow map hoặc cường độ ánh sáng. Camera và clipping settings không đổi.

## 2. Cách xử lý

- Bỏ roof diffuse/roughness khỏi texture loader; mái dùng `MeshStandardMaterial` màu đỏ đất `#a64f36`, roughness `0.91`.
- Đảo pitch để hai mái nâng lên về giữa (`+0.34` bên trái, `-0.34` bên phải), tâm ridge khoảng `y=7.68`.
- Thu bề rộng mỗi mái từ 9.1m xuống 8.7m. Overlap projected ở ridge giảm từ khoảng 0.49m còn khoảng 0.11m; hai mặt dốc gặp nhau ở ridge, không còn valley thấp giao vào dải `y=4.7`.
- Thêm mảng đầu hồi tường màu vữa, nhìn được từ hai phía. Đây là hình học render-only; `hall.colliders` không đổi.
- Đổi material riêng hộp soffit ở `y=4.25` từ wood sang vữa ngà để loại vùng tối dưới bóng. Giữ nguyên material wood maps cho cột và trim.
- Giữ nguyên `Lighting.tsx`, camera, geometry collider và kích thước gameplay.

## 3. Texture đã loại bỏ và dung lượng

Hai file mái đã được tìm trong `src/`, `public/` và manifest trước khi xóa. Không còn runtime reference tới `clay_roof_tiles_*` hoặc `roofColor`/`roofRoughness`; hai dòng khỏi manifest hiện hành đã được gỡ. Báo cáo Step 1.7.2 ban đầu vẫn giữ tên file như lịch sử tải của bước đó.

| Trạng thái | Asset files | Tổng bytes |
|---|---|---:|
| Trước bước này | 2 wood maps + 2 roof maps | 2,094,314 |
| Đã xóa | Clay Roof Tiles diffuse 878,367 B + roughness 306,665 B | 1,185,032 |
| Hiện tại | `wood_planks_diff_1k.jpg` 609,525 B + `wood_planks_rough_1k.jpg` 299,757 B | **909,282** |

Dung lượng hiện tại khớp mức dự kiến. Hai texture gỗ giữ nguyên hash và license CC0; chi tiết manifest ở [docs/asset-sources.md](../asset-sources.md). Không phát sinh texture mới; tile floor vẫn là procedural `DataTexture`.

## 4. File thay đổi

- `src/game/materials/TempleMaterials.tsx` — loại roof maps, dùng material mái đỏ đất.
- `src/game/environment/MainHall.tsx` — pitch/width mái, đầu hồi render-only, soffit material sáng hơn.
- `docs/asset-sources.md` — gỡ hai roof maps và cập nhật tổng bytes hiện hành.
- `docs/reports/step-1.7.2.1-visual-fix.md` — báo cáo này.
- Xóa `public/assets/textures/clay_roof_tiles_diff_1k.jpg` (878,367 B).
- Xóa `public/assets/textures/clay_roof_tiles_rough_1k.jpg` (306,665 B).

`src/game/environment/Lighting.tsx` đã audit nhưng không cần thay đổi. Không sửa `hall.ts`, `seats.ts`, collider, spawn, interaction zone, Player/controller/camera, interaction hoặc seating.

## 5. Kiểm thử thực tế

| Kiểm tra | Kết quả | Chi tiết |
|---|---|---|
| Asset references | **PASS** | Không còn runtime reference cho hai texture mái; map/config roof đã loại khỏi material provider. |
| Dung lượng file | **PASS** | Tổng còn 909,282 bytes; Wood diffuse 609,525 B và roughness 299,757 B. |
| HTTP serving | **PASS** | `/temple` trả 200; hai texture gỗ trả 200/MIME `image/jpeg`; hai URL texture mái đã xóa trả 404 như dự kiến. |
| Visual check tại cửa chính | **PASS — một góc đã quan sát** | Reload trang và nhìn trực tiếp scene từ trước cửa vào chánh điện. Sau đổi soffit, trần trên cửa hiện màu vữa sáng; không còn mảng đen tại điểm giao trần/tường cửa được yêu cầu. Mái hiển thị đỏ đất không có texture. Ảnh đã quan sát trong browser nhưng không lưu thành file screenshot trong repo. |
| Texture gỗ và sàn | **PASS — quan sát** | Góc cửa cho thấy vật liệu cột gỗ và nền gạch vẫn hiển thị sau reload; file gỗ không bị thay/xóa. |
| `npm.cmd run lint` | **PASS** | Exit code 0. |
| `npm.cmd run typecheck` | **PASS** | `tsc --noEmit`, exit code 0. |
| `npm.cmd run test:seating` | **PASS** | 7/7 tests hiện có pass; bao gồm movement/delta, collision, interaction và seating. Không thay thế kiểm thử gameplay browser đầy đủ. |
| `npm.cmd run build` | **PASS** | Next.js 16.5.1 production build thành công; `/temple` prerendered. |
| Camera orbit/zoom, collision và interaction browser regression | **NOT_TESTED** | Chỉ quan sát góc cửa; test gameplay logic hiện có chạy qua unit tests. Các config/controller không bị sửa. |
| Console/DevTools error audit | **NOT_TESTED** | Không lấy được console logs trong lần kiểm tra này; không đánh dấu PASS. |

## 6. Hạn chế còn lại

- Visual check xác nhận vùng được phản ánh tại đầu cửa từ góc nhìn vào trong; chưa duyệt các góc sau bàn thờ hoặc từ ngoài sân.
- Không có file screenshot lưu trong workspace. Cửa sổ browser hiển thị scene sau reload, nhưng không export ảnh vào report.
- Draw calls, triangles và FPS không đo trong bước này.
- Browser gameplay regression đầy đủ chưa chạy lại; cấu hình gameplay và input/controller không đổi, unit tests 7/7 PASS.

**Kết luận:** Có bằng chứng trực quan từ góc cửa chính rằng mảng tối tại giao trần/tường đã được xử lý sau khi đổi vật liệu soffit. Fix geometry mái/đầu hồi được triển khai song song để loại valley và khoảng trống render; không sửa collider hay gameplay. Dừng tại Step 1.7.2.1.
