# Sugar Loop — Slide & Match (V4)
## Bàn giao dự án cho Claude

### Mục tiêu
Tiếp tục phát triển một game match-3 chủ đề kẹo có nhận diện riêng. Gameplay cùng thể loại match-3, nhưng cơ chế chính là trượt vòng lặp toàn bộ hàng/cột thay vì đổi chỗ hai viên kẹo liền nhau. Không sao chép giao diện, asset hay level cụ thể của game khác.

### Chạy hiện tại
- Mở `Sugar_Loop.html` bằng trình duyệt hiện đại để chơi offline; không cần cài đặt, mạng hay backend.
- Mã nguồn có thể chỉnh sửa: mở `src/index.html` với `style.css` và `game.js` để cùng thư mục.
- Sau khi sửa src, chạy `python3 build.py` để cập nhật HTML độc lập.
- Có Node.js: chạy `node tests/game.test.js` để kiểm tra logic.

### Quy tắc gameplay cần giữ
- Bàn 7×7, 6 loại kẹo được vẽ bằng Canvas (màu hồng, vàng, xanh mint, xanh dương, tím, cam).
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
- Mỗi mode reset khi chuyển tab. Hint ưu tiên special theo nhiệm vụ. Trong tutorial, nút xáo bảng đưa về layout mẫu.
- Bố cục responsive desktop/mobile, có touch/pointer, bàn phím: phím mũi tên chọn ô, Shift + mũi tên trượt một ô, Enter/Space kích hoạt special được chọn.

### Kiến trúc source
- `src/index.html`: HUD, mode selector, canvas, trạng thái, nút điều khiển, dialog, giải thích special.
- `src/style.css`: theme tím đậm / mint, các thành phần giao diện, responsive.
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


## Mã nguồn HTML độc lập đầy đủ
Lưu nguyên nội dung trong code block này thành Sugar_Loop.html. CSS và JavaScript được nhúng đầy đủ.

