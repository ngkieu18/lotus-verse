# LotusVerse — Step 1.7.4.1: Altar Assets & Layout Proposal

**Ngày:** 2026-12-10  
**Phạm vi:** Audit trạng thái hiện tại, tra cứu model cụ thể và đề xuất bố cục cho một cụm bàn Tam Bảo. Đây là tài liệu lựa chọn; chưa có model nào được phê duyệt hoặc tải về.

## 1. Kết quả kiểm tra trước triển khai

### Cửa và collider

Step 1.7.3.1 đã đồng bộ cửa hiển thị và collider qua cấu hình dùng chung trong `src/game/config/hall.ts`. `hall.doorWidth` là **4 m**; hai đoạn tường trước và hai jamb được tạo từ cấu hình này, và collider lấy từ cùng các segment. Báo cáo Step 1.7.3.1 ghi nhận test khoảng mở 4 m và va chạm hai bên cửa đã PASS. Giới hạn di chuyển tạm thời ở phía trước cửa vẫn giữ nguyên cho tới khi có sân chùa. Step này không cần thay đổi cửa hoặc collision.

### Bố cục altar và manifest

- `hall.altar`: tâm `[0, 0, -8.7]`, footprint **8 × 1.8 m**, cao **1.15 m**. Collider altar giữ cùng kích thước tại `[0, 0.58, -8.7]`.
- `hall.interactionZone`: tâm `[0, 0, -6.3]`, kích thước **8 × 2.2 × 3.2 m**.
- `Altar.tsx` hiện vẽ thân bàn, mặt bàn và các khối placeholder. Tượng placeholder là sphere + box; sáu khối nhỏ biểu thị placeholder vật phẩm. Component chưa phân biệt hình dạng/loại thật của từng vật.
- Mặt bàn hiện tại rộng **7.5 m**, dày **0.16 m**, sâu **1.45 m**, tâm `[0, 1.2, -8.6]`; mép mặt bàn theo X là ±3.75 m, theo Z là −9.325 tới −7.875 m.
- `docs/asset-sources.md` hiện ghi nhận hai texture gỗ Poly Haven CC0, tổng **909,282 bytes**. Chưa có model 3D nào trong manifest hoặc `public/assets/models/altar/`.

Không đề xuất thay đổi kích thước, collider, interaction zone hay menu. Tất cả vật phẩm trong sơ đồ dưới đây cùng thuộc một altar và dùng chung interaction hiện có.

## 2. Ứng viên tượng Phật

Các trang model có preview 3D tương tác trên trang nguồn. Dung lượng bên dưới là số được trang công bố, chưa phải kích thước sau khi tải/đóng gói lại bởi dự án.

