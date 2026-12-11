# LotusVerse — Step 1.7.1: 3D Asset Audit & Visual Direction

**Ngày audit:** 2026-12-10  
**Phạm vi:** Chỉ đọc source và tra cứu nguồn asset. Không sửa source code, không tạo asset folder, không tải hoặc tích hợp tài sản bên thứ ba.  
**Trạng thái:** Đề xuất để chủ dự án lựa chọn; chưa có asset nào được phê duyệt để dùng trong sản phẩm.

## 1. Tóm tắt

Source hiện tại là blockout hình học cơ bản, khớp hướng kiến trúc trong README: giữ tọa độ/gameplay trong `game/config`, dùng GLB/glTF cho vật thể phức tạp, và không sử dụng tài sản không rõ giấy phép. Repo chưa có thư mục `public/` và chưa có model, texture hay audio bên ngoài.

Hướng đề xuất là **stylized 3D bán thủ công**: silhouette kiến trúc Việt Nam được làm bằng module gọn, màu vật liệu ấm và có kiểm soát; texture PBR chỉ làm lớp bề mặt nhẹ, giảm độ chân thực quét ảnh. Ưu tiên tạo hoặc đặt làm bộ kiến trúc và vật thờ riêng để giữ đúng đặc trưng chùa Việt, thay vì ghép nguyên một ngôi chùa không rõ xuất xứ.

## 2. Hiện trạng đồ họa trong source

| Thành phần | Hiện trạng quan sát được | Phân loại / đề xuất |
|---|---|---|
| Chánh điện | `MainHall.tsx`: sàn hộp 16×0.3×24m, tường hộp, mái hai mặt bằng hộp nghiêng, 12 cột ghép từ hộp; cửa trước là khoảng trống 4m, chưa có cánh cửa. | **Giữ procedural** cho collider-aligned wall/column/floor; nâng silhouette mái, đầu hồi, hiên và khung cửa bằng một bộ module GLB gọn hoặc geometry đơn giản có tái sử dụng. Không thay bằng model nguyên căn trước khi kiểm tra scale/cửa. |
| Nền gạch | Một box màu nâu xám và `gridHelper`; không có gạch hoặc texture. | **Cải thiện material/texture**: tile/brick pattern lặp ở 1K–2K, màu dịu và độ tương phản thấp; có thể tạo tile mesh/module nhỏ nếu cần đường ron thật. |
| Tường | Ba tường và hai đoạn tường trước là box màu vữa; chưa có cửa, khung, panel hay texture. | **Giữ procedural collider**, cải thiện material vữa/đỏ son/wood panels; phần trang trí nên là ít module dùng lại. |
| Mái | Hai mặt phẳng dày dạng box xoay, không có ngói, diềm, đòn tay hoặc đầu mái cong. | **Model riêng bằng Blender** cho một bộ mái module (mặt mái, diềm, bờ nóc, đầu hồi), GLB tối ưu. Giữ collider gameplay độc lập; không lợp bằng hàng trăm mesh ngói rời. |
| Cột | 12 thân cột hộp, chân và đầu cột là hộp; vị trí hình học trùng cấu hình collider gần đúng. | **Giữ procedural hoặc thay bằng module GLB lặp lại** có pivot/scale chuẩn. Mesh render phải tách collider trong `hall.ts`. |
| Cửa | Khoảng mở trước nhà 4m tạo bởi hai đoạn tường; chưa có cánh/khung cửa. | **Model riêng dạng module** cho khung/cánh; giữ khoảng mở thông ra sân và ranh giới di chuyển/collider đã duyệt. |
| Bàn Tam Bảo | Mặt và chân bàn là box; collider altar đã định nghĩa trong `hall.ts`. | **Model riêng bằng Blender hoặc GLB có license phù hợp**. Render model không được thay đổi `hall.altar`, interaction zone hay collider nếu chưa duyệt. |
| Tượng Phật | Một sphere và một box tạo thân/đầu placeholder, không phải tượng có thể nhận diện. | **Thay bằng GLB điêu khắc stylized phù hợp**; nguồn phù hợp văn hóa và license chưa được xác nhận hoàn toàn (xem mục 4). Ưu tiên đặt làm/tự điêu khắc trong Blender sau khi duyệt mẫu tạo hình. |
| Lư hương, hoa sen, đèn, mõ, ống rút quẻ, thùng công đức | `Altar.tsx` có sáu khối hộp màu làm cụm vật phẩm; không có tên/mesh phân biệt để xác nhận khối nào là vật nào. | **Tạo hoặc tìm bộ prop GLB nhỏ có cùng phong cách**. Chưa tìm được bộ đầy đủ, đồng nhất và có license đã xác minh cho cả sáu. Không suy diễn danh tính placeholder hiện tại. |
| Nhân vật | `Player.tsx`: capsule, sphere đầu và mắt đơn giản; tư thế ngồi cũng là capsule/sphere. | **Thay render model bằng GLB stylized rigged** khi được duyệt; giữ nguyên actor root, height ~1.7m, vị trí spawn, camera, controller và collision. Tư thế/animation tích hợp ở bước riêng sau khi xác minh rig/license. |
| 20 đệm thiền | `MeditationSeat.tsx`: mỗi đệm gồm hai cylinder; layout sinh từ `seats.ts`/`hall.ts` cho 20 ID/vị trí ổn định. | **Giữ procedural/instanced geometry** và tọa độ hiện có; nâng chất liệu vải bằng palette hoặc một texture tile. Không thay đổi config, vị trí ngồi hoặc interaction range. |
| Vật liệu/texture | `meshStandardMaterial` màu đơn, roughness theo object; chưa có texture maps hoặc asset directory. | Dùng 1–2 bộ material được duyệt, giới hạn map set; cân nhắc hand-painted/vertex color và điều chỉnh màu/roughness để giữ chất stylized. |
| Ánh sáng/bóng | `Lighting.tsx`: ambient + hemisphere + directional, shadow map 1024². Một directional light cast shadow. | **Giữ cấu trúc nhẹ**, cân chỉnh exposure/contrast sau khi có material; chỉ một nguồn bóng chính. Kiểm tra vùng tối trong nội thất và chi phí shadow khi có nhiều avatar. |

