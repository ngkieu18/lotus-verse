# LotusVerse — Step 1.7.4.2: Buddha Statue & Altar Table

**Ngày:** 2026-12-10  
**Phạm vi:** Tích hợp tượng prototype Kamakura Great Buddha và hoàn thiện hình khối bàn Tam Bảo. Không thêm vật phẩm nghi lễ mới hoặc nghiệp vụ Step 1.7.4.3.

## 1. Kết quả

- Tích hợp model Kamakura làm **prototype thay thế được**, không xem là lựa chọn mỹ thuật cuối cùng cho tượng Việt Nam.
- Đã xác minh trang Mint công bố file GLB dưới **CC0 1.0 Universal**, cho phép sử dụng thương mại, chỉnh sửa và phân phối không cần attribution. Mint nói model được tạo bằng Mint Modeler và các preview được render từ cùng file GLB tải xuống ([model, thông tin file và license](https://mint.gg/free-3d-models/kamakura-great-buddha-statue), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)).
- Dung lượng file tải và hash thực tế khớp với bản ghi asset; thông tin geometry/bounds được đọc trực tiếp từ GLB.
- Bàn Tam Bảo nay có bốn chân, hai cặp yếm, thanh giằng, mặt bàn gỗ, một panel đỏ son và viền vàng đồng. Dùng lại material gỗ hiện có.
- Giữ nguyên `hall.ts`, collider, interaction zone, menu, Player, camera, movement, seating, vị trí placeholder vật phẩm và một Canvas.

## 2. Asset đã tích hợp

| Thuộc tính | Giá trị thực tế |
|---|---|
| Nguồn / model | [Mint — Kamakura Great Buddha Statue](https://mint.gg/free-3d-models/kamakura-great-buddha-statue) |
| License công bố | CC0 1.0 Universal; Mint ghi rõ commercial use, modifications và redistribution allowed, no attribution required. Đây là model Mint-generated, không phải bản quét hiện vật có nguồn Smithsonian. |
| File | `public/assets/models/altar/kamakura-great-buddha-statue.glb` |
| Dạng | GLB, binary glTF 2.0 |
| Kích thước file | **2,107,028 bytes** |
| SHA-256 | `49e9d7c6a0450593a2db09a8e1ed6fecc079e800f531036d773450218f9e6ab0` |
| Geometry | 1 mesh, 1 primitive, 15,561 vertex, **19,596 triangles** |
| Material / texture | 1 PBR material; 3 JPEG nhúng: diffuse **561,375 B**, ORM **265,663 B**, normal **544,959 B** (tổng payload ảnh nhúng **1,371,997 B**) |
| Bounding box khi giao | Min `[-0.933612, -0.969722, -0.816350]`, max `[0.934133, 0.948401, 0.818375]`; kích thước **1.867745 × 1.918123 × 1.634725 m** theo X/Y/Z |
| Transform hiển thị | Scale đồng nhất **0.52135×**; chiều cao 1.00 m, footprint xấp xỉ **0.974 × 0.852 m**. Xoay **180° quanh Y** vì mặt trước của mesh quay về local −Z, để tượng nhìn ra +Z. |
| Vị trí gốc | `[0, 1.28, -8.88]`; đáy model được căn theo bounding box vào mặt bàn Y=1.28 m. |

Scale được tính lúc runtime từ `Box3` của scene đã load: lấy nhỏ nhất giữa hệ số theo chiều cao mục tiêu 1 m, chiều rộng tối đa 1.2 m và chiều sâu tối đa 0.95 m. Tỷ lệ model được giữ nguyên; bệ tích hợp sẵn của model được giữ lại, không tạo thêm bệ sen. Với vị trí đã cấu hình, footprint nằm trong mặt bàn sâu 1.45 m và chừa khoảng trống phía +Z cho các vật phẩm placeholder. Tính toán này PASS ở mức metadata/cấu hình; độ hở nhìn thấy trong render là **NOT_TESTED** do WebGL.

File được ghi vào [asset manifest](../asset-sources.md). Payload texture hiện có vẫn 909,282 B; thêm GLB 2,107,028 B, tổng texture + model hiện có **3,016,310 B**, thấp hơn ngân sách tải asset 12 MB của asset audit.

## 3. Bàn và cấu hình hiển thị

- Kích thước collider/footprint trong `hall.ts` vẫn **8 × 1.15 × 1.8 m**, vị trí `[0, 0, -8.7]`; không sửa config gameplay.
- Mặt bàn giữ **7.5 × 0.16 × 1.45 m**, tâm `[0, 1.2, -8.6]`.
- Các vị trí tượng, bàn, mặt bàn, màu, model URL, giới hạn scale/footprint và sáu placeholder hiện tại tập trung trong `src/game/config/altar.ts`.
- Bàn dùng chung material gỗ/texture hiện có từ `TempleMaterialProvider`; chi tiết mới dùng solid material đỏ son `#7b2925` và vàng đồng `#b68a45`.
- Không tạo hàng trăm mesh. Cấu trúc gồm các khối lớn cho chân/yếm/giằng/mặt bàn và vài mesh viền/panel.
- Sáu placeholder vật thờ cũ được giữ nguyên vị trí trong cùng cụm altar; chưa đổi thành lư hương, mõ, ống quẻ, hoa sen, đèn hoặc thùng công đức thật.

## 4. File thay đổi

- `public/assets/models/altar/kamakura-great-buddha-statue.glb` — model CC0 đã tải và kiểm tra.
- `src/game/config/altar.ts` — nguồn vị trí và giới hạn transform dùng cho hiển thị altar.
- `src/game/environment/Altar.tsx` — tổng hợp bàn, tượng và placeholder hiện hữu.
- `src/game/environment/AltarTable.tsx` — hình khối bàn, vật liệu gỗ, panel và viền trang trí.
- `src/game/entities/BuddhaStatue.tsx` — loader `useGLTF` của Drei, tính bounds/scale, hướng +Z, Suspense fallback và error boundary fallback.
- `docs/asset-sources.md` — license, nguồn, dung lượng, hash, thông số model và trạng thái prototype.
- `tests/altar-asset.test.mjs` — kiểm tra header GLB, byte length, SHA-256, triangle count, mesh/material/texture count và bounds.
- `docs/reports/step-1.7.4.2-buddha-altar.md` — báo cáo này.

Không thêm dependency. `hall.ts` và các module gameplay không thay đổi.

## 5. Kết quả kiểm thử

| Kiểm tra | Kết quả | Ghi chú |
|---|---|---|
| License / quyền sử dụng | **PASS** | Trang Mint công bố CC0 1.0, kể cả file GLB và texture nhúng. |
| Tính toàn vẹn file thực tế | **PASS** | Header GLB 2.0, length 2,107,028 B và SHA-256 khớp; kiểm tra tự động được thêm. |
| Triangle/material/texture/bounds | **PASS** | Đọc từ GLB: 19,596 triangles, 1 material, 3 ảnh nhúng, bounds đã ghi ở trên. |
| Scale, vị trí, hướng tính theo bounds | **PASS (cấu hình/toán học)** | Scale thống nhất 0.52135×, đáy căn vào mặt bàn; xoay 180° để local-front −Z nhìn ra +Z. |
| HTTP route và asset | **PASS (phục vụ tệp)** | Production `/temple` trả 200; URL GLB trả 200, `Content-Length: 2107028`, `Content-Type: model/gltf-binary`. Đây không chứng minh loader/render thành công. |
| GLTF loader trong browser | **NOT_TESTED** | Browser hiện hiển thị “Trình duyệt này không hỗ trợ WebGL”; browser access host cũng không khả dụng để mở production port riêng. |
| Hướng tượng, không chìm/nổi, không chồng lấn trong hình render | **NOT_TESTED** | Hướng và fit được tính từ GLB, nhưng chưa thể xác nhận bằng ảnh scene/WebGL. |
| Fallback khi file tải lỗi | **NOT_TESTED (runtime)** | Đã có Suspense placeholder và React error boundary fallback trong code. Chưa cưỡng bức lỗi loader trên browser có WebGL. |
| Screenshot sau tích hợp | **NOT_AVAILABLE** | Không thể chụp scene 3D vì trình duyệt được kiểm tra không có WebGL. Không dùng screenshot từ trang preview làm bằng chứng scene tích hợp. |
| Gameplay regression | **PASS (unit)** | `npm.cmd run test:seating`: 8/8 tests, gồm movement/collision/interaction/seating. `hall.ts` và gameplay code không sửa. |
| Asset integrity unit test | **PASS** | `tests/altar-asset.test.mjs`: 1/1. |
| Lint | **PASS** | `npm.cmd run lint`. |
| TypeScript | **PASS** | `npm.cmd run typecheck`. |
| Production build | **PASS** | `npm.cmd run build`, route `/temple` được prerender. |
| Browser console | **NOT_TESTED** | Không truy cập được console runtime; không ghi nhận console PASS chỉ từ build hoặc HTTP. |
| FPS / draw calls / triangles runtime | **NOT_TESTED** | Không có WebGL context. GLB geometry là 19,596 triangles; draw calls/FPS scene chưa đo. |

## 6. Hạn chế còn lại

- Hình ảnh tượng hiện thực Nhật Bản chưa đồng nhất với hướng tượng Việt Nam stylized. Đã tích hợp theo phê duyệt prototype và có thể thay thế sau.
- Hình render trực quan, khoảng trống thật cho props, vật liệu trên thiết bị mục tiêu, fallback runtime, FPS/draw calls và browser console cần nghiệm thu trên browser hỗ trợ WebGL.
- Không tạo ảnh screenshot vì scene 3D không khởi tạo trong browser được kiểm tra.
- Tượng và bàn chỉ được đánh giá về transform/kích thước theo bounds và cấu hình; chưa khẳng định PASS trực quan.

**Phạm vi dừng:** Step 1.7.4.2 hoàn tất phần statue prototype và bàn. Chưa triển khai props nghi lễ hoặc Step 1.7.4.3.
