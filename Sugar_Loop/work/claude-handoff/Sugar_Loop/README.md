# Sugar Loop — Slide & Match (V4)
## Bàn giao dự án cho Claude

### Mục tiêu
Tiếp tục phát triển một game match-3 chủ đề kẹo có nhận diện riêng. Gameplay cùng thể loại match-3, nhưng cơ chế chính là trượt vòng lặp toàn bộ hàng/cột thay vì đổi chỗ hai viên kẹo liền nhau. Không sao chép giao diện, asset hay level cụ thể của game khác.

### Chạy hiện tại
- Mở `Sugar_Loop.html` bằng trình duyệt hiện đại để chơi offline; không cần cài đặt, mạng hay backend.
- Mã nguồn có thể chỉnh sửa: mở `src/index.html` với `style.css`, `candy-art.js` và `game.js` để cùng thư mục.
- Sau khi sửa src, chạy `python3 build.py` để cập nhật HTML độc lập.
- Có Node.js: chạy `node tests/game.test.js` để kiểm tra logic.

### Quy tắc gameplay cần giữ
- Bàn 7×7, 6 loại kẹo dùng ảnh vẽ bằng Aria, nhúng trong `src/candy-art.js` (màu hồng, vàng, xanh lá, xanh dương, tím, cam); hình Canvas cũ là dự phòng khi ảnh chưa tải xong.
- Chạm/giữ một viên rồi kéo theo trục ngang/dọc để dịch toàn bộ hàng hoặc cột. Khóa trục theo hướng kéo chủ đạo.
- Kẹo đi khỏi mép xuất hiện ở mép đối diện (circular wrap); hỗ trợ kéo nhiều ô trong cùng một lần.
- Khi thả, làm tròn khoảng trượt về số ô nguyên. Một thao tác làm thay đổi bố cục tính một lượt, bất kể số ô hoặc có match hay không. Trượt bằng một vòng đầy đủ không tính lượt.
- Ghép tối thiểu 3 viên cùng màu theo hàng/cột; chuỗi thông thường không tính nối qua mép.
- Điểm: 50 điểm mỗi viên thực sự bị xóa, nhân số lần cascade trong cùng lượt. Kẹo rơi từ trên xuống và sinh kẹo mới; tự xử lý chuỗi tiếp theo.
- Ghép 4 viên ngang tạo special H (nổ cả hàng), ghép 4 viên dọc tạo special V (nổ cả cột).
- Hai chuỗi giao nhau thành T/L (hoặc chữ thập) tạo special CROSS (nổ hàng + cột). Chuỗi thẳng từ 5 trở lên được ưu tiên tạo special ALL (cầu vồng).
- Ghép 5 viên cùng màu tạo ALL, kích hoạt xóa cả 49 ô, không chỉ một màu.
- Kẹo mới được giữ lại sau khi tạo. Kẹo đặc biệt cũ kích hoạt khi tham gia match hoặc nằm trong vùng nổ. Mỗi kẹo old special chỉ kích hoạt một lần/vụ nổ; các vụ nổ chạm nhau tạo combo dây chuyền. Chạm trực tiếp special cũng kích hoạt (tốn một lượt).
- Hình dạng special được vẽ trên candy; có hiệu ứng beam dọc/ngang, rainbow flash, particles, combo text, sound tùy chọn.

### Các màn đã có (không xóa khi mở rộng)
1. **Ghép 5 · Cầu vồng** (mặc định): 8 lượt; layout cố định. Kéo hàng thứ tư sang phải 1 ô để ghép đúng 5 viên vàng theo cột thứ tư (5 ô liên tiếp). Sau đó chạm rainbow vừa tạo để nổ toàn bàn. Hai nhiệm vụ: ghép 5 và kích hoạt.
2. **Ghép T/L**: 8 lượt; layout cố định. Kéo hàng thứ tư sang phải 1 ô ra hình L, hoặc 2 ô ra T. Chạm cross để nổ đồng thời hàng/cột. Hai nhiệm vụ: tạo và kích hoạt.
3. **Màn thường**: layout ngẫu nhiên, 24 lượt, mục tiêu 2500 điểm. Bàn bắt đầu không có match tự động và luôn có nước đi. Có gợi ý, xáo bảng một lần và chơi lại.
- Mỗi mode reset khi chuyển tab; nếu ván đã đi ít nhất một lượt thì hỏi xác nhận trước. Trong tutorial, sau mỗi nước chưa đúng game tự chỉ đường quay lại nhiệm vụ (lượt vẫn tính như thường); Hint dùng cùng logic này. Trong tutorial, nút xáo bảng đưa về layout mẫu.
- Bố cục responsive desktop/mobile, có touch/pointer, bàn phím: phím mũi tên chọn ô, Shift + mũi tên trượt một ô, Enter/Space kích hoạt special được chọn.

### Kiến trúc source
- `src/index.html`: HUD, mode selector, canvas, trạng thái, nút điều khiển, dialog, giải thích special.
- `src/style.css`: theme tím đậm / mint, các thành phần giao diện, responsive. Khối cuối file giữ HUD, bàn kẹo và nút trong một màn hình: `.board-slot` lấy phần chiều cao còn lại.
- `src/candy-art.js`: ảnh 6 viên kẹo, 3 dải kem đặc biệt và kẹo cầu vồng (WebP dạng data URI).
- `src/game.js`: logic thuần và giao diện Canvas. Mã tile là số: màu = t % 6, power = floor(t / 6); -1 là ô trống. POWER NONE=0, H=1, V=2, ALL=3, CROSS=4.
- Các hàm thuần xuất qua module.exports cho test: matches, matchRuns, planMatches, specialPlan, rotated, findMove, makeBoard, collapse, makeEasyBoard, makeRainbowBoard, findCrossMove, findRainbowMove, powerIndex.
- planMatches gom các run giao nhau, tạo bonus nếu hợp lệ, mở rộng hits qua special cũ. collapse thực hiện gravity và kế hoạch animation.
- Các layout tutorial đã dựng trong EASY_LAYOUT và RAINBOW_LAYOUT; giữ chúng để dễ kiểm thử.
- Không cần thư viện ngoài, asset ngoài hoặc dữ liệu tài khoản. Không có backend.

### Kiểm thử và giới hạn hiện tại
- Logic đã được kiểm tra bằng Node: wrap ngang/dọc, ghép 3/4/5, T/L, cascade/gravity, phản ứng dây chuyền, xóa 49 ô, cả hai tutorial một lần kéo.
- Chưa xác nhận trực quan trên trình duyệt (môi trường preview trước đó bị chặn). Hãy ưu tiên chạy thử thực tế, kiểm tra touch/mobile, hướng kéo và animation.
- Phiên bản đang là prototype, chưa có map tiến trình, nhiều level, lưu game hoặc cân bằng kinh tế.

### Prompt tiếp tục cho Claude
Bạn là game developer phụ trách Sugar Loop. Hãy đọc toàn bộ mã nguồn và tài liệu, xác nhận rằng gameplay vòng lặp là tính năng cốt lõi, không đổi thành swap hai candy. Kiểm tra build hiện tại, giữ nguyên ba chế độ và bốn loại special. Tiếp tục nâng cấp theo yêu cầu tiếp theo của tôi; không tự thay đổi luật gameplay, mục tiêu level hoặc asset khi chưa được yêu cầu. Ưu tiên test logic, thao tác mobile, animation mượt, khả năng mở rộng level. Giữ bản độc lập HTML chạy offline và cập nhật các test khi sửa gameplay.