**Gameplay cần bảo toàn:** `hall.ts` hiện giữ dimensions 16×24m, chiều cao mục tiêu 8m, spawn `(0,0,9.5)` nhìn `-Z`, altar `(0,0,-8.7)` kích thước 8×1.8m, interaction zone tâm `(0,0,-6.3)` kích thước 8×2.2×3.2m, và collider tường/cột/bàn. 20 chỗ lấy vị trí từ `hall.seatRows`/`hall.seatColumns` qua `seats.ts`. Đây là mốc khóa; mọi model visual phải scale/fit quanh dữ liệu này.

## 3. Định hướng phong cách

- **Hình khối:** mái ngói nhiều lớp, đầu mái/diềm cong vừa phải, hiên và nhịp cột rõ; tránh silhouette pagoda Trung Hoa hoặc đền Nepal không phù hợp bối cảnh.
- **Bảng màu:** gỗ nâu trầm, ngói đỏ đất, vữa ngà ấm, điểm son và vàng đồng tiết chế; hạn chế bloom/gloss mạnh.
- **Chất liệu:** roughness tương đối cao, texture lớn vừa phải, ít noise và không photogrammetry dày đặc. Ưu tiên albedo đã giảm bão hòa; normal/displacement chỉ dùng khi nhìn thấy lợi ích rõ.
- **Tạo hình:** 3D stylized, cạnh bevel nhỏ ở hero props, mức chi tiết tập trung vào mái, bàn thờ và tượng; các cấu kiện lặp dùng chung mesh/material.
- **Tôn trọng tính biểu tượng:** tượng và vật thờ cần được chọn qua preview trước; không dùng bản AI/scan không rõ nguồn gốc hoặc hình thái không phù hợp nghi lễ Việt Nam.
- **Camera/gameplay:** asset đặt trong cùng Canvas hiện tại; không thay player root hay hình học collider bằng mesh trang trí.

## 4. Nguồn asset đã tra cứu

Preview dưới đây là trang model/material gốc có viewer hoặc ảnh preview của nhà cung cấp. Các model không tải xuống; dung lượng ghi `NOT_VERIFIED` nếu trang không công bố rõ. License cần được kiểm tra lại trên đúng file/tải xuống vào ngày tích hợp.