| Ứng viên | Preview / nguồn | License và provenance | Kích thước / geometry công bố | Đánh giá |
|---|---|---|---|---|
| **Ancient Buddha Stone Statue** | [Preview và trang tải Mint](https://mint.gg/free-3d-models/ancient-buddha-stone-statue); vật thể gốc [Smithsonian 3D](https://3d.si.edu/object/3d/buddha-draped-robes-portraying-realms-existence:d8c62be8-4ebc-11ea-b77f-2e728ce88125) | Mint ghi **CC0 1.0 Universal**, nguồn vật thể là National Museum of Asian Art / Smithsonian. Smithsonian xác nhận hiện vật Phật thời Northern Qi (550–577) và cung cấp nội dung Open Access theo CC0 ([chính sách Open Access](https://access.si.edu/spotlight/openaccesshighlights), [bản ghi hiện vật](https://collections.si.edu/search/record/ark:/65665/ye3d128549ec5d1425d83f35b2de9bb0f63)). **Liên hệ chính xác giữa file GLB Mint và bản tải Smithsonian (hash/biến đổi) chưa xác minh — `NOT_VERIFIED`.** | GLB, 807 KB (807,384 B), 19,498 triangles, 1 mesh / 1 material, 3 texture nhúng; bounds khoảng 0.797 × 1.9 × 0.398 m theo trang Mint. | Nhẹ, license nguồn CC0 tốt; nhưng đây là tượng đứng, dáng dài/hẹp, hiện vật Trung Hoa và chất liệu hiện thực. Không phải tượng ngồi stylized phù hợp trực tiếp với altar Việt Nam. Chỉ nên xem để tham khảo hình khối hoặc chọn nếu người dùng chấp nhận khác biệt văn hóa/phong cách và xác minh lại file gốc. |
| **Kamakura Great Buddha Statue** | [Preview và trang tải Mint](https://mint.gg/free-3d-models/kamakura-great-buddha-statue) | Trang Mint ghi **CC0 1.0 Universal** và cho biết model được tạo bằng Mint Modeler. Đây là giấy phép do tác giả/trang áp dụng cho file, không phải một hiện vật Smithsonian. Cần lưu snapshot thông tin trang và license cùng lúc duyệt/tải để provenance rõ ràng. | GLB, 2.1 MB (2,107,028 B), 19,596 triangles, 1 mesh / 1 material, 3 texture nhúng; bounds 1.87 × 1.92 × 1.63 m theo trang Mint. | Dáng ngồi thiền và silhouette dễ đọc; dung lượng nằm trong mục tiêu 2–3 MB/model của audit. Tuy nhiên tượng đồng Kamakura mang tham chiếu Nhật Bản, realistic hơn phong cách bán thủ công đã định hướng; có bệ bát giác cần xem lại scale và có thể trùng với bệ sen riêng. Ứng viên tốt nhất trong danh sách để duyệt **pose và khối lượng**, chưa phải lựa chọn cuối. |
| **Buddha by lnio** | [Preview / trang Sketchfab](https://sketchfab.com/3d-models/buddha-c343b8b355994f49a53f14196122631e) | Sketchfab ghi **CC Attribution (CC BY)**; cần credit tác giả và tuân thủ điều kiện ghi công khi phân phối. | 26.4k triangles, 13.2k vertices theo trang. Dung lượng file, bounds, định dạng tải cuối cùng: **NOT_PUBLISHED / NOT_VERIFIED** trong thông tin truy cập được. | Có thể cân nhắc sau khi kiểm tra pose và silhouette trong preview. Đây là photogrammetry nên bề mặt có thể không đồng nhất với stylized 3D; chưa đánh giá được payload trước khi có file. |

### Tham khảo bổ sung không đề xuất tích hợp

[Cleveland Museum Buddha 1958.334 trên Sketchfab](https://sketchfab.com/3d-models/1958334-buddha-c2de7dd469c3422794d0ffad4295da9c) được ghi CC0 và có 103.8k triangles. Mức đó đã vượt ngưỡng 100k triangles đề xuất cho toàn bộ nền/kiến trúc/vật thờ, trước cả avatar; không phù hợp ngân sách hiện tại. Kích thước file không được công bố.

**Đề nghị quyết định:** hiện chưa có ứng viên vừa xác minh được file/licensing đầy đủ, vừa khớp đồng thời tượng ngồi theo mỹ thuật Việt Nam và phong cách stylized. Không nên chọn tượng chỉ để lấp chỗ placeholder. Có thể duyệt Kamakura làm reference/prototype, yêu cầu tìm thêm tượng ngồi stylized phù hợp, hoặc đặt làm một model riêng sau khi duyệt concept.

## 3. Vật phẩm và nguồn phù hợp

| Vật phẩm | Hướng đề xuất | Asset cụ thể |
|---|---|---|
| Bàn Tam Bảo | Giữ kích thước hiện có; hoàn thiện bằng hình học ít mặt, chi tiết panel/chân bàn vừa phải và material gỗ đã dùng. | Chưa cần model ngoài; không tìm model bàn phù hợp đã xác minh đủ license, kích thước và payload. |
| Lư hương, mõ, ống rút quẻ, thùng công đức, đèn | Dùng procedural geometry gọn, mỗi vật dễ nhận diện; chia sẻ material và geometry cơ bản khi phù hợp. | Chưa tìm được nguồn model Việt Nam phù hợp mà thông tin license, preview và dung lượng đều xác minh được. Không dùng đồ nghi lễ từ bối cảnh văn hóa khác thay thế. |
| Nhang | Một vài thanh trụ mảnh, không particle/khói ở bước này. | Có thể tạo procedural; không cần asset ngoài. |
| Hoa sen | Duyệt mẫu low-poly hoặc dùng hình học procedural đơn giản sau khi thống nhất silhouette. | [Stylized Lotus Flower — Kigha](https://sketchfab.com/3d-models/stylized-lotus-flower-12768caa111f446b8796e70f9cc53a23): trang Sketchfab có preview và nút tải; CC Attribution (CC BY), 4.6k triangles / 2.9k vertices; dung lượng và kích thước world **NOT_PUBLISHED**. Có thể phù hợp stylized nhưng cần xem kỹ preview, credit và tối ưu file trước khi duyệt tích hợp. Một lựa chọn cực nhẹ khác là [Lotus Flower Low Poly — ZukunJon](https://sketchfab.com/3d-models/lotus-flower-low-poly-c101b939ca82438fb24f286744b7cf4a), CC BY, 180 triangles / 132 vertices, texture 16×16 px theo trang; dung lượng và kích thước **NOT_PUBLISHED**, có thể quá thô để làm vật phẩm gần camera. |

Nguồn cụ thể cho mõ, ống rút quẻ, lư hương, đèn và thùng công đức: **chưa xác minh được lựa chọn phù hợp**. Các bước sau có thể dùng procedural geometry đơn giản cho các props này, nhưng không áp dụng hướng đó để tự ghép tượng Phật phức tạp.

## 4. Bố cục đề xuất cho một cụm bàn

Tọa độ dưới đây là đề xuất trong world space (mét), dùng trục Y làm chiều cao và +Z hướng ra phía người hành lễ. Bàn quay về phía cửa/sân ở +Z; tượng nhìn về phía người hành lễ (+Z). Vật phẩm đặt trên mặt bàn hiện tại, không tạo điểm tương tác riêng.

```text
                         PHÍA TƯỢNG / CUỐI CHÁNH ĐIỆN (−Z)

 X −3.75 m                                                     X +3.75 m
 ┌─────────────────────────────────────────────────────────────────────┐
 │   Hoa/đèn trái       Đèn trái      TƯỢNG + BỆ SEN      Đèn phải   Hoa/đèn phải │
 │     (−3.15)           (−2.15)          (0)              (+2.15)    (+3.15)    │
 │                                                                     │
 │   ─────────────── cùng một mặt bàn Tam Bảo, không chia khu ───────────────  │
 │                                                                     │
 │      Mõ (−1.4)     LƯ HƯƠNG (0)    Ống quẻ (+0.9)   Thùng (+2.6)            │
 └─────────────────────────────────────────────────────────────────────┘
                   PHÍA NGƯỜI HÀNH LỄ / CỬA (+Z)
```

| Thành phần | Tâm X đề xuất | Tâm Z đề xuất | Cao độ tham chiếu | Ghi chú |
|---|---:|---:|---|---|
| Tượng và bệ sen | 0.00 | −8.98 | đáy bệ trên mặt bàn (Y≈1.28) | Trục giữa altar; mặt tượng hướng +Z. Chốt scale sau khi chọn model. |
| Đèn thờ trái/phải | −2.15 / +2.15 | −8.98 | đặt trên mặt bàn | Cặp đối xứng. |
| Hoa sen/trang trí trái/phải | −3.15 / +3.15 | −8.98 | đặt trên mặt bàn | Cách mép X 0.6 m; giữ silhouette thấp để không che tượng. |
| Lư hương | 0.00 | −8.18 | đặt trên mặt bàn | Nằm trước tượng, cùng trục trung tâm. |
| Mõ | −1.40 | −8.18 | đặt trên mặt bàn | Vật nhỏ, không thành khu riêng. |
| Ống rút quẻ | +0.90 | −8.18 | đặt trên mặt bàn | Dạng ống đứng gọn. |
| Thùng công đức | +2.60 | −8.18 | đặt trên mặt bàn | Đặt ở đầu bàn nhưng vẫn trong một cụm, không tạo tương tác riêng. |

Các tọa độ là **sơ đồ duyệt**, không phải thay đổi code hay config. Mặt bàn rộng 7.5 m và sâu 1.45 m; các điểm X đề xuất nằm trong mép bàn. Sau khi chọn tượng, cần xác minh bounding box và khoảng cách để đảm bảo không chồng lấn hoặc che khuất vật phẩm. Giữ nguyên collider 8 × 1.15 × 1.8 m và interaction zone hiện tại.

## 5. Ngân sách và cách quản lý asset đề xuất

Giữ các ngưỡng trong Step 1.7.1 asset audit:

- Tổng visible triangles cho nền, kiến trúc và vật thờ ≤100k; draw calls mục tiêu ≤100 desktop, hard review 150.
- Model tượng mục tiêu <2–3 MB sau tối ưu; props nhỏ <1 MB mỗi model. File trên trang nguồn chưa tương đương payload tối ưu trong ứng dụng.
- Tổng tải asset đầu tiên ≤12 MB nén; tổng initial transfer trang ≤15 MB.
- Texture props 1K là đủ trong đa số trường hợp; tối đa 2K. Ưu tiên reuse wood materials, tránh thêm texture nếu solid/shared material đạt chất lượng.
- Không thêm nguồn sáng đổ bóng, particle, khói hoặc animation trong bước lựa chọn.
- Nếu sau này có nhiều người chơi, chia sẻ geometry/material/texture; culling theo frustum/khoảng cách và giảm chi tiết avatar xa. Không tăng số Canvas hoặc dùng collider từ mesh trang trí.

Nếu asset được duyệt, lưu dưới `public/assets/models/altar/` và ghi vào `docs/asset-sources.md`: tên/ID, URL tải, tác giả, license, attribution, format, kích thước file thực tế, triangles, bounds, scale/rotation và hash. Có thể chỉ tạo manifest khi đã có asset được tải và xác minh; hiện chưa cần tạo thư mục hay manifest model rỗng.

## 6. Kế hoạch sau khi duyệt (chưa thực hiện)

1. **Step 1.7.4.2 — Tượng Phật và bàn thờ:** tích hợp model tượng đã duyệt (hoặc chờ quyết định concept riêng), hoàn thiện bàn trong đúng footprint; giữ cấu hình gameplay.
2. **Step 1.7.4.3 — Vật phẩm và trang trí:** thêm lư hương, nhang, mõ, ống quẻ, thùng công đức, hoa sen và đèn theo bố cục được chốt; chỉ dùng nguồn license rõ hoặc procedural phù hợp.
3. **Step 1.7.4.4 — Kiểm thử và nghiệm thu:** xác minh license/attribution và bytes thật, geometry/bounds, hình ảnh từ cửa/giữa hall/trước altar, draw calls/triangles/FPS nếu môi trường hỗ trợ; kiểm tra collider/interaction/gameplay regression và build.

## 7. Trạng thái xác minh và giới hạn

- Các thông tin dung lượng, polygon, license CC0/CC BY trong bảng là thông tin được trang model công bố tại thời điểm tra cứu; chưa kiểm tra file tải thực tế.
- Với model Mint dựa trên hiện vật Smithsonian, trang Smithsonian xác nhận vật thể nguồn và chính sách Open Access CC0; nhưng byte-for-byte provenance của bản GLB Mint **`NOT_VERIFIED`**.
- Dung lượng/bounds của các ứng viên Sketchfab lotus và Buddha lnio **`NOT_PUBLISHED`** trong phần metadata truy cập được.
- Không có screenshot nội bộ mới: chưa tải asset và chưa tích hợp preview vào scene. Preview được liên kết tới trang gốc.
- Chưa chạy lint, typecheck, unit test hoặc build vì không thay đổi source code. Chưa có kiểm thử runtime/browser mới trong bước audit này.
- Không sửa README, manifest hiện có, `Altar.tsx`, cấu hình gameplay hoặc bất kỳ source code nào; không tải, mua hay tích hợp asset.

## 8. Nguồn

- [Mint — Ancient Buddha Stone Statue](https://mint.gg/free-3d-models/ancient-buddha-stone-statue)
- [Smithsonian 3D — Buddha draped in robes](https://3d.si.edu/object/3d/buddha-draped-robes-portraying-realms-existence:d8c62be8-4ebc-11ea-b77f-2e728ce88125)
- [Smithsonian Open Access highlights](https://access.si.edu/spotlight/openaccesshighlights)
- [Smithsonian Collections record](https://collections.si.edu/search/record/ark:/65665/ye3d128549ec5d1425d83f35b2de9bb0f63)
- [Mint — Kamakura Great Buddha Statue](https://mint.gg/free-3d-models/kamakura-great-buddha-statue)
- [Sketchfab — Buddha by lnio](https://sketchfab.com/3d-models/buddha-c343b8b355994f49a53f14196122631e)
- [Sketchfab — Stylized Lotus Flower by Kigha](https://sketchfab.com/3d-models/stylized-lotus-flower-12768caa111f446b8796e70f9cc53a23)
- [Sketchfab — Lotus Flower Low Poly by ZukunJon](https://sketchfab.com/3d-models/lotus-flower-low-poly-c101b939ca82438fb24f286744b7cf4a)
- [Sketchfab — Cleveland Museum Buddha 1958.334](https://sketchfab.com/3d-models/1958334-buddha-c2de7dd469c3422794d0ffad4295da9c)
- [LotusVerse Step 1.7.1 asset audit](step-1.7.1-asset-audit.md)
- [LotusVerse asset sources manifest](../asset-sources.md)
- [Step 1.7.3.1 entrance fix report](step-1.7.3.1-entrance-fix.md)

---

**Quyết định chờ người dùng:** chọn tượng Kamakura làm prototype, chọn/đánh giá thêm ứng viên khác, hay yêu cầu concept và model riêng theo phong cách tượng Việt Nam stylized. Chưa triển khai Step 1.7.4.2 cho tới khi có lựa chọn được duyệt.