```html
<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#171338"><title>Sugar Loop — Slide & Match</title><meta name="description" content="Trượt hàng hoặc cột theo vòng lặp để ghép kẹo."><style>*{box-sizing:border-box} :root{--bg:#171338;--panel:#29234c;--muted:#b9b0d9;--cream:#fbf7ff;--mint:#86f4d2;--lavender:#a78dff;--gold:#ffdb81}html,body{margin:0;min-height:100%;font-family:ui-rounded,'Avenir Next','Segoe UI',system-ui,sans-serif;color:var(--cream);background:#171338}body{background:radial-gradient(ellipse at 12% 10%,#4e347b 0%,transparent 40%),radial-gradient(ellipse at 100% 70%,#143e55 0%,transparent 44%),linear-gradient(130deg,#1d173d,#151332 66%);min-height:100dvh}button,a{-webkit-tap-highlight-color:transparent}button{font:inherit;color:inherit;cursor:pointer;border:0}button:disabled{cursor:default;opacity:.5}button:focus-visible,canvas:focus-visible{outline:3px solid #86f4d2;outline-offset:3px}button:not(:disabled):active{transform:scale(.96)}.shell{width:min(1120px,100%);margin:0 auto;padding:28px 30px 14px}header{display:flex;align-items:center;justify-content:space-between;margin:0 0 32px;max-width:1040px;margin-inline:auto}.brand{display:flex;gap:12px;align-items:center;text-decoration:none;font-weight:1000;letter-spacing:-1.5px;font-size:28px;color:white;line-height:.85}.brand small{font-size:10px;letter-spacing:3px;display:block;margin-top:9px;color:#baabd9}.brand-accent{color:#8af5d2}.logo{width:49px;height:49px;border-radius:17px;background:linear-gradient(150deg,#b7a4ff,#7055ef);box-shadow:0 5px 0 #4a36a4,inset 0 2px 0 #e9e0ff80;display:grid;place-items:center;transform:rotate(-7deg)}.logo i{width:30px;height:19px;border:5px solid #f4eaff;border-radius:70%;transform:rotate(-36deg);box-shadow:0 2px 2px #0003}.logo i:after{content:"";display:block;width:7px;height:7px;background:#a5ffdd;border-radius:50%;position:absolute;right:-4px;top:-5px}.header-actions{display:flex;gap:10px}.icon-btn{width:43px;height:43px;background:#ffffff10;border:1px solid #ffffff23;border-radius:15px;font-weight:800;font-size:21px;box-shadow:0 3px 0 #0002}.icon-btn[aria-pressed=true]{color:#86f4d2;background:#86f4d21b}
main{display:grid;grid-template-columns:minmax(0,560px) minmax(0,330px);gap:56px;align-items:center;justify-content:center}.game-area{min-width:0}.level{display:flex;justify-content:center;align-items:center;gap:9px;color:#d9c7fb;font-weight:800;font-size:12px;letter-spacing:1.6px;margin-bottom:12px}.level-dot{height:8px;width:8px;display:block;border-radius:50%;background:#80f0cc;box-shadow:0 0 12px #80f0cc80}.level-divider{height:12px;width:1px;background:#ffffff3d}.level span:last-child{color:#fff;letter-spacing:.4px;text-transform:none}
.stats{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px}.stat{background:linear-gradient(150deg,#43336099,#2a224ed9);border:1px solid #ffffff1e;border-radius:16px;box-shadow:0 4px 0 #100e2880;padding:12px 8px;text-align:center}.stat span{display:block;font-size:11px;font-weight:850;color:#c7bcdf;letter-spacing:1.4px}.stat strong{display:block;font-size:31px;font-weight:950;line-height:1.16;margin-top:3px;font-variant-numeric:tabular-nums}.target-stat strong{color:#ffd98a}.moves{background:linear-gradient(145deg,#7056bc,#4e388d);border-color:#c1affe45}.moves strong{color:#fff}.moves.low strong{color:#ffb78d}.goal-line{display:flex;align-items:center;gap:12px;margin:12px 6px 10px}.progress{height:10px;border-radius:20px;flex:1;background:#0e102a;box-shadow:inset 0 2px 3px #0008;border:1px solid #ffffff18;overflow:hidden}.progress>div{height:100%;width:0;background:linear-gradient(90deg,#69d9c0,#b3ffe0);border-radius:20px;box-shadow:inset 0 2px 1px #fff5;transition:width .4s ease}.goal-line>span{font-size:12px;font-weight:800;color:#92f4d7;width:38px;text-align:right}
.board-wrap{position:relative;border:1px solid #b8a1ff48;box-shadow:0 12px 40px #0d092d90,inset 0 1px 1px #ffffff36;border-radius:27px;background:linear-gradient(135deg,#61519b,#3f3671 52%,#35436b);padding:21px;overflow:hidden}.board-wrap::before{content:"";position:absolute;inset:8px;border:1px solid #ffffff12;border-radius:22px;pointer-events:none}#board{display:block;width:100%;aspect-ratio:1;touch-action:none;cursor:grab;border-radius:12px;position:relative;outline-offset:2px;background:#1b1941}#board.dragging{cursor:grabbing}.rail{position:absolute;display:flex;align-items:center;justify-content:space-around;color:#d6caff9c;pointer-events:none;font-size:16px;font-weight:900;line-height:1}.rail-top,.rail-bottom{left:26px;right:26px;height:20px}.rail-top{top:0}.rail-bottom{bottom:0}.rail-left,.rail-right{top:26px;bottom:26px;width:21px;flex-direction:column}.rail-left{left:0}.rail-right{right:0}.board-wrap.horiz .rail-top,.board-wrap.horiz .rail-bottom,.board-wrap.vert .rail-left,.board-wrap.vert .rail-right{color:#a5ffe2;text-shadow:0 0 9px #a5ffe2}.status{height:35px;display:flex;align-items:center;justify-content:center;font-size:13px;color:#d8ceec;text-align:center;font-weight:600;margin:6px 0 0}.tools{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}.tool-btn{background:linear-gradient(145deg,#413660,#30294c);border:1px solid #ffffff1b;border-radius:15px;box-shadow:0 4px 0 #110e28aa;display:flex;align-items:center;text-align:left;gap:8px;padding:9px 9px;font-size:14px;font-weight:850;min-width:0}.tool-btn small{display:block;font-size:11px;color:#bcb1db;font-weight:650;margin-top:2px}.tool-btn>span:last-child{white-space:nowrap}.tool-icon{flex:0 0 33px;height:33px;display:grid;place-items:center;border-radius:11px;font-size:23px;line-height:1;font-weight:900;box-shadow:inset 0 1px 0 #ffffff60,0 3px 0 #0003;color:#1f1b42}.hint-icon{background:#ffdb81}.shuffle-icon{background:#8bf4d0}.reset-icon{background:#cbb6ff}
.info-area{padding:0 0 12px;align-self:center}.eyebrow{display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:2px;font-weight:900;color:#a5ffda}.orb{width:10px;height:10px;background:#8bf4d0;box-shadow:0 0 16px #8bf4d080;border-radius:50%}h1{font-size:clamp(42px,5.5vw,70px);line-height:.99;letter-spacing:-3.5px;margin:17px 0 20px;font-weight:1000}h1 em{font-style:normal;color:#9df8d6}.info-area>p{font-size:16px;line-height:1.55;color:#d4c8ee;margin:0 0 25px;max-width:310px}.how-card{background:#17153672;border:1px solid #ffffff20;border-radius:22px;padding:18px 20px;box-shadow:0 12px 32px #0d092b38}.how-card h2{font-size:16px;margin:0 0 12px;font-weight:850}.mini-board{position:relative;width:100%;background:#14132d;padding:6px;border-radius:11px;margin-bottom:17px;overflow:hidden}.mini-row{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin:3px;padding:2px 6px;opacity:.45}.mini-row.active{background:#a7f5d02b;border:1px solid #9df8d67d;border-radius:7px;opacity:1;animation:slidepulse 3s infinite}.mini-candy{width:24px;aspect-ratio:1;display:block;justify-self:center;box-shadow:inset 0 4px 3px #fff6,inset 0 -4px 3px #0003,0 3px 1px #0004;border-radius:9px}.c1{background:#ff709b}.c2{background:#ffcd65;border-radius:7px;transform:rotate(35deg) scale(.85)}.c3{background:#78eac9;border-radius:50%}.c4{background:#bb92ff;border-radius:14px 5px}.c5{background:#79abff;border-radius:8px}.mini-loop{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0px 4px;font-size:24px;color:#b0ffdf;font-weight:900;pointer-events:none;text-shadow:0 0 7px #0a1023}.mini-loop span{color:#fff;opacity:.6;font-size:24px}.rule{display:flex;gap:11px;margin-top:11px;align-items:flex-start}.rule>span{border:1px solid #a3fbd649;background:#80f0cc1b;display:grid;place-items:center;width:27px;height:27px;flex:0 0 27px;border-radius:9px;font-size:13px;font-weight:900;color:#a5ffda}.rule b{font-size:14px}.rule p{margin:3px 0;color:#bdb1d6;font-size:13px;line-height:1.4}.desktop-note{display:flex;align-items:center;gap:12px;margin:17px 0}.desktop-note>span{font-size:31px;color:#a1f6d9;font-weight:800}.desktop-note b{font-size:14px;display:block;color:#e5dbff}.desktop-note small{font-size:12px;color:#bcaed9}footer{text-align:center;margin:24px 0 0;font-size:11px;color:#aca0ca;font-weight:600;letter-spacing:.7px}
#combo{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) scale(.6);font-size:clamp(24px,6vw,45px);font-weight:1000;white-space:nowrap;color:#fff6bb;text-shadow:0 3px 0 #6742ad,0 6px 12px #100b3c;pointer-events:none;opacity:0;transition:.16s ease}#combo.show{opacity:1;transform:translate(-50%,-50%) scale(1)}dialog{border:1px solid #a997ff60;border-radius:25px;background:linear-gradient(140deg,#493972,#241d4c);color:white;width:min(410px,90vw);padding:0;box-shadow:0 20px 90px #0008}dialog::backdrop{background:#100b2bd9;backdrop-filter:blur(6px)}.dialog-inner{text-align:center;padding:28px}.modal-mark{width:74px;height:74px;margin:auto;background:#7355c7;border-radius:24px;display:grid;place-items:center;font-size:45px;font-weight:900;color:#a3ffda;box-shadow:0 5px 0 #523a9f}.dialog-inner h2{font-size:28px;margin:18px 0 12px}.dialog-inner p{color:#ded2f5;font-size:16px;line-height:1.6;white-space:pre-line}.primary{background:linear-gradient(#b5ffdb,#70e0bd);color:#24203e;display:block;width:100%;border-radius:14px;font-weight:950;padding:14px;box-shadow:0 5px 0 #398e79}.subtle{background:none;color:#d6c9ef;font-size:14px;margin-top:19px}.primary:active{transform:translateY(2px)}@keyframes slidepulse{0%,100%{box-shadow:0 0 0 0 #97f6cd00}50%{box-shadow:0 0 8px 1px #97f6cd58}}
@media(max-width:850px){.shell{padding:22px 19px 16px}header{margin-bottom:22px}main{grid-template-columns:minmax(0,505px);gap:28px}.info-area{padding:12px 2px 0}.info-area h1{font-size:40px;letter-spacing:-2px;line-height:1.05}.info-area h1 br{display:none}.info-area h1 em{white-space:nowrap}.info-area>p{max-width:100%;margin-bottom:15px}.mini-board{max-width:300px}.how-card{padding:16px 18px}.desktop-note{display:none}footer{margin-top:15px}.brand{font-size:24px}.logo{width:43px;height:43px;border-radius:14px}}
@media(max-width:420px){.shell{padding:16px 12px 12px}header{margin-bottom:22px}.icon-btn{width:38px;height:38px;border-radius:12px}.stats{gap:7px}.stat{padding:10px 5px;border-radius:14px}.stat strong{font-size:27px}.stat span{font-size:10px}.board-wrap{padding:17px;border-radius:22px}.rail-top,.rail-bottom{height:17px}.rail-left,.rail-right{width:17px}.tool-btn{padding:8px 5px;gap:5px;font-size:12px;border-radius:12px}.tool-icon{flex-basis:28px;height:28px;border-radius:9px;font-size:20px}.tool-btn small{font-size:10px}.status{font-size:12px}.logo{width:41px;height:41px}.info-area{padding-top:0}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}

.bonus-card{margin-top:14px;padding:15px 17px;border:1px solid #ffffff24;background:#241f44a8;border-radius:18px}.bonus-card h2{margin:0 0 12px;font-size:16px}.bonus-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 9px}.bonus-grid>div{display:grid;grid-template-columns:34px minmax(0,1fr);column-gap:7px;align-items:center}.bonus-grid b{font-size:12px;line-height:1.2}.bonus-grid small{font-size:11px;grid-column:2;color:#c9bcdf}.bonus-candy{grid-row:span 2;width:34px;height:34px;border-radius:12px;display:grid;place-items:center;font-size:22px;font-weight:950;color:#fff9e6;text-shadow:0 2px 2px #5231537a;box-shadow:inset 0 4px 6px #ffffff62,inset 0 -3px 4px #0004,0 3px 0 #120d35}.horizontal{background:linear-gradient(155deg,#ffb8d0,#ff4e8d)}.vertical{background:linear-gradient(155deg,#b4f9f1,#32b9a0)}.cross{background:linear-gradient(155deg,#ead0ff,#9459ed)}.rainbow{background:conic-gradient(#fd6a98,#ffc45f,#67dfb4,#71a3ff,#bf80ff,#fd6a98);border-radius:50%}.bonus-card p{color:#c8bcdf;font-size:12px;line-height:1.45;margin:14px 0 0}.status{min-height:42px;height:auto;padding:6px}.info-area{align-self:start}.info-area h1{font-size:clamp(39px,4.6vw,56px);margin:12px 0}.info-area>p{margin-bottom:16px}.how-card{padding:15px 17px}.mini-board{display:none}.info-area .desktop-note{margin-top:10px}@media(max-width:850px){.bonus-card{margin-top:12px}.info-area h1{font-size:40px}.how-card{padding:16px 18px}.bonus-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}

.mode-switch{display:flex;gap:6px;padding:4px;background:#17142e9c;border:1px solid #ffffff26;border-radius:14px;margin-bottom:13px}.mode-switch button{flex:1;border-radius:10px;background:transparent;padding:9px 6px;font-size:13px;font-weight:800;color:#bbb1dc}.mode-switch button[aria-pressed=true]{background:linear-gradient(130deg,#8af4d2,#52c8be);box-shadow:0 3px 0 #246e6d;color:#153646}.mission{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:4px 0 10px;padding:8px 11px;background:#211d42;border:1px solid #ffffff16;border-radius:12px}.mission[hidden]{display:none}.mission-title{font-size:12px;font-weight:850;color:#e6dbfc;margin-right:auto}.mission-step{display:flex;gap:5px;align-items:center;font-size:12px;font-weight:750;color:#c6badf}.mission-step i{font-style:normal;height:17px;width:17px;border:1px solid #ffffff3b;border-radius:6px;display:grid;place-items:center;color:transparent;font-size:11px}.mission-step.done{color:#9cf9d6}.mission-step.done i{color:#132c32;background:#86f4d2;border-color:#86f4d2}.level{margin-bottom:9px}.goal-line{margin-bottom:7px}.mission-step+.mission-step{margin-left:5px}@media(max-width:420px){.mission-title{font-size:11px}.mission-step{font-size:11px}.mission{padding:7px 8px;gap:5px}.mode-switch button{padding:7px;font-size:12px}}

.mode-switch button{min-width:0;white-space:normal;line-height:1.25}.target-stat strong{white-space:nowrap}@media(max-width:420px){.mode-switch button{font-size:11px}.target-stat strong{font-size:23px}}
</style></head>
<body>
<div class="shell">
<header><a class="brand" href="#" aria-label="Sugar Loop"><span class="logo"><i></i></span><span>SUGAR<span class="brand-accent">LOOP</span><small>SLIDE & MATCH</small></span></a><div class="header-actions"><button class="icon-btn" id="sound" aria-label="Bật âm thanh" title="Âm thanh">♬</button><button class="icon-btn" id="help" aria-label="Hướng dẫn" title="Hướng dẫn">?</button></div></header>
<main>
<section class="game-area">
<div class="mode-switch" role="group" aria-label="Chọn chế độ"><button id="modeRainbow" aria-pressed="true">Ghép 5 · Cầu vồng</button><button id="modeEasy" aria-pressed="false">Ghép T / L</button><button id="modeClassic" aria-pressed="false">Màn thường</button></div>
<div class="level"><span class="level-dot"></span><span id="levelName">Màn dễ · Cầu vồng</span></div>
<div class="stats"><div class="stat"><span>ĐIỂM</span><strong id="score">0</strong></div><div class="stat target-stat"><span id="targetLabel">NHIỆM VỤ</span><strong id="targetValue">5 KẸO</strong></div><div class="stat moves"><span>LƯỢT CÒN</span><strong id="moves">8</strong></div></div>
<div class="goal-line"><div id="progress" class="progress" role="progressbar" aria-label="Tiến độ điểm" aria-valuemin="0" aria-valuemax="2500" aria-valuenow="0"><div id="bar"></div></div><span id="percent">0/2</span></div>
<div id="mission" class="mission"><span class="mission-title">Nhiệm vụ</span><div id="stepCreate" role="checkbox" aria-checked="false" class="mission-step"><i>✓</i><span id="stepCreateText">Ghép 5 viên</span></div><div id="stepBlast" role="checkbox" aria-checked="false" class="mission-step"><i>✓</i><span id="stepBlastText">Nổ toàn bàn</span></div></div>
<div class="board-wrap"><div class="rail rail-top"><span>⇄</span><span>⇄</span><span>⇄</span></div><div class="rail rail-left"><span>↕</span><span>↕</span><span>↕</span></div><canvas id="board" width="700" height="700" aria-label="Bàn kẹo 7 nhân 7. Chạm và kéo hàng hoặc cột." tabindex="0"></canvas><div class="rail rail-right"><span>↕</span><span>↕</span><span>↕</span></div><div class="rail rail-bottom"><span>⇄</span><span>⇄</span><span>⇄</span></div><div id="combo" aria-live="polite"></div></div>
<div class="status" id="status" aria-live="polite">Kéo hàng 4 sang phải 1 ô để ghép 5 viên vàng ở cột 4.</div>
<div class="tools"><button id="hint" class="tool-btn"><span class="tool-icon hint-icon">✦</span><span>Gợi ý<small>Miễn phí</small></span></button><button id="shuffle" class="tool-btn"><span class="tool-icon shuffle-icon">⤨</span><span>Xáo bảng<small id="shuffleCount">1 lần</small></span></button><button id="reset" class="tool-btn"><span class="tool-icon reset-icon">↻</span><span>Chơi lại<small id="resetName">Màn dễ</small></span></button></div>
</section>
<aside class="info-area"><div class="eyebrow"><span class="orb"></span> CƠ CHẾ MỚI</div><h1>Kéo trượt.<br><em>Vòng lặp.</em><br>Ghép kẹo!</h1><p>Không cần đổi chỗ hai viên. Bạn điều khiển cả một hàng hoặc cột.</p>
<div class="how-card"><h2>Chơi như thế nào?</h2><div class="mini-board" aria-hidden="true"><div class="mini-row"><i class="mini-candy c1"></i><i class="mini-candy c2"></i><i class="mini-candy c3"></i><i class="mini-candy c4"></i><i class="mini-candy c5"></i></div><div class="mini-row active"><i class="mini-candy c5"></i><i class="mini-candy c3"></i><i class="mini-candy c1"></i><i class="mini-candy c2"></i><i class="mini-candy c4"></i></div><div class="mini-row"><i class="mini-candy c3"></i><i class="mini-candy c5"></i><i class="mini-candy c1"></i><i class="mini-candy c4"></i><i class="mini-candy c2"></i></div><div class="mini-loop">⟲ <span>⇆</span> ⟳</div></div>
<div class="rule"><span>1</span><div><b>Giữ và kéo</b><p>Chọn một viên, kéo cả hàng hoặc cột theo ý bạn.</p></div></div><div class="rule"><span>2</span><div><b>Trượt vượt biên</b><p>Kẹo ra khỏi mép sẽ xuất hiện lại ở mép đối diện.</p></div></div><div class="rule"><span>3</span><div><b>Thả để ghép</b><p>Ghép ít nhất 3 viên cùng loại để ghi điểm.</p></div></div></div>
<div class="bonus-card"><h2>Kẹo đặc biệt</h2><div class="bonus-grid"><div><span class="bonus-candy horizontal">↔</span><b>Ghép 4 ngang</b><small>Nổ cả hàng</small></div><div><span class="bonus-candy vertical">↕</span><b>Ghép 4 dọc</b><small>Nổ cả cột</small></div><div><span class="bonus-candy cross">+</span><b>Ghép T / L</b><small>Nổ chữ thập</small></div><div><span class="bonus-candy rainbow">✦</span><b>Ghép 5</b><small>Nổ mọi màu</small></div></div><p>Chạm kẹo đặc biệt để kích hoạt hoặc ghép chúng vào chuỗi. Vụ nổ chạm kẹo đặc biệt khác sẽ tạo combo liên hoàn.</p></div>
<div class="desktop-note"><span>∞</span><div><b>Một lần kéo = một lượt</b><small>Trượt bao nhiêu ô cũng được.</small></div></div></aside>
</main>
<footer>Prototype · Sugar Loop</footer></div>
<dialog id="modal"><div class="dialog-inner"><div class="modal-mark" id="modalMark">∞</div><h2 id="modalTitle">Hướng dẫn</h2><p id="modalText"></p><button id="modalAction" class="primary">Chơi ngay</button><button id="modalClose" class="subtle">Đóng</button></div></dialog>
<script>'use strict';
const N=7,C=100,W=N*C,TYPES=6,GOAL=2500,MAX_MOVES=24;
const palette=[
{light:'#ffb3cf',base:'#ff5d9b',dark:'#c62b67',glow:'#ffedf6',shape:'berry'},
{light:'#ffe7a0',base:'#ffbd43',dark:'#df801e',glow:'#fff9d9',shape:'diamond'},
{light:'#baffdf',base:'#52dcb6',dark:'#169d84',glow:'#ecfff4',shape:'ring'},
{light:'#c5dcff',base:'#5e95ff',dark:'#355acd',glow:'#f2f6ff',shape:'capsule'},
{light:'#e3c8ff',base:'#aa76f5',dark:'#773ac6',glow:'#faf1ff',shape:'flower'},
{light:'#ffc3a0',base:'#ff8961',dark:'#cf4b3d',glow:'#fff0df',shape:'star'}];
const mod=(x,n=N)=>(x%n+n)%n;
const randomType=()=>Math.floor(Math.random()*TYPES);
const POWER={NONE:0,H:1,V:2,ALL:3,CROSS:4};
const color=t=>t<0?-1:t%TYPES;
const power=t=>t<0?0:Math.floor(t/TYPES);
const makeSpecial=(t,p)=>color(t)+p*TYPES;
const namePower=p=>({1:'Nổ ngang',2:'Nổ dọc',3:'Cầu vồng',4:'Nổ chữ thập'}[p]||'');
function matchRuns(b){
 const runs=[];
 for(let r=0;r<N;r++)for(let c=0;c<N;){
  let t=color(b[r][c]),j=c+1;while(j<N&&color(b[r][j])===t)j++;
  if(t>=0&&j-c>=3)runs.push({axis:'x',cells:Array.from({length:j-c},(_,k)=>r*N+c+k)});c=j;
 }
 for(let c=0;c<N;c++)for(let r=0;r<N;){
  let t=color(b[r][c]),j=r+1;while(j<N&&color(b[j][c])===t)j++;
  if(t>=0&&j-r>=3)runs.push({axis:'y',cells:Array.from({length:j-r},(_,k)=>(r+k)*N+c)});r=j;
 }
 return runs;
}
function matches(b){return new Set(matchRuns(b).flatMap(r=>r.cells))}
function expandBlast(b,initial,protectedCells=new Set()){
 const hits=new Set([...initial].filter(i=>!protectedCells.has(i))),queue=[...hits],effects=[],activated=new Set();
 for(let q=0;q<queue.length;q++){
  let i=queue[q],r=Math.floor(i/N),c=i%N,p=power(b[r][c]);if(!p||activated.has(i))continue;
  activated.add(i);effects.push({i,r,c,p});let blast=[];
  if(p===POWER.H||p===POWER.CROSS)for(let x=0;x<N;x++)blast.push(r*N+x);
  if(p===POWER.V||p===POWER.CROSS)for(let y=0;y<N;y++)blast.push(y*N+c);
  if(p===POWER.ALL)for(let k=0;k<N*N;k++)blast.push(k);
  for(let k of blast)if(!hits.has(k)&&!protectedCells.has(k)){hits.add(k);queue.push(k)}
 }
 return {hits,effects,creations:new Map()};
}
function planMatches(b,preferred=-1){
 const runs=matchRuns(b),groups=[];
 for(const run of runs){
  let group={runs:[run],cells:new Set(run.cells)};
  for(let i=groups.length-1;i>=0;i--)if([...groups[i].cells].some(k=>group.cells.has(k))){
   group.runs.push(...groups[i].runs);for(let k of groups[i].cells)group.cells.add(k);groups.splice(i,1);
  }
  groups.push(group);
 }
 const all=new Set(runs.flatMap(r=>r.cells)),creations=new Map();
 for(let g of groups){
  let longest=g.runs.reduce((a,b)=>a.cells.length>=b.cells.length?a:b);
  let p=longest.cells.length>=5?POWER.ALL:g.runs.length>1?POWER.CROSS:longest.cells.length===4?(longest.axis==='x'?POWER.H:POWER.V):POWER.NONE;
  if(!p)continue;
  let eligible=[...g.cells].filter(i=>!power(b[Math.floor(i/N)][i%N]));
  if(!eligible.length)continue;
  let intersection=g.runs.length>1?eligible.find(i=>g.runs.filter(r=>r.cells.includes(i)).length>=2):undefined;
  let anchor=eligible.includes(preferred)?preferred:intersection??eligible[Math.floor(eligible.length/2)];
  creations.set(anchor,makeSpecial(b[Math.floor(anchor/N)][anchor%N],p));
 }
 let plan=expandBlast(b,all,new Set(creations.keys()));plan.creations=creations;return plan;
}
function specialPlan(b,i){return expandBlast(b,new Set([i]))}
function specialIndex(b){for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(power(b[r][c]))return r*N+c;return -1}
function rotated(b,axis,index,shift){
 const out=b.map(r=>r.slice());
 if(axis==='x') for(let c=0;c<N;c++) out[index][mod(c+shift)]=b[index][c];
 else for(let r=0;r<N;r++) out[mod(r+shift)][index]=b[r][index];
 return out;
}
function findMove(b){
 let best=null,bestRank=0;
 for(let s of [1,-1,2,-2,3,-3])for(let axis of ['x','y'])for(let index=0;index<N;index++){
  const runs=matchRuns(rotated(b,axis,index,s));if(!runs.length)continue;
  const hits=new Set(runs.flatMap(r=>r.cells)),largest=Math.max(...runs.map(r=>r.cells.length));
  let rank=largest*100+hits.size*2-Math.abs(s);if(rank>bestRank){bestRank=rank;best={axis,index,shift:s,hits,largest}}
 }
 return best;
}
const EASY_MOVES=8;
const EASY_LAYOUT=[
 [2,4,4,2,3,5,3],
 [0,2,1,3,3,5,0],
 [1,4,4,5,4,0,1],
 [2,2,1,3,1,1,2],
 [2,1,2,1,1,2,5],
 [5,4,2,2,3,2,4],
 [4,2,3,1,5,4,0]
];
const RAINBOW_LAYOUT=[
 [2,4,3,4,1,1,0],
 [0,4,0,1,4,2,3],
 [5,2,4,1,2,3,3],
 [0,2,1,0,1,1,2],
 [3,4,4,1,0,1,4],
 [3,4,0,1,5,5,0],
 [5,1,0,2,1,2,3]
];
function makeEasyBoard(){return EASY_LAYOUT.map(row=>row.slice())}
function makeRainbowBoard(){return RAINBOW_LAYOUT.map(row=>row.slice())}
function findPowerMove(b,wanted){
 for(let shift of [1,-1,2,-2,3,-3])for(let axis of ['x','y'])for(let index=0;index<N;index++){
  const next=rotated(b,axis,index,shift),plan=planMatches(next);
  if([...plan.creations.values()].some(t=>power(t)===wanted))return {axis,index,shift,largest:wanted===POWER.ALL?5:3,targetPower:wanted};
 }
 return null;
}
function findCrossMove(b){return findPowerMove(b,POWER.CROSS)}
function findRainbowMove(b){return findPowerMove(b,POWER.ALL)}
function powerIndex(b,wanted){return b.flat().findIndex(t=>power(t)===wanted)}
function crossIndex(b){return powerIndex(b,POWER.CROSS)}
function makeBoard(){
 let b;
 do{
 b=Array.from({length:N},()=>Array(N).fill(-1));
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){
  let t;do{t=randomType()}while((c>=2&&b[r][c-1]===t&&b[r][c-2]===t)||(r>=2&&b[r-1][c]===t&&b[r-2][c]===t));
  b[r][c]=t;
 }
 }while(!findMove(b));
 return b;
}
function collapse(b){
 const out=Array.from({length:N},()=>Array(N).fill(-1)),moves=[];
 for(let c=0;c<N;c++){
  let dest=N-1;
  for(let r=N-1;r>=0;r--)if(b[r][c]>=0){out[dest][c]=b[r][c];moves.push({r:dest,c,t:b[r][c],from:r});dest--}
  let k=0;while(dest>=0){const t=randomType();out[dest][c]=t;moves.push({r:dest,c,t,from:-(++k)});dest--}
 }
 return {board:out,moves};
}
if(typeof module!=='undefined') module.exports={N,POWER,color,power,makeSpecial,matches,matchRuns,planMatches,specialPlan,specialIndex,rotated,findMove,makeBoard,collapse,makeEasyBoard,findCrossMove,crossIndex,makeRainbowBoard,findRainbowMove,powerIndex};
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id),canvas=$('board'),ctx=canvas.getContext('2d'),wrap=document.querySelector('.board-wrap');
let gameMode='rainbow',trainingMade=false,trainingBlasted=false;
let board=makeRainbowBoard(),score=0,movesLeft=EASY_MOVES,shuffles=1,busy=false,ended=false,drag=null,guide={axis:'x',index:3,shift:1,targetPower:POWER.ALL},sel=null,audioOn=false,audio,comboTimer,run=0;
const isTraining=()=>gameMode!=='classic';
const isRainbow=()=>gameMode==='rainbow';
const wantedPower=()=>isRainbow()?POWER.ALL:POWER.CROSS;
const trainingBoard=()=>isRainbow()?makeRainbowBoard():makeEasyBoard();
const trainingLayout=()=>isRainbow()?RAINBOW_LAYOUT:EASY_LAYOUT;
let canvasScale=Math.min(2,window.devicePixelRatio||1);canvas.width=W*canvasScale;canvas.height=W*canvasScale;ctx.scale(canvasScale,canvasScale);
function rr(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function fillRound(x,y,w,h,r,col){rr(x,y,w,h,r);ctx.fillStyle=col;ctx.fill()}
function shape(kind){
 ctx.beginPath();
 if(kind==='berry'){ctx.roundRect(-32,-32,64,64,20)}
 else if(kind==='diamond'){ctx.moveTo(0,-40);ctx.quadraticCurveTo(7,-41,13,-31);ctx.lineTo(34,-10);ctx.quadraticCurveTo(43,0,34,10);ctx.lineTo(12,34);ctx.quadraticCurveTo(0,44,-12,34);ctx.lineTo(-35,11);ctx.quadraticCurveTo(-44,0,-35,-11);ctx.lineTo(-12,-34);ctx.quadraticCurveTo(-5,-41,0,-40);ctx.closePath()}
 else if(kind==='ring'){ctx.arc(0,0,35,0,Math.PI*2)}
 else if(kind==='capsule'){ctx.roundRect(-35,-25,70,50,25)}
 else if(kind==='flower'){
   for(let i=0;i<=90;i++){let a=Math.PI*2*i/90-Math.PI/2;let rad=31+5*Math.cos(6*(a+Math.PI/2));const x=rad*Math.cos(a),y=rad*Math.sin(a);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath()
 }else{
   for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,rad=i%2===0?39:25;let x=rad*Math.cos(a),y=rad*Math.sin(a);let a2=a+Math.PI/5,rad2=i%2===0?25:39;let nx=rad2*Math.cos(a2),ny=rad2*Math.sin(a2);if(i===0)ctx.moveTo((x+nx)/2,(y+ny)/2);else ctx.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2)}ctx.closePath()
 }
}
function candy(x,y,t,scale=1,alpha=1){
 if(t<0)return;let p=palette[color(t)],bonus=power(t);ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.globalAlpha=alpha;
 if(bonus===POWER.ALL){
  ctx.shadowColor='#d7b9ff';ctx.shadowBlur=13;ctx.beginPath();ctx.arc(0,3,36,0,Math.PI*2);ctx.fillStyle='#241c55';ctx.fill();ctx.shadowBlur=0;
  for(let j=0;j<6;j++){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,35,j*Math.PI/3,(j+1)*Math.PI/3);ctx.closePath();ctx.fillStyle=palette[j].base;ctx.fill()}
  let g=ctx.createRadialGradient(-10,-14,4,0,0,36);g.addColorStop(0,'#ffffffad');g.addColorStop(.5,'#ffffff10');g.addColorStop(1,'#1e124d60');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,35,0,7);ctx.fill();ctx.strokeStyle='#fff6d9';ctx.lineWidth=2.5;ctx.stroke();
  ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.fillStyle='#fff8df';ctx.fill();ctx.fillStyle='#48306c';ctx.font='bold 24px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✦',0,0);ctx.restore();return
 }

 // The dark lower edge gives each crystal candy a solid, rounded profile.
 ctx.save();ctx.translate(0,7);ctx.shadowColor='#09091fba';ctx.shadowBlur=6;ctx.shadowOffsetY=4;shape(p.shape);ctx.fillStyle=p.dark;ctx.fill();ctx.restore();
 shape(p.shape);const g=ctx.createLinearGradient(-18,-35,22,36);g.addColorStop(0,p.light);g.addColorStop(.45,p.base);g.addColorStop(1,p.dark);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=1.3;ctx.strokeStyle=p.light+'d0';ctx.stroke();
 ctx.save();shape(p.shape);ctx.clip();const sh=ctx.createRadialGradient(-19,-24,1,-12,-20,48);sh.addColorStop(0,'#ffffffaa');sh.addColorStop(.42,'#ffffff38');sh.addColorStop(1,'#ffffff00');ctx.fillStyle=sh;ctx.fillRect(-45,-45,90,90);
 ctx.beginPath();ctx.ellipse(-12,-19,17,6,-.33,0,Math.PI*2);ctx.fillStyle=p.glow+'ac';ctx.fill();ctx.beginPath();ctx.ellipse(-23,-12,4,3,-.7,0,Math.PI*2);ctx.fillStyle='#ffffffb5';ctx.fill();
 if(p.shape==='ring'){const ring=ctx.createRadialGradient(0,0,2,0,0,24);ring.addColorStop(0,p.dark);ring.addColorStop(.63,p.dark);ring.addColorStop(.8,p.base);ring.addColorStop(1,p.light);ctx.fillStyle=ring;ctx.beginPath();ctx.arc(0,1,21,0,Math.PI*2);ctx.fill();ctx.fillStyle='#287c72';ctx.beginPath();ctx.arc(0,1,10,0,Math.PI*2);ctx.fill()}
 if(p.shape==='berry'){ctx.fillStyle='#fff3f42e';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(-12+i*12,7,4,0,7);ctx.fill()}}
 if(p.shape==='capsule'){ctx.strokeStyle='#cce7ff7a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-6,-17);ctx.lineTo(-6,17);ctx.stroke();ctx.strokeStyle='#2854b83e';ctx.beginPath();ctx.moveTo(2,-16);ctx.lineTo(2,16);ctx.stroke()}
 if(p.shape==='flower'){ctx.fillStyle='#f7d9ff8a';ctx.beginPath();ctx.arc(0,1,9,0,7);ctx.fill();ctx.fillStyle='#8349c8';ctx.beginPath();ctx.arc(0,1,5,0,7);ctx.fill()}
 if(p.shape==='diamond'){ctx.strokeStyle='#fff3ad6b';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(24,0);ctx.lineTo(0,24);ctx.lineTo(-24,0);ctx.closePath();ctx.stroke()}
 if(p.shape==='star'){ctx.fillStyle='#ffdfaa64';ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill()}
 if(bonus){
  ctx.save();ctx.strokeStyle='#fff8e7';ctx.lineWidth=9;ctx.lineCap='round';ctx.shadowColor='#fff5d8';ctx.shadowBlur=7;
  if(bonus===POWER.H||bonus===POWER.CROSS){ctx.beginPath();ctx.moveTo(-36,0);ctx.lineTo(36,0);ctx.stroke()}
  if(bonus===POWER.V||bonus===POWER.CROSS){ctx.beginPath();ctx.moveTo(0,-36);ctx.lineTo(0,36);ctx.stroke()}
  ctx.restore();
 }
 ctx.restore();
 if(bonus){ctx.beginPath();ctx.arc(29,-29,11,0,7);ctx.fillStyle='#fff0a3';ctx.fill();ctx.strokeStyle='#8d5d31';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#63426b';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(bonus===POWER.H?'↔':bonus===POWER.V?'↕':'+',29,-29)}
 ctx.restore();
}
function base(){
 ctx.clearRect(0,0,W,W);ctx.fillStyle='#191739';ctx.fillRect(0,0,W,W);
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){let col=(r+c)%2?'#282449':'#302b53';fillRound(c*C+3,r*C+3,C-6,C-6,13,col)}
}
function lineHighlight(axis,idx,col='#8df6d3'){
 ctx.save();ctx.fillStyle=col+'24';ctx.strokeStyle=col+'cc';ctx.lineWidth=3;
 let x=axis==='x'?2:idx*C+2,y=axis==='x'?idx*C+2:2,w=axis==='x'?W-4:C-4,h=axis==='x'?C-4:W-4;
 rr(x,y,w,h,14);ctx.fill();ctx.stroke();ctx.restore()
}
function render(opts={}){
 base();const active=opts.slide||drag;
 if(active?.axis)lineHighlight(active.axis,active.index);
 else if(guide?.axis)lineHighlight(guide.axis,guide.index,'#ffd77b');
 ctx.save();ctx.beginPath();ctx.rect(0,0,W,W);ctx.clip();
 if(opts.falls){
  for(let f of opts.falls)candy(f.c*C+C/2,(f.from+(f.r-f.from)*opts.p)*C+C/2,f.t)
 }else{
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){
   let t=board[r][c],x=c*C+C/2,y=r*C+C/2;
   if(active?.axis==='x'&&r===active.index){let u=mod(x+active.delta,W);for(let k=-1;k<=1;k++)candy(u+k*W,y,t)}
   else if(active?.axis==='y'&&c===active.index){let u=mod(y+active.delta,W);for(let k=-1;k<=1;k++)candy(x,u+k*W,t)}
   else if(opts.clear?.has(r*N+c))candy(x,y,t,1-opts.p*.76,1-opts.p);
   else candy(x,y,t)
  }
 }
 if(opts.effects?.length){
  const f=1-opts.p,flash=Math.sin(Math.PI*opts.p)*.75;
  for(const e of opts.effects){
   const x=e.c*C+C/2,y=e.r*C+C/2;
   const beam=(ax)=>{let grad=ax==='x'?ctx.createLinearGradient(0,y-40,0,y+40):ctx.createLinearGradient(x-40,0,x+40,0);grad.addColorStop(0,'#fff4a400');grad.addColorStop(.5,'#fff7c9');grad.addColorStop(1,'#fff4a400');ctx.globalAlpha=flash;ctx.fillStyle=grad;if(ax==='x')ctx.fillRect(0,y-40,W,80);else ctx.fillRect(x-40,0,80,W)};
   if(e.p===POWER.H||e.p===POWER.CROSS)beam('x');
   if(e.p===POWER.V||e.p===POWER.CROSS)beam('y');
   if(e.p===POWER.ALL){
    ctx.globalAlpha=flash*.8;const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(W/2,opts.p*W*1.5));g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#ffc8f3');g.addColorStop(.7,'#b8ffeb');g.addColorStop(1,'#8c9bff00');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);
   }
  }
  ctx.globalAlpha=1;
 }
 if(opts.clear&&opts.p>0){
  for(let i of opts.clear){
   const x=(i%N)*C+C/2,y=(Math.floor(i/N))*C+C/2,t=board[Math.floor(i/N)][i%N],p=palette[color(t)]||palette[0];
   for(let j=0;j<6;j++){let a=j*Math.PI/3+(i%7)*.23;let d=opts.p*(26+j*2);ctx.globalAlpha=(1-opts.p)*.9;ctx.fillStyle=j%2?'#fff5d5':p.light;ctx.beginPath();ctx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,Math.max(1,5*(1-opts.p)),0,7);ctx.fill()}
  }
  ctx.globalAlpha=1;
 }
 if(sel&&!active&&!opts.falls){ctx.strokeStyle='#e1fcee';ctx.lineWidth=3;rr(sel.c*C+4,sel.r*C+4,C-8,C-8,12);ctx.stroke()}
 ctx.restore()
}
function showStatus(s){$('status').textContent=s}
function update(){
 const easy=isTraining(),rainbow=isRainbow(),step=trainingBlasted?2:trainingMade?1:0;
 $('score').textContent=score.toLocaleString('vi-VN');$('moves').textContent=movesLeft;$('moves').parentElement.classList.toggle('low',movesLeft<=2);
 $('targetLabel').textContent=easy?'NHIỆM VỤ':'MỤC TIÊU';$('targetValue').textContent=easy?(rainbow?'5 KẸO':'T / L'):'2.500';
 $('levelName').textContent=easy?(rainbow?'Màn dễ · Cầu vồng':'Màn dễ · Chữ T / L'):'Màn thường · Vườn kẹo';
 $('resetName').textContent=easy?(rainbow?'Ghép 5':'T / L'):'Màn thường';
 $('stepCreateText').textContent=rainbow?'Ghép 5 viên':'Tạo T / L';$('stepBlastText').textContent=rainbow?'Nổ toàn bàn':'Kích hoạt nổ';
 $('mission').hidden=!easy;
 $('stepCreate').classList.toggle('done',trainingMade);$('stepBlast').classList.toggle('done',trainingBlasted);
 $('stepCreate').setAttribute('aria-checked',String(trainingMade));$('stepBlast').setAttribute('aria-checked',String(trainingBlasted));
 $('modeEasy').setAttribute('aria-pressed',String(gameMode==='easy'));$('modeRainbow').setAttribute('aria-pressed',String(rainbow));$('modeClassic').setAttribute('aria-pressed',String(!easy));
 $('modeEasy').disabled=busy;$('modeRainbow').disabled=busy;$('modeClassic').disabled=busy;
 let p=easy?step*50:Math.min(100,Math.round(score/GOAL*100));$('bar').style.width=p+'%';$('percent').textContent=easy?step+'/2':p+'%';
 $('progress').setAttribute('aria-label',easy?'Tiến độ nhiệm vụ':'Tiến độ điểm');$('progress').setAttribute('aria-valuemax',easy?2:GOAL);$('progress').setAttribute('aria-valuenow',easy?step:Math.min(score,GOAL));$('shuffleCount').textContent=shuffles+' lần';
 $('hint').disabled=busy||ended;$('shuffle').disabled=busy||ended||!shuffles;$('reset').disabled=busy;
}
function beep(freq=440,duration=.08){
 if(!audioOn)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();
 let osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(freq,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(freq*1.25,audio.currentTime+duration);gain.gain.setValueAtTime(.085,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration)}catch(e){}
}
function combo(s){clearTimeout(comboTimer);$('combo').textContent=s;$('combo').classList.add('show');comboTimer=setTimeout(()=>$('combo').classList.remove('show'),700)}
function tween(ms,fn){return new Promise(resolve=>{const start=performance.now();function step(t){let p=Math.min(1,(t-start)/ms);fn(p);if(p<1)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)})}
function rail(axis){wrap.classList.toggle('horiz',axis==='x');wrap.classList.toggle('vert',axis==='y')}
function openModal(title,text,mark,action,close=true){$('modalTitle').textContent=title;$('modalText').textContent=text;$('modalMark').textContent=mark;$('modalAction').textContent=action.label;$('modalAction').onclick=()=>{$('modal').close();action.fn?.()};$('modalClose').style.display=close?'inline-block':'none';if(!$('modal').open)$('modal').showModal()}
function endGame(won){
 ended=true;update();
 let message;
 if(isRainbow())message=won?'Bạn đã ghép 5 viên cùng màu và kích hoạt kẹo cầu vồng, phá hủy toàn bộ 49 ô!':'Chưa hoàn thành nhiệm vụ. Kéo hàng 4 sang phải 1 ô để ghép 5 viên vàng, sau đó chạm vào kẹo cầu vồng.';
 else if(isTraining())message=won?'Bạn đã tạo và kích hoạt kẹo chữ T/L thành công! Thử lại để ghép hình còn lại.':'Bạn chưa hoàn thành nhiệm vụ. Kéo hàng 4 sang phải 1 ô để tạo L hoặc 2 ô để tạo T.';
 else message=won?'Bạn đã đạt mục tiêu '+score.toLocaleString('vi-VN')+' điểm.':'Bạn đạt '+score.toLocaleString('vi-VN')+' / '+GOAL.toLocaleString('vi-VN')+' điểm. Thử thêm lần nữa nhé!';
 openModal(won?'Tuyệt vời!':'Hết lượt rồi!',message,won?'★':'↻',{label:'Chơi lại',fn:reset},true)
}
async function resolveMatches(preferred=-1,initialPlan=null){
 let chain=0,plan=initialPlan||planMatches(board,preferred);
 while(plan.hits.size){
  chain++;let {hits,effects,creations}=plan,earned=hits.size*50*chain;score+=earned;
  if(isTraining()){
   if([...creations.values()].some(t=>power(t)===wantedPower()))trainingMade=true;
   if(effects.some(e=>e.p===wantedPower())){trainingMade=true;trainingBlasted=true}
  }
  update();
  let names=[...new Set([...creations.values()].map(t=>namePower(power(t))))];
  let all=effects.some(e=>e.p===POWER.ALL),multi=effects.length>1;
  combo(all?'RAINBOW BLAST!':multi?'SUPER COMBO!':effects.length?namePower(effects[0].p).toUpperCase()+'!':names.length?'KẸO ĐẶC BIỆT!':chain>1?'COMBO ×'+chain:'+'+earned);
  showStatus(all?'Nổ tất cả màu! +'+earned:multi?'Nổ liên hoàn '+effects.length+' kẹo đặc biệt! +'+earned:effects.length?namePower(effects[0].p)+'! +'+earned:names.length?'Nhận '+names.join(' + ')+' · chạm để nổ!':'Ghép '+hits.size+' viên · +'+earned+' điểm');
  beep(effects.length?750:420+chain*110,effects.length?.24:.15);
  await tween(effects.length?480:220,p=>render({clear:hits,effects,p}));
  hits.forEach(i=>board[Math.floor(i/N)][i%N]=-1);
  for(let [i,t] of creations)board[Math.floor(i/N)][i%N]=t;
  if(creations.size){render();await new Promise(r=>setTimeout(r,180))}
  let next=collapse(board);
  await tween(295,p=>render({falls:next.moves,p:1-Math.pow(1-p,3)}));board=next.board;render();plan=planMatches(board);
 }
 if(!chain)showStatus('Chưa có chuỗi 3 viên. Hãy thử cách khác!');
 return chain;
}
function finishTurn(){
 const easy=isTraining();
 if(easy?trainingMade&&trainingBlasted:score>=GOAL){busy=false;endGame(true);return}
 if(movesLeft===0){busy=false;endGame(false);return}
 if(easy&&trainingMade&&!trainingBlasted){
  const i=powerIndex(board,wantedPower());
  if(i>=0){sel={r:Math.floor(i/N),c:i%N};showStatus(isRainbow()?'Đã tạo kẹo cầu vồng! Chạm vào kẹo sáng viền để nổ toàn bàn.':'Đã tạo kẹo chữ thập! Chạm vào kẹo sáng viền để nổ.');render()}
 }else if(!findMove(board)&&specialIndex(board)<0){
  board=easy?trainingBoard():makeBoard();showStatus('Không còn nước đi — tự động làm mới bàn!');render()
 }
 busy=false;update();
}
async function activateSpecial(r,c){
 if(busy||ended||!power(board[r][c]))return;
 guide=null;sel=null;drag=null;canvas.classList.remove('dragging');rail(null);busy=true;movesLeft--;update();render();
 await resolveMatches(-1,specialPlan(board,r*N+c));finishTurn();
}
async function commitSlide(axis,index,delta,origin=sel){
 if(busy||ended)return;
 let shift=Math.round(delta/C);guide=null;sel=null;busy=true;update();drag=null;canvas.classList.remove('dragging');
 if(!axis||!shift||mod(shift)===0){
  if(axis)await tween(120,p=>render({slide:{axis,index,delta:delta*(1-p)}}));rail(null);busy=false;render();update();return
 }
 rail(axis);
 await tween(120,p=>render({slide:{axis,index,delta:delta+(shift*C-delta)*(1-Math.pow(1-p,3))}}));
 board=rotated(board,axis,index,shift);movesLeft--;rail(null);beep(300);render();update();
 let preferred=origin?(axis==='x'?origin.r*N+mod(origin.c+shift):mod(origin.r+shift)*N+origin.c):-1;
 await resolveMatches(preferred);finishTurn();
}
function pointerPos(e){let rect=canvas.getBoundingClientRect();return{x:(e.clientX-rect.left)*W/rect.width,y:(e.clientY-rect.top)*W/rect.height}}
canvas.addEventListener('pointerdown',e=>{
 if(busy||ended||drag||e.button!==0)return;e.preventDefault();clearTimeout(comboTimer);$('combo').classList.remove('show');
 const p=pointerPos(e);guide=null;sel=null;drag={id:e.pointerId,x:p.x,y:p.y,r:Math.max(0,Math.min(N-1,Math.floor(p.y/C))),c:Math.max(0,Math.min(N-1,Math.floor(p.x/C))),axis:null,index:0,delta:0};canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');render()
});
canvas.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 const p=pointerPos(e),dx=p.x-drag.x,dy=p.y-drag.y;
 if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>13){drag.axis=Math.abs(dx)>=Math.abs(dy)?'x':'y';drag.index=drag.axis==='x'?drag.r:drag.c;rail(drag.axis)}
 if(drag.axis){drag.delta=drag.axis==='x'?dx:dy;render();let count=Math.abs(Math.round(drag.delta/C)),dir=drag.axis==='x'?(drag.delta>=0?'phải':'trái'):(drag.delta>=0?'xuống':'lên');showStatus(count?'Trượt '+count+' ô sang '+dir+' · thả để ghép':'Tiếp tục kéo…')}
});
canvas.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.axis&&power(board[d.r][d.c]))activateSpecial(d.r,d.c);else commitSlide(d.axis,d.index,d.delta,d)
});
function cancel(e){if(drag&&e.pointerId===drag.id){drag=null;canvas.classList.remove('dragging');rail(null);render();showStatus('Kéo ngang hoặc dọc để tạo chuỗi kẹo!')}}
canvas.addEventListener('pointercancel',cancel);
canvas.addEventListener('lostpointercapture',cancel);
canvas.addEventListener('keydown',e=>{
 if(busy||ended)return;if((e.key==='Enter'||e.key===' ')&&sel&&power(board[sel.r][sel.c])){e.preventDefault();activateSpecial(sel.r,sel.c);return}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();sel??={r:3,c:3};
 let axis=e.key==='ArrowLeft'||e.key==='ArrowRight'?'x':'y';let s=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
 if(e.shiftKey){commitSlide(axis,axis==='x'?sel.r:sel.c,s*C);return}
 if(axis==='x')sel.c=mod(sel.c+s);else sel.r=mod(sel.r+s);guide=null;render();showStatus('Dùng Shift + phím mũi tên để trượt.')
});
function easyStartHint(){
 guide={axis:'x',index:3,shift:1,targetPower:wantedPower()};
 showStatus(isRainbow()?'Kéo hàng 4 sang phải 1 ô để ghép 5 viên vàng ở cột 4.':'Kéo hàng 4 sang phải 1 ô để ghép L, hoặc 2 ô để ghép T.');
 render()
}
$('hint').onclick=()=>{
 sel=null;guide=null;
 if(isTraining()){
  const i=powerIndex(board,wantedPower());
  if(i>=0){sel={r:Math.floor(i/N),c:i%N};showStatus(isRainbow()?'Chạm kẹo cầu vồng đang sáng viền để nổ toàn bàn!':'Chạm kẹo chữ thập đang sáng viền để kích hoạt!');render();return}
  if(JSON.stringify(board)===JSON.stringify(trainingLayout())){easyStartHint();return}
  guide=findPowerMove(board,wantedPower());
 }
 guide??=findMove(board);
 if(guide){
  const x=guide.axis==='x',s=guide.shift;
  showStatus('Gợi ý: kéo '+(x?'hàng ':'cột ')+(guide.index+1)+' '+(x?(s>0?'sang phải':'sang trái'):(s>0?'xuống':'lên'))+' '+Math.abs(s)+' ô'+(guide.targetPower===POWER.ALL?' · tạo kẹo cầu vồng!':guide.targetPower===POWER.CROSS?' · tạo kẹo chữ T/L!':guide.largest>=4?' · tạo kẹo đặc biệt!':'.'));
  render();rail(guide.axis);setTimeout(()=>{if(!drag&&!busy)rail(null)},1200)
 }else{let i=specialIndex(board);if(i>=0){sel={r:Math.floor(i/N),c:i%N};showStatus('Chạm kẹo đặc biệt được đánh dấu để kích hoạt!');render()}}
};
$('shuffle').onclick=()=>{
 if(busy||!shuffles||ended)return;shuffles--;guide=null;sel=null;
 if(isTraining()){board=trainingBoard();trainingMade=false;trainingBlasted=false;easyStartHint()}
 else{board=makeBoard();render();showStatus('Đã xáo bảng kẹo!')}
 update();beep(500)
};
function reset(){
 if(busy)return;run++;score=0;movesLeft=isTraining()?EASY_MOVES:MAX_MOVES;shuffles=1;ended=false;drag=null;guide=null;sel=null;trainingMade=false;trainingBlasted=false;
 board=isTraining()?trainingBoard():makeBoard();rail(null);clearTimeout(comboTimer);$('combo').classList.remove('show');
 if(isTraining())easyStartHint();else{render();showStatus('Kéo ngang hoặc dọc để tạo chuỗi kẹo!')}
 update()
}
function changeMode(mode){if(busy||gameMode===mode)return;gameMode=mode;reset()}
$('modeEasy').onclick=()=>changeMode('easy');
$('modeRainbow').onclick=()=>changeMode('rainbow');
$('modeClassic').onclick=()=>changeMode('classic');
$('reset').onclick=()=>openModal(isTraining()?'Chơi lại màn dễ?':'Chơi lại màn thường?','Tiến độ hiện tại sẽ được đặt lại.','↻',{label:'Chơi lại',fn:reset});
$('help').onclick=()=>openModal('Cách chơi',isRainbow()?'Nhiệm vụ: ghép 5 viên cùng màu, sau đó kích hoạt kẹo cầu vồng.\n\nKéo hàng 4 sang phải một ô để hoàn thiện cột 4 gồm 5 viên vàng liên tiếp. Chạm kẹo cầu vồng để nổ tất cả 49 viên trên bàn.':isTraining()?'Nhiệm vụ: tạo rồi kích hoạt 1 kẹo chữ T/L.\n\nKéo hàng 4 sang phải 1 ô để ghép L, hoặc 2 ô để ghép T. Kẹo ở mép phải sẽ quay về mép trái.\n\nKhi kẹo chữ thập xuất hiện, chạm viên đó để nổ hàng và cột.':'Giữ một viên kẹo, kéo ngang hoặc dọc để di chuyển cả hàng/cột. Kẹo vượt biên sẽ quay lại mép đối diện.\n\nGhép 4 viên ngang/dọc để tạo kẹo nổ hàng/cột; ghép 5 viên thẳng hàng để tạo cầu vồng; ghép chữ T/L tạo nổ chữ thập.\n\nChạm kẹo đặc biệt để nổ (1 lượt). Đạt 2.500 điểm trong 24 lượt!','∞',{label:'Hiểu rồi'});
$('modalClose').onclick=()=>$('modal').close();
$('sound').setAttribute('aria-pressed','false');$('sound').onclick=()=>{audioOn=!audioOn;$('sound').setAttribute('aria-pressed',String(audioOn));$('sound').setAttribute('aria-label',audioOn?'Tắt âm thanh':'Bật âm thanh');if(audioOn)beep(500)};
easyStartHint();update();
}
</script>
</body></html>

```

