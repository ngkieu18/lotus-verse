# Step 1.7.4.3 — Tích hợp bốn mẫu Gemini

## Hình học đưa vào chánh điện

| Component R3F | Hàm trong HTML được cung cấp | Chi tiết được giữ |
| --- | --- | --- |
| IncenseBurner | buildCarvedBronzeIncenseBurner | Biên dạng bụng và cổ lư, phù điêu nổi, quai chữ S đùn khối, ba chân nghê, tro và ba cây nhang |
| AltarLamp | build17FlowerLotusLamp | Đài sen ngược, trụ hổ phách, huy chương, tay đèn cong và cuộn hồi văn. Ba tầng 6 + 6 + 4 bông cùng một bông đỉnh. Mỗi bông có 22 cánh |
| WoodenFish | buildCarvedWoodenFish | Bệ son viền đồng, đệm vải có đường viền, thân mõ biến dạng theo đỉnh, sáu răng, hốc âm, ba hàng vảy, rãnh vây, ngọc chạm, dùi tiện và giá dùi |
| LotusFlower | buildCeladonLotusVase | Bệ gỗ, bình men ngọc có vân rạn, năm cuống, lá gợn mép, đài hạt, nụ, hoa nở nhiều lớp và nhị |

## Đo geometry bằng Three.js trên CPU

Số liệu mỗi dòng tính cho một bản. Mốc trước tối ưu dùng đúng phân đoạn của các builder Gemini, chỉ tính mesh tĩnh của vật phẩm. Hiệu ứng khói, ripple và cảnh studio nằm ngoài phép đo. Kích thước là bounding box sau khi scale đồng nhất, theo thứ tự X × Y × Z, đơn vị mét.

| Mẫu | Tam giác gốc → game | Mesh gốc → game | Material dùng/mẫu | Kích thước đo |
| --- | ---: | ---: | ---: | --- |
| Lư | 39.256 → 16.454 | 305 → 6 | 6 | 0,460 × 0,719 × 0,366 |
| Đèn | 130.048 → 27.450 | 115 → 5 | 5 | 0,560 × 0,750 × 0,500 |
| Mõ, bệ và dùi | 27.112 → 16.598 | 13 → 6 | 6 | 1,023 × 0,520 × 0,834 |
| Bình sen | 14.056 → 4.216 | 76 → 6 | 6 | 0,465 × 0,440 × 0,307 |

Với hai đèn và hai bình, tổng cộng **354.576 → 96.384 tam giác** và **700 → 34 mesh**, dùng **22 material riêng biệt**. Ước tính 34 draw calls trong lượt vẽ màu khi tất cả cùng hiện. Chi phí shadow pass, FPS và draw calls GPU thực tế chưa đo.

Cánh dùng lưới 4 × 6 thay cho 10 × 14. Thân mõ dùng 96 × 72 thay cho 116 × 86 và vẫn tính đủ hàm biến dạng cùng màu đỉnh cho các nét khắc. Các chi tiết tĩnh được đưa về cùng hệ tọa độ và gộp bằng mergeGeometries theo material. Quai lư phản chiếu được đảo thứ tự đỉnh tam giác khi gộp. Hai đèn dùng chung bộ geometry và material, hai bình cũng vậy.

## Màu, ánh sáng và tài nguyên

Palette trong ritualMaterials.ts dùng chín màu yêu cầu. Màu nền được đưa vào texture đồng, gỗ, vải và men. Vân gỗ nội suy trong không gian tuyến tính rồi xuất ra màu CSS sRGB. Map màu khai báo sRGB, roughness và bump dùng dữ liệu tuyến tính. Gỗ và sơn son có roughness 0,72 và clearcoat 0,12. Đồng dùng metalness 0,48 để vẫn nhận thành phần sáng khuếch tán. Cánh đèn và trụ có emissive vàng kem #ffda95, intensity 0,55.

