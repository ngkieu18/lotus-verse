# LotusVerse — Step 1.7.3.1: Entrance Geometry & Collider Consistency

## Kết quả

Đã đồng bộ tường trước, khung cửa và collider theo `hall.doorWidth = 4 m`. Kích thước tường và vị trí khung được tính trong `src/game/config/hall.ts`, sau đó dùng chung cho render và collision. Giới hạn di chuyển tạm thời và các cấu hình gameplay khác được giữ nguyên.

## Audit trước khi sửa

| Thành phần | Trước khi sửa |
|---|---|
| Tường trước hiển thị | Hai đoạn, mỗi đoạn rộng 4 m; tâm X = -6 m và +6 m; tổng khoảng mở giữa hai đoạn = 8 m. Tâm Z = 11.82 m, kích thước Y/Z = 4.2/0.36 m. |
| Collider tường trước | Hai đoạn, mỗi đoạn rộng 4 m; tâm X = -6 m và +6 m; khoảng mở = 8 m. Tâm Z = 12 m, kích thước Y/Z = 4.2/0.35 m. |
| Khung cửa hiển thị | Cửa giữa có khoảng thông thủy 4 m; jamb rộng 0.16 m, tâm ở X = ±2.08 m; chiều cao 4.2 m. Lintel rộng 4.6 m. |
| Collision | `overlapsCollider` dùng hình tròn trên mặt X/Z với AABB; `resolveMovement` chia bước tối đa khoảng 0.1 m và thử từng trục để chống xuyên vật thể, đồng thời cho phép trượt. Collider không có jamb riêng. |

Do tường trước và collider cũ đều chừa 8 m, chúng không khớp với cửa/khung 4 m. Vị trí và độ dày render cũng lệch collider ở tường bên và tường sau. `collision.ts` đã hỗ trợ đúng các AABB mới nên không cần thay đổi thuật toán.

## Sau khi sửa

`hall.ts` tạo `wallSegments` từ chiều rộng 16 m, độ dày tường 0.35 m và cửa 4 m. Hai đoạn tường trước mỗi đoạn rộng **6 m**, có biên trong tại X = -2 m và +2 m; khoảng mở collider là **4 m**. Tâm hai đoạn là X = -5 m và +5 m. Tường bên và tường sau cũng dùng cùng độ dày và tọa độ trong render lẫn collider.

Khung cửa có hai jamb rộng **0.16 m**, đặt sao cho mặt trong trùng biên cửa ±2 m; khoảng thông thủy là **4 m**. Lintel rộng **4.32 m** và cao 0.32 m. Jamb dùng cùng cấu hình cho mesh và collider; vị trí khung chồng lên đoạn tường tương ứng nên không tạo khe để nhân vật xuyên qua. Collision cửa giữa vẫn thông thoáng.

`HallWalls.tsx` dựng tường từ `hall.wallSegments`; `hall.colliders` chứa chính các đối tượng tường này và hai jamb cấu hình. `HallEntrance.tsx` dùng `hall.doorFrameSegments` để dựng jamb. Không sửa `collision.ts`, Player Controller hay giới hạn tạm thời `z <= 11.25`.

Không thay đổi kích thước chánh điện 16 × 24 m, spawn, 12 cột, bàn Tam Bảo, vùng tương tác hoặc 20 vị trí chỗ ngồi.

## File thay đổi

- `src/game/config/hall.ts` — sinh đoạn tường, jamb và collider từ cấu hình cửa/tường.
- `src/game/environment/HallWalls.tsx` — render các đoạn tường trực tiếp từ cấu hình dùng chung.
- `src/game/environment/HallEntrance.tsx` — render jamb từ `doorFrameSegments`.
- `tests/gameplay.test.mjs` — kiểm tra khe 4 m, khớp khung/collider và va chạm hai bên cửa.
- `docs/reports/step-1.7.3.1-entrance-fix.md` — báo cáo này.

`src/game/systems/collision.ts` được audit nhưng không cần chỉnh sửa.

## Kiểm thử

| Kiểm tra | Kết quả |
|---|---|
| Unit tests, gồm khe cửa và va chạm hai phía | PASS — 8/8 (`npm.cmd run test:seating`) |
| Lint | PASS — `npm.cmd run lint`, không warning |
| TypeScript | PASS — `npm.cmd run typecheck` |
| Production build | PASS — `npm.cmd run build`, route `/temple` được tạo |
| Browser/WebGL | NOT_TESTED — Chrome hiển thị “Trình duyệt này không hỗ trợ WebGL”; scene 3D không khởi tạo để kiểm tra trực quan |
| Kiểm tra thủ công nhân vật qua cửa | NOT_TESTED — cần người dùng nghiệm thu trên trình duyệt có WebGL |

Không thay đổi renderer hoặc cấu hình GPU. Kiểm thử hình học/collision tự động xác nhận khoảng mở và va chạm theo cấu hình; không thay thế được việc điều khiển nhân vật trực tiếp trong browser.

## Hạn chế còn lại

- Cần kiểm tra thủ công lối cửa và chuyển động nhân vật trên browser hỗ trợ WebGL.
- Cửa chưa kết nối sân chùa; giới hạn di chuyển hiện tại tiếp tục giữ nhân vật bên trong chánh điện.
- Không triển khai Step 1.7.4.