## Test logic tham khảo (cho src/game.js)
```javascript
'use strict';
const assert = require('node:assert/strict');
const g = require('../src/game.js');
const { N, POWER, power, makeSpecial, matches, planMatches, rotated, specialPlan, collapse } = g;
const blank = () => Array.from({length:N}, () => Array(N).fill(-1));
const createdPower = p => power([...p.creations.values()][0]);
let b = Array.from({length:N}, (_,r)=>Array.from({length:N},(_,c)=>(r*2+c)%6));
let move=rotated(b,'x',2,1);
assert.equal(move[2][0],b[2][N-1]);
assert.deepEqual(rotated(move,'x',2,-1),b);
move=rotated(b,'y',0,-2);
assert.equal(move[N-2][0],b[0][0]);
assert.deepEqual(rotated(move,'y',0,2),b);
b=blank();for(let c=1;c<=4;c++) b[2][c]=1;
let p=planMatches(b,2*N+2);
assert.equal(createdPower(p),POWER.H);assert.equal(p.hits.size,3);
b=blank();for(let r=1;r<=4;r++)b[r][3]=2;
p=planMatches(b);assert.equal(createdPower(p),POWER.V);
b=blank();for(let c=0;c<5;c++)b[1][c]=3;
p=planMatches(b);assert.equal(createdPower(p),POWER.ALL);
b=blank();for(let c=1;c<4;c++)b[2][c]=4;for(let r=1;r<4;r++)b[r][2]=4;
p=planMatches(b);assert.equal(createdPower(p),POWER.CROSS);
b=Array.from({length:N},(_,r)=>Array.from({length:N},(_,c)=>(r*2+c)%6));
b[2][3]=makeSpecial(1,POWER.H);b[2][5]=makeSpecial(3,POWER.V);
p=specialPlan(b,2*N+3);assert.equal(p.hits.size,13);assert.equal(p.effects.length,2);
b[4][5]=makeSpecial(2,POWER.ALL);
p=specialPlan(b,2*N+3);assert.equal(p.hits.size,49);assert.equal(p.effects.length,3);
for(let s of [1,2]){
 b=g.makeEasyBoard();assert.equal(matches(b).size,0);
 const a=rotated(b,'x',3,s);p=planMatches(a);assert.equal(createdPower(p),POWER.CROSS);
 assert.equal(p.hits.size,4);assert.equal(p.creations.size,1);
}
b=g.makeRainbowBoard();assert.equal(matches(b).size,0);
let a=rotated(b,'x',3,1);p=planMatches(a,24);assert.equal(createdPower(p),POWER.ALL);assert.equal(p.hits.size,4);
p.hits.forEach(i=>a[Math.floor(i/N)][i%N]=-1);for(let[i,t]of p.creations)a[Math.floor(i/N)][i%N]=t;
let c=collapse(a).board;let idx=g.powerIndex(c,POWER.ALL);
assert(idx>=0);assert.equal(specialPlan(c,idx).hits.size,N*N);
for(let i=0;i<50;i++){b=g.makeBoard();assert.equal(matches(b).size,0);const h=g.findMove(b);assert(h);assert(matches(rotated(b,h.axis,h.index,h.shift)).size>=3);}
console.log('All Sugar Loop gameplay tests passed.');

```