Các texture được vẽ bằng Canvas 2D ngoài màn hình với seed 1729 và dùng chung trong vòng đời nhóm vật phẩm. Chiếu sáng dùng Lighting hiện có. **Asset tải thêm 0 byte**. Chi phí hình học và texture phát sinh trong bộ nhớ khi tạo cảnh. Lớp WoodenFishCocCocEngine nằm riêng trong [tài liệu âm mõ](../design/wooden-fish-audio.md) cho phase nghiệp vụ.

## Bố cục, va chạm và file

Cấu hình altar.ts quyết định tọa độ, footprint và chiều cao. Mõ ở (−2,30; 0; −5,75), thùng công đức ở (4,65; 0; −8,70). Hai collider tròn khớp bệ mõ và giá dùi, bán kính lần lượt 0,417 m và 0,057 m. Thùng dùng collider theo chiều rộng và chiều sâu nắp (0,82 × 0,66 m). Lối đi chính rộng 3 m.

- Trong src/game/environment/altar/, bốn component trên nối tới bốn module *Geometry.ts tương ứng. petals.ts chứa công thức cánh, ritualMaterials.ts tạo vật liệu, prepareRitualModels.ts đo và gộp geometry, RitualModels.tsx quản lý tài nguyên dùng chung và giải phóng khi rời cảnh.
- Altar.tsx gắn nhóm vật phẩm vào scene. TempleMaterials.tsx bỏ hai vật liệu cũ dành riêng cho hoa và đèn. altar.ts, hall.ts, types/game.ts và systems/collision.ts đồng bộ va chạm với các vật phẩm đặt sàn.
- tests/altar-props.test.mjs kiểm tra geometry đã dựng, số bông, giới hạn bàn và collider. docs/design/wooden-fish-audio.md lưu source âm thanh.

## Nghiệm thu

**PASS** cho 15/15 unit tests, lint, typecheck và production build của /temple. **NOT_TESTED** cho hình ảnh trên trình duyệt. Khi nghiệm thu, có thể quan sát quai lư từ hai phía, các hàng vảy ở mặt trên mõ, sắc vàng kem của đèn và vân rạn trên bình.

---

## Lịch sử — bản bố trí và ánh sáng trước khi tích hợp Gemini

## Nội dung đã sửa

- Tách rõ props đặt trên mặt bàn khỏi hai props đặt sàn.
- Làm lại silhouette lư hương, mõ, ống rút quẻ, hoa sen, đèn thờ và thùng công đức bằng geometry procedural low-poly.
- Giữ model, vị trí và scale tượng Phật; không đổi bàn, collider, tương tác hay gameplay.
- Tái sử dụng vật liệu wood, bronze, cinnabar, bamboo; không thêm asset, texture, InstancedMesh, dependency hoặc Canvas.

## Bố cục mới

Mặt bàn giữ nguyên `7.5 × 3.8m`, cao `y=1.28m`; tượng giữ nguyên tâm `(0, 1.28, -8.88)` và scale mục tiêu 3.4m.

| Vật phẩm | Vị trí tâm (m) | Ghi chú |
| --- | --- | --- |
| Lư hương + 3 nhang | `(0, 1.28, -7.03)` | Trước tượng, còn nằm trong footprint mặt bàn. |
| Ống quẻ + 7 que | `(2.05, 1.28, -7.25)` | Bên phải trên bàn, có thân ống profile gỗ và viền đồng. |
| Hoa sen | `(±2.30, 1.28, -8.20)` | Hai hoa đối xứng, cánh sen hai tầng low-poly. |
| Đèn thờ | `(±3.15, 1.28, -8.45)` | Hai đèn đối xứng, scale `1.35`, cao khoảng `0.76m`. |
| Mõ và dùi | `(-2.30, 0, -5.75)` | Đặt trước bàn về phía cửa, trên bục thấp cao `0.12m`; footprint kết thúc tại `x=-1.54`, ngoài lối giữa rộng 3m. |
| Thùng công đức | `(4.65, 0, -8.70)` | Đặt dưới đất phía tay phải khi nhìn từ cửa (`+X`), cao khoảng `0.94m`, ngoài footprint bàn và lối giữa. |

