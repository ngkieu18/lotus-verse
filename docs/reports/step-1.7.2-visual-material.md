# LotusVerse — Step 1.7.2: Visual Material Pass

**Trạng thái:** Code và asset pass đã triển khai; nghiệm thu hình ảnh trong browser còn `NOT_TESTED` do renderer báo không hỗ trợ WebGL.  
**Phạm vi:** Chỉ vật liệu, texture, lighting và bỏ debug grid. Không thay kiến trúc hoặc gameplay.

## 1. Thay đổi

- Thêm `TempleMaterialProvider` dùng chung material và texture cho scene. Texture tải bất đồng bộ trong client Canvas; khi một texture lỗi, material tương ứng tiếp tục hiển thị bằng màu fallback và ghi warning.
- Thay sàn màu đơn bằng tile pattern terracotta procedural `DataTexture` 256×256, không tải thêm asset.
- Tường chuyển sang vữa ngà ấm; mái dùng clay tile map đỏ đất; cột, chân cột và các trim gỗ dùng cùng wood material màu nâu trầm.
- Đệm thiền dùng material màu đỏ son/nâu ấm, có biến thể màu cho trạng thái occupied; không đổi mesh layout hoặc dữ liệu seat.
- Cân ánh sáng ấm: ambient `0.68`, hemisphere `0.95`, một directional light tạo bóng `1.45`; shadow map vẫn 1024², thêm bias nhỏ. Không thêm bloom hoặc nguồn sáng đổ bóng thứ hai.
- Xóa `gridHelper` khỏi `MainHall`.

## 2. Asset và license