| Asset / nguồn | Preview và URL | License / định dạng / thông tin kỹ thuật | Mức độ phù hợp, khuyến nghị |
|---|---|---|---|
| **Universal Base Characters — Quaternius** | [Trang pack và preview](https://quaternius.com/packs/universalbasecharacters.html) | Trang công bố CC0; FBX và glTF; 6 mẫu tổng thể, humanoid rig, trung bình ~13k triangles/model. Dung lượng GLB/GLTF riêng: `NOT_VERIFIED`. Trang nói có phần kit miễn phí và tùy chọn paid; cần xác nhận chính xác file nào nằm trong phần miễn phí trước dùng. | **Đề xuất có điều kiện cho avatar prototype**: topology/rig phù hợp game. Hình dáng là nhân vật generic, không phải tu sĩ Việt; cần duyệt tạo hình, quần áo, palette và licensing snapshot của file thực tế. Không thay player gameplay root. |
| **Clay Roof Tiles — Poly Haven** | [Trang texture và preview](https://polyhaven.com/a/clay_roof_tiles) | CC0 theo trang license; ZIP maps PBR, có GLTF/Blend/MaterialX; trang hiển thị gói tải 62.67 MB và 1K/2K/4K/8K tùy chọn. Triangle count không áp dụng. Kích thước gói ở từng resolution: `NOT_VERIFIED`. | **Đề xuất làm nguồn thử vật liệu mái** sau stylization/color grade. Texture PBR hiện tả bề mặt weathered, có thể quá photorealistic; dùng 1K/2K và map tối thiểu. |
| **Wood Planks — Poly Haven** | [Trang texture và preview](https://polyhaven.com/a/wood_planks) | CC0 theo trang asset/license; bộ PBR có 1K–8K; trang nêu gói 69.89 MB (mức chọn trong trang có thể ảnh hưởng); triangles không áp dụng. | **Đề xuất có điều kiện cho sàn/gỗ** nếu preview giảm saturation và tiling không lộ. Gói độ phân giải cao lớn; không đưa nguyên gói 8K vào first load. |
| **Wooden Table 02 — Poly Haven** | [Trang model và preview](https://polyhaven.com/a/wooden_table_02) | CC0; glTF/GLB option; 196 tris; rộng 1.1m; gói được hiển thị 23.8 MB ở lựa chọn 4K; dung lượng GLB sau khi chỉ lấy mesh/tối ưu: `NOT_VERIFIED`. | **Không đề xuất làm bàn Tam Bảo**: là bàn ăn thông thường, hình thức/tỷ lệ không hợp; có thể tham khảo topology đơn giản nhưng chưa có lý do đưa vào game. |
| **Buddha — lnio / Sketchfab** | [Model viewer, preview và license](https://sketchfab.com/3d-models/buddha-c343b8b355994f49a53f14196122631e) | Trang ghi CC Attribution; 26.4k triangles, 13.2k vertices; scan/photogrammetry theo trang. Tải GLB/texture package, dung lượng, nguồn gốc cụ thể của file: `NOT_VERIFIED` cho đến khi xem trang download/file license. | **Giữ ở trạng thái chờ duyệt, không chọn làm bản final**: mức polygon có thể dùng sau tối ưu, nhưng scan nhìn thiên hiện thực và không xác nhận được phong cách Việt/stylized. Nếu dùng cần lưu attribution bắt buộc và xem preview cùng người duyệt. |
| **Vietnamese Buddhist Temple — noahm1216 / Sketchfab** | [Trang model và preview](https://sketchfab.com/3d-models/vietnamese-buddhist-temple-563f424b001b41a8b7f7ce67763df259) | Trang mô tả low-poly representation của temple Bắc Việt Nam; 8.3k tris, 4.5k vertices, một texture sheet, UV overlap. Không hiện license hoặc nút download trong trang được tra cứu: **`NOT_VERIFIED`**. Định dạng/dung lượng: `NOT_VERIFIED`. | **Chỉ tham khảo hình khối**, không tải/ghép vào sản phẩm đến khi xác minh license, quyền tải và preview chi tiết. Có thể hữu ích để trao đổi visual direction nhưng chưa đủ điều kiện dùng. |

### Danh sách đề xuất để người dùng lựa chọn

1. **Duyệt thử một texture roof tile CC0 ở 1K/2K** từ Poly Haven để làm mẫu đánh giá chất liệu; không tải trong bước này.
2. **Duyệt thử texture gỗ CC0** từ Poly Haven sau khi xem preview; dùng tối đa vài map ở 1K/2K và giảm saturation.
3. **Cân nhắc Quaternius** chỉ cho placeholder/rigged avatar nếu file thuộc phần được tải miễn phí và ngoại hình được duyệt; bản nhân vật cuối nên có trang phục/phong cách nhất quán.
4. **Chưa chọn tượng Phật, bàn thờ, bộ nghi khí hay kiến trúc ngoài** từ các trang hiện có. Cần brief tạo hình, artist commission, hoặc tiếp tục tìm asset CC phù hợp rồi trình preview/license.

### Asset chưa tìm được nguồn dùng phù hợp

- Tượng Phật stylized có license/nguồn rõ, hình thức hợp không gian chùa Việt và geometry/texture budget phù hợp.
- Bộ bàn Tam Bảo và sáu vật thờ (lư hương, hoa sen, đèn, mõ, ống rút quẻ, thùng công đức) đồng nhất về phong cách, có GLB và license rõ.
- Bộ kiến trúc chánh điện Việt Nam module hóa, tương thích footprint 16×24m/cửa 4m, pivot/scale rõ và có quyền dùng thương mại/web.
- Nhân vật stylized mặc trang phục phù hợp với rig/license rõ. Quaternius có rig/game-ready nhưng không giải quyết được thiết kế đặc thù này.
- Texture sạch, tileable, stylized cho nền gạch và vữa. Nguồn Poly Haven CC0 nhưng các texture xem được có xu hướng PBR/weathered hiện thực, cần kiểm thử hình ảnh.

Không dùng model có license không hiển thị, không rõ quyền sử dụng lại, hoặc điều khoản chỉ cho non-commercial nếu mục tiêu phát hành chưa được xác định.

## 5. Tổ chức và quản lý asset

Đề xuất tạo thư mục **khi asset đầu tiên được duyệt**, tránh tạo thư mục rỗng:

```text
public/assets/
  models/
    architecture/
    altar/
    characters/
    furniture/
    decorations/
  textures/
  audio/
```

Giữ `audio/` đến khi bước âm thanh được duyệt; không cần tạo sẵn. Đề xuất manifest dạng Markdown tại `docs/asset-sources.md` (đã được README nêu là nơi ghi nguồn). Mỗi dòng gồm:

| Trường manifest | Nội dung |
|---|---|
| `id`, `file`, `category` | ID ổn định, đường dẫn tương đối, loại asset |
| `sourceUrl`, `creator`, `license`, `licenseUrl`, `attribution` | Nguồn gốc và nghĩa vụ giấy phép |
| `format`, `downloadedAt`, `sourceRevision` | Định dạng, ngày lấy, mã phiên bản/hash hoặc ghi chú nguồn |
| `dimensionsM`, `scale`, `rotation`, `origin/pivot` | Scale chuẩn theo mét; chỉnh vị trí/quay để đặt trong scene |
| `triangles`, `materials`, `textureMaps`, `textureResolution` | Chi phí render và texture |
| `fileBytes`, `compressedBytes`, `optimization` | Kích thước thực tế trong repo và sau nén |
| `gameplayBinding` | Liên kết collider/ID gameplay, hoặc `visual-only` |
| `approval` | `proposed`, `approved`, `rejected`, `NOT_VERIFIED` |

Quy ước: 1 world unit = 1m; Y là chiều cao, X/Z là mặt đất; model hiển thị đặt dưới root transform riêng, collider vẫn đến từ config/system hiện tại. Asset GLB cần kiểm tra transform, normals, texture color space, alpha, pivot và scale trước khi merge. Đóng gói texture ở resolution thực sự dùng; không giữ file gốc 8K chỉ để tiện chỉnh sửa trong `public/`.

## 6. Ngân sách hiệu năng đề xuất

Đây là **ngưỡng mục tiêu khởi đầu để benchmark**, không phải kết quả đo hiện tại hay cam kết trên mọi thiết bị. Cần profile build production trên máy tham chiếu trước khi chốt.

| Chỉ số | Mục tiêu đề xuất cho chánh điện |
|---|---|
| Visible triangles | Nền/kiến trúc/vật thờ ≤100k; với avatar người chơi và khách nhìn thấy ≤150k mục tiêu. Dùng LOD/ẩn bề mặt khuất nếu vượt. |
| Draw calls | ≤100 ở desktop mục tiêu, hard review threshold 150; ≤75–100 trên mobile mục tiêu. Gộp mesh tĩnh, share material và instancing các cột/đệm lặp. |
| Texture resolution | 1K cho phần lớn props/tileable maps; tối đa 2K cho hero texture/đối tượng nhìn gần; không dùng 4K/8K runtime ở MVP. Dùng atlas khi nhiều props nhỏ cùng vật liệu. |
| Texture memory | Cố giữ tổng texture GPU resident trong scene khoảng ≤128 MB trên desktop và ≤64 MB trên mobile tầm trung; profile sau mipmap/format thực tế. |
| Model bytes | Mục tiêu <1 MB cho prop nhỏ, <2–3 MB cho tượng/avatar mỗi model đã nén; kiến trúc GLB theo cụm/module, cố dưới 4 MB cho cụm chính. Đây là budget kiểm soát tải, không phải mức đo hiện tại. |
| First-load asset payload | ≤12 MB compressed cho model + texture cần để vào chánh điện; tổng initial transfer trang mục tiêu ≤15 MB, không tính cache đã có. Tải các chi tiết phụ sau khi scene vào ổn định. |
| Frame rate | 60 FPS mục tiêu ở desktop 1080p; tối thiểu 30 FPS trên thiết bị mobile tham chiếu 720p. Báo cáo frame time và GPU/CPU bottleneck thay vì chỉ FPS trung bình. |
| Shadow | Một directional shadow caster; shadow map 1024² trước, tối đa 2048² nếu benchmark chứng minh cần. Tránh từng avatar cast shadow toàn cảnh. |

Texture asset tải từ trang ở độ phân giải 8K có thể nặng hàng chục MB; không lấy con số package 8K làm payload game. Mỗi file tối ưu cuối phải được đo trong manifest sau khi chọn map/resolution/format. Kỹ thuật nén geometry/texture chưa được chọn thành dependency runtime; ưu tiên tối ưu export offline và kiểm tra tương thích loader hiện có.

## 7. Nhiều người chơi trong chánh điện (đề xuất cho tương lai)

- Dùng chung một Canvas, scene geometry, material và texture; avatar lặp dùng chung GLB/material. Không tạo một scene/canvas cho từng người.
- Bắt đầu với mục tiêu hiển thị khoảng **8–12 avatar từ xa cùng lúc** trong hall; số thực tế phải benchmark. Avatar cục bộ giữ mức chi tiết cao nhất, avatar xa giảm LOD/animation/update rate hoặc ẩn chi tiết nhỏ.
- Tắt/đơn giản shadow cho avatar không ở gần camera; tránh mỗi người chơi thêm lights hoặc material variants.
- Giới hạn chi tiết avatar ở khoảng 5–10k triangles/model cho multiplayer target; dùng chung atlas/material và rig/clip khi license cho phép.
- Culling dựa trên frustum và khoảng cách; giới hạn update animation/transform đối với người ngoài vùng nhìn gần. Network interpolation/server authority là trách nhiệm bước multiplayer riêng, không triển khai ở asset step này.
- Collision vẫn dùng collider tối giản hiện có, không dùng mesh render chi tiết. Seat ownership/ID không thay đổi do việc thay render.

## 8. Kế hoạch Step 1.7.2–1.7.7 và nghiệm thu

Thứ tự dưới đây là đề xuất; mỗi giai đoạn cần được duyệt trước khi thực hiện. Chỉ thay asset sau khi có lựa chọn và license được xác nhận.

| Step | Phạm vi dự kiến | Tiêu chí nghiệm thu |
|---|---|---|
| **1.7.2 — Visual material pass** | Chốt palette, ánh sáng, vật liệu và tối đa vài texture tileable được duyệt cho nền, vữa, gỗ, ngói. | Cùng một phong cách, màu/độ sáng đọc được; texture không lộ seam/tiling quá mức; tải GPU/first-load nằm trong budget; không đổi config gameplay. |
| **1.7.3 — Hall architecture assets** | Tạo/tích hợp module mái, diềm, đầu hồi, hiên, cột và khung cửa theo footprint hiện tại. | Kích thước khớp 16×24×8m mục tiêu; cửa 4m thông ra sân; tường/cột/collider/spawn/20 seat giữ nguyên; chụp góc quan sát scene; test movement/camera/collision. |
| **1.7.4 — Altar and ritual props** | Chọn/tạo tượng, bàn Tam Bảo, lư hương, hoa sen, đèn, mõ, ống rút quẻ, thùng công đức. | Một cụm trung tâm thống nhất, mỗi vật nhận diện được; interaction zone và collider altar không đổi; license/attribution đủ trong manifest; model budget đạt. |
| **1.7.5 — Player visual asset** | Thay placeholder render bằng avatar stylized đã duyệt và cấu hình rig/clip tối thiểu nếu asset có sẵn. | Cao khoảng 1.7m, hướng mặc định -Z, khớp idle/walk/run/sitting nếu animation khả dụng; camera/movement/seating/collider không đổi; asset license và byte budget được ghi. |
| **1.7.6 — Integration and regression** | Kiểm tra toàn bộ GLB/texture, shadow, loading, fallback, asset lifecycle và khác biệt giữa desktop/mobile. | Không có console error/leak; không lỗi load hoặc texture; interaction/movement/collision/seating PASS; performance đạt budget trên thiết bị test được liệt kê. |
| **1.7.7 — Visual polish and sign-off** | Cân màu, ánh sáng, silhouette, LOD/culling/instancing và kiểm thử tải cuối. | Screenshot các góc cửa/giữa hall/bàn thờ; FPS/triangles/draw calls/transfer đo thực tế; manifest đầy đủ; không có thay đổi gameplay ngoài phê duyệt. |

## 9. Giới hạn và trạng thái xác minh

- Không sửa code, README hoặc gameplay trong audit này; chỉ tạo báo cáo.
- Không tải, mua hay tích hợp asset; chưa tạo `public/assets/`.
- Preview được cung cấp qua trang gốc của model/material; không tạo screenshot cục bộ vì không tải asset và chưa có asset trong scene để render preview mới.
- License CC0 được xác nhận theo trang Poly Haven và từng trang texture/model được nêu; license CC-BY phải giữ attribution. Với Sketchfab Vietnam temple, định dạng/dung lượng/quyền tải không hiện trong nội dung truy cập được, nên ghi `NOT_VERIFIED`.
- Kích thước GLB tối ưu, số mesh/material slot và hiệu năng GPU của các ứng viên chưa được đo; cần file thực tế và benchmark sau khi chủ dự án phê duyệt.
- Ngân sách ở mục 6 là đề xuất; chưa chạy profiling trong bước audit.
- Chưa có lựa chọn cuối cho tượng Phật, bàn Tam Bảo, bộ nghi khí, kiến trúc Việt Nam hoặc avatar tu sĩ phù hợp.

## 10. Nguồn tham khảo

- [README LotusVerse trong repo](../../README.md)
- [Poly Haven Asset License](https://polyhaven.com/license)
- [Poly Haven Clay Roof Tiles](https://polyhaven.com/a/clay_roof_tiles)
- [Poly Haven Wood Planks](https://polyhaven.com/a/wood_planks)
- [Poly Haven Wooden Table 02](https://polyhaven.com/a/wooden_table_02)
- [Quaternius Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html)
- [Sketchfab Buddha by lnio](https://sketchfab.com/3d-models/buddha-c343b8b355994f49a53f14196122631e)
- [Sketchfab Vietnamese Buddhist Temple by noahm1216](https://sketchfab.com/3d-models/vietnamese-buddhist-temple-563f424b001b41a8b7f7ce67763df259)

---

**Quyết định chờ chủ dự án:** chọn nguồn nào để tiến sang Step 1.7.2; có chấp nhận avatar Quaternius làm prototype và hai texture Poly Haven làm mẫu visual hay không; đồng thời quyết định có đặt làm bộ kiến trúc/tượng/prop riêng hay tiếp tục tìm nguồn có sẵn.