Mõ có thân gỗ oval, rãnh miệng, dùi riêng và bục son điểm viền đồng. Thùng công đức có chân, thân gỗ, panel đỏ son, viền đồng và khe bỏ tiền trên nắp. Unit tests kiểm tra props bàn không chạm footprint tượng/nhau; hai props đặt sàn ở cao độ `y=0` và không lấn lối giữa.

## Cải thiện ánh sáng

- Ambient intensity: `0.68 → 0.78`.
- Hemisphere intensity: `0.95 → 1.02`; giữ sắc ấm và nâng nhẹ màu fill phía dưới.
- Directional intensity: `1.45 → 1.55`, giữ nguyên hướng và nguồn shadow hiện có.
- Đèn thờ lớn hơn và dùng emissive màu vàng ấm với intensity `0.45`; không thêm nguồn sáng hoặc shadow map mới.

Mức sáng cuối cùng cần nghiệm thu trực quan; chưa dùng browser theo giới hạn công cụ.

## Hiệu năng và asset

- Geometry props ước tính: **khoảng 5,900 triangles**.
- Props phát sinh khoảng **74 draw calls** trong color pass, tính một lần cho mỗi mesh; shadow pass có thể phát sinh thêm.
- Asset phát sinh: **0 bytes**; không tải model/texture mới.
- Không dùng InstancedMesh.

Số triangles được ước tính từ topology geometry đang khai báo; chưa đo bằng WebGL runtime. Draw-call estimate cũng chưa được profile trên GPU thực tế.

## File thay đổi

- `src/game/config/altar.ts` — vị trí, footprint, kích thước và scale cho props bàn/sàn.
- `src/game/environment/Altar.tsx` — nhóm riêng tabletop props và floor props.
- `src/game/environment/altar/DonationBox.tsx` — tăng kích thước, thêm chân, nắp, panel, viền và khe.
- `src/game/environment/altar/WoodenFish.tsx` — di chuyển xuống sàn, thêm bục thấp và cải thiện rãnh mõ/dùi.
- `src/game/environment/altar/IncenseBurner.tsx` — profile lathe có chân, bụng, miệng và lòng lư.
- `src/game/environment/altar/FortuneSticks.tsx` — thân ống profile gỗ/bamboo, các viền và que nhô cao.
- `src/game/environment/altar/LotusFlower.tsx` — thêm tầng cánh trong.
- `src/game/environment/altar/AltarLamp.tsx` — tăng scale đèn.
- `src/game/materials/TempleMaterials.tsx` — emissive ấm cho chụp đèn.
- `src/game/environment/Lighting.tsx` — tăng nhẹ ambient, hemisphere và directional.
- `tests/altar-props.test.mjs` — kiểm tra bố cục mới, props đặt sàn và lối giữa.
- `docs/reports/step-1.7.4.3-ritual-props.md` — báo cáo revision.

Không thay đổi các file Player, movement, camera, seating, collision, interaction hoặc menu.

## Kiểm thử

- Unit tests: **PASS, 14/14**.
- Lint: **PASS**.
- TypeScript check: **PASS**.
- Production build: **PASS**; route `/temple` được tạo.
- Hình ảnh/runtime browser: **NOT_TESTED**; người dùng sẽ tự nghiệm thu.

## Giới hạn

- Props vẫn là procedural stylized low-poly, không phải model thủ công chi tiết.
- Mõ không có hệ thống tương tác; thùng không nhận tiền; que quẻ chưa có nghiệp vụ.
- Đèn dùng emissive material để trông sáng hơn, không tạo ánh sáng chiếu thực tế.
- Chưa đo FPS hoặc draw calls trên renderer thật.