License được đối chiếu trên các trang asset chính thức: Poly Haven công bố mọi asset là CC0 và không yêu cầu attribution; tác giả hiển thị của cả hai texture là Amal Kumar. [Poly Haven License](https://polyhaven.com/license), [Clay Roof Tiles](https://polyhaven.com/a/clay_roof_tiles), [Wood Planks](https://polyhaven.com/a/wood_planks)

Chỉ tải các map JPEG 1K cần thiết: diffuse/base color và roughness. Không tải normal, displacement, EXR hoặc texture 2K–8K.

| File | Map | Bytes | MD5 |
|---|---|---:|---|
| `public/assets/textures/clay_roof_tiles_diff_1k.jpg` | Clay Roof Tiles diffuse, 1K | 878,367 | `d862ac9932b09b0918b5971ddb77099c` |
| `public/assets/textures/clay_roof_tiles_rough_1k.jpg` | Clay Roof Tiles roughness, 1K | 306,665 | `a5881067d2ba78e439f4782b1f6045bd` |
| `public/assets/textures/wood_planks_diff_1k.jpg` | Wood Planks diffuse, 1K | 609,525 | `922505c35c2d0dc6a44da7ac77757134` |
| `public/assets/textures/wood_planks_rough_1k.jpg` | Wood Planks roughness, 1K | 299,757 | `69c9313315808cc9d858a648c2335fec` |

**Tổng texture tải về:** 2,094,314 bytes (2.09 MB decimal / 1.997 MiB). Tải asset dưới ngưỡng 12 MB đề xuất trong audit. Dung lượng này chỉ tính texture của scene, không phải tổng lượng tải lần đầu gồm JS/CSS.

Nguồn, creator, license, resolution, bytes và hash đã ghi trong [docs/asset-sources.md](../asset-sources.md).

## 3. File thay đổi

- `src/game/materials/TempleMaterials.tsx` — material dùng chung, texture loading/fallback và sàn tile procedural.
- `src/game/environment/MainHall.tsx` — áp dụng material cho sàn, tường, mái, cột; bỏ grid helper.
- `src/game/environment/Lighting.tsx` — cân nhiệt độ/mức sáng, giữ đúng một nguồn shadow.
- `src/game/entities/MeditationSeat.tsx` — dùng chung màu/material cho đệm thiền.
- `src/game/scenes/MainHallScene.tsx` — bọc scene bằng provider vật liệu.
- `public/assets/textures/clay_roof_tiles_diff_1k.jpg`
- `public/assets/textures/clay_roof_tiles_rough_1k.jpg`
- `public/assets/textures/wood_planks_diff_1k.jpg`
- `public/assets/textures/wood_planks_rough_1k.jpg`
- `docs/asset-sources.md` — manifest nguồn/license và thông tin file thực tế.
- `docs/reports/step-1.7.2-visual-material.md` — báo cáo này.

Không sửa `hall.ts`, `seats.ts`, Player, movement, camera, collision, interaction, seating hoặc Canvas. Các tọa độ, ID, collider và vùng tương tác giữ nguyên theo source.

## 4. Kết quả kiểm thử thực tế

| Kiểm tra | Kết quả | Bằng chứng / giới hạn |
|---|---|---|
| `npm.cmd run lint` | **PASS** | ESLint exit code 0. |
| `npm.cmd run typecheck` | **PASS** | `tsc --noEmit` exit code 0. |
| `npm.cmd test:seating` | **PASS** | 7/7 test hiện có pass: movement/delta/diagonal, spawn/collision, interaction, seat count/claim/nearest/stand. Đây là unit test, không thay browser regression. |
| `npm.cmd run build` | **PASS** | Next.js 16.5.1 production build thành công; `/temple` prerendered. |
| Local route và asset HTTP | **PASS** | `http://localhost:3000/temple` trả 200; cả 4 texture trả 200 với MIME `image/jpeg` và byte count khớp file. |
| WebGL/browser render | **NOT_TESTED** | Chrome hiển thị fallback “Trình duyệt này không hỗ trợ WebGL” trước khi có thể thấy scene. Kiểm tra tiếp `chrome://gpu` bị dừng bằng Escape; không tiếp tục điều khiển browser. |
| Screenshot before/after từ cửa, giữa hall, trước altar | **NOT_TESTED** | Không có frame chánh điện để chụp vì WebGL fallback. Không đính kèm ảnh giả hoặc ảnh texture thay cho screenshot scene. |
| Browser console / lỗi texture tại runtime | **NOT_TESTED** | Không đọc được DevTools console do browser WebGL không hoạt động và giao diện automation đã dừng. Static HTTP kiểm tra thành công; log dev server cuối có compile thành công nhưng không đại diện browser console. |
| Draw calls / triangles / FPS | **NOT_TESTED** | Cần render WebGL để đo. Asset payload đo được là 2,094,314 bytes; tổng page first-load transfer chưa đo. |
| Browser gameplay regression | **NOT_TESTED** | Unit tests hiện có PASS; chưa kiểm thử trực tiếp WASD, collision, camera, altar/menu và seat flows trong trình duyệt ở lượt này. |

## 5. Hạn chế còn lại

- Chưa thể xác nhận kết quả màu, độ tối/chói, seam/tiling, bóng đổ hoặc góc nhìn thực tế vì browser không khởi tạo WebGL. Texture nguồn Clay Roof Tiles và Wood Planks có mức weathering khá rõ; đã tint bằng màu material và roughness, nhưng cần người dùng xem scene thật trước khi duyệt mỹ thuật.
- Roughness map là map ngoài duy nhất ngoài diffuse; không dùng normal/displacement nhằm giữ phong cách gọn và giảm tải.
- Floor tile và cushion vẫn là stylized material/texture procedural/màu, không phải asset ảnh ngoài.
- Chưa có số đo draw calls, triangles, FPS hay full first-load payload.
- Chưa có screenshot yêu cầu. Khi kiểm thử lại, cần bật WebGL/hardware acceleration hoặc dùng thiết bị/browser hỗ trợ WebGL, sau đó chụp ba góc: từ cửa chính, trung tâm hall, trước bàn Tam Bảo.

**Kết luận bước:** Material pass đã có thể kiểm tra bằng lint/typecheck/unit tests/build và HTTP asset serving; chất lượng hình ảnh cuối cùng chưa đủ điều kiện đánh dấu PASS cho đến khi scene được xem trong browser có WebGL. Không triển khai Step 1.7.3 trong báo cáo này.
