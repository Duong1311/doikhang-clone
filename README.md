# Meme đối kháng LAN

18 nhân vật: 13 nhân vật nguồn và 5 nhân vật tạo từ ảnh người dùng bằng ImageGen. Hình/font lưu local; máy chủ Node.js hỗ trợ LAN và đường hầm công khai.

| Nhân vật | U · 20 khí | I · 35 khí | L · đầy nộ |
| --- | --- | --- | --- |
| Phú · kiếm tu | Hộ thể rồi phóng kiếm khí | Ảnh độn, chém kiếm khí sau lưng | Cửu ảnh kiếm quyết: ba đợt, mỗi đợt ba kiếm ảnh |
| Dương · kim hệ | Đại kim quang chưởng | Ba kim ấn giáng từ trên cao | Hoàng kim pháp vực: ba sóng chấn bán kính 420 |
| Tuấn · tử nguyệt | Nguyệt nhận tím bay nhanh | Thăng long kiếm khí chống trên không | Tam trảm phá không |
| Anh Hiệp · thổ hệ | Cự linh thần chưởng, chậm và mạnh | Chấn địa phá thủ bán kính 330 | Hai đợt địa long, lan về cả hai phía |
| Ninh · băng kiếm | Huyền băng phi kiếm | Lục mang kiếm trận tồn tại 3 giây | Thiên kiếm trường hồng, tầm 900 |

Chưởng/kiếm khí thường bay khoảng 850–920 đơn vị tính từ điểm xuất chiêu; sát thương ở xa được mô phỏng thực. Hai phía có thể cách nhau tối đa 928 trên sàn rộng 1000. Camera tự thu xa để giữ cả hai người trong khung, kể cả trên điện thoại. Đỡ và lướt né vẫn dùng được; tia trường hồng có thể ngồi né. Đạn thường chạm nhau triệt tiêu, đạn tuyệt chiêu không bị đạn thường triệt tiêu.

Các nhân vật mới giữ ở cuối danh sách để bảo toàn lựa chọn đã lưu. Cả hai máy cần tải lại trang sau cập nhật. Bộ ảnh trong `public/art/`; prompt nằm ở các tệp `*-design.md`. Cân bằng ban đầu, chưa thử nghiệm thi đấu dài hạn.

## Chơi ngay trên Windows

1. Cài Node.js 22 trở lên nếu máy chưa có. Nhấp đúp **start-lan.cmd**. Lần đầu cần Internet để cài thư viện `ws` nếu chưa có `node_modules`.
2. Mở **http://localhost:3000** trên máy chủ. Giữ cửa sổ máy chủ mở khi chơi.
3. Cho máy bạn bè/điện thoại kết nối cùng Wi-Fi hoặc Ethernet. Trên trang chủ, phần **Chơi LAN** hiển thị địa chỉ dạng `http://192.168.1.10:3000`. Bạn bè mở địa chỉ đó bằng trình duyệt; không mở localhost trên máy bạn bè.
4. Chọn **Rủ bạn solo**, gửi link mời hoặc mã phòng. Người kia chọn **Rủ bạn solo** rồi nhập mã. Cả hai chọn nhân vật/map, bấm **Sẵn sàng** để bắt đầu. Hoặc cả hai bấm **Tìm kèo trong LAN** để tự ghép.

Nếu có nhiều card mạng/VPN, chọn IP đúng của card Wi-Fi/Ethernet trong danh sách trước khi copy link. Link mời từ localhost cũng dùng địa chỉ LAN đã chọn.

Nếu không vào được từ thiết bị khác: cho phép Node.js trên mạng **Private** trong Windows Firewall (TCP 3000), tránh Wi-Fi khách có chế độ client/AP isolation. Khi IP máy chủ đổi, gửi lại link mới. Không cần Internet trong lúc chơi.

## Điều khiển

Năm nhân vật Phú, Dương, Tuấn, Anh Hiệp và Ninh có thêm **80 tư thế kỹ năng** (16 mỗi người), tạo bằng ImageGen từ bộ hình hiện có. Các sheet `public/art/*-skills.webp` chia 4×4: hàng 1 chiêu U, hàng 2 chiêu I, hàng 3 tuyệt chiêu L, hàng 4 tụ khí / né / đá trên không. Bộ hình gốc vẫn dùng cho đi lại, đòn thường và khi ảnh mới chưa tải xong.

Hoạt ảnh chuyển pha theo khung mô phỏng. Phú có ánh kính và cổng tàn ảnh; Dương có kim ấn và vòng chấn vàng; Tuấn có cung cước tím; Anh Hiệp có mảnh đất đá và sóng mặt đất; Ninh có ấn lục giác, bẫy xoay và tia quang tử. Va chạm cũng dùng dấu riêng theo nhân vật. Hiệu ứng chỉ thuộc phần vẽ, không làm đổi sát thương hay đồng bộ LAN; tàn ảnh và các chuyển động trang trí giảm khi trình duyệt bật Reduce motion.

Hệ thống đối kháng anime có thanh **Khí** riêng với thanh nộ. Kỹ năng U tốn 20 khí, hồi 65 bước; I tốn 35 khí, hồi 160 bước (60 bước/giây, tạm dừng khi hitstop). Khí tự hồi chậm; giữ H đứng yên tụ nhanh, vẫn bị tấn công bình thường.

| Hành động mới | Người 1 / LAN | Người 2 cùng bàn phím |
| --- | --- | --- |
| Chiêu riêng trực tiếp | U (hoặc ↓ → J) | Numpad 4 / Delete |
| Kỹ năng nâng cao | I | Numpad 5 / End |
| Lướt né theo hướng tiến/lùi | O (giữ hướng lùi để lướt lùi) | Numpad 6 / PageDown |
| Dịch chuyển tức thời | P | Numpad 7 / Insert |
| Tụ khí (giữ) | H | Numpad 0 / Home |
| Nhảy kép | Nhấn W, thả rồi nhấn W lần nữa | ↑ hai lần |

O tốn 25 khí khi bình thường; lúc đang trúng đòn có thể dùng để thoát combo với 40 khí, hồi lâu hơn. Không thoát được khi đã nằm sàn hoặc bị KO.

**Dịch chuyển P** dùng được cho cả 18 nhân vật, tốn 35 khí, hồi 180 bước (khoảng 3 giây hoạt động). Nhấn P để dịch 240 đơn vị về phía đối thủ; giữ hướng lùi + P để dịch lùi; giữ hướng tiến + P để xuất hiện sau lưng đối thủ. Gần mép sàn, game chọn vị trí hợp lệ, không chồng lên đối thủ. Dùng được trên không, có bảo hộ ngắn rồi thu thế; không dùng trong lúc choáng, nằm sàn, đang đỡ hay đang tung tuyệt chiêu. Không gây sát thương trực tiếp. Điện thoại có nút **Dịch** cạnh nút Nộ, HUD hiển thị hồi chiêu P. Hiệu ứng cổng linh lực ở cả nơi đi và nơi đến. Cả hai máy cần Ctrl+F5 vì gói phím LAN đã được cập nhật.

Kỹ năng I: Phú ảnh độn và phóng kiếm trảm; Dương gọi ba kim ấn; Tuấn phóng kiếm khí thăng long; Anh Hiệp chấn địa phá thủ tầm 330 (nhảy né được); Ninh đặt lục mang kiếm trận.

Combo gợi ý: **J → J → U / I** để hủy đòn thường sang kỹ năng; **S+J → W ngay khi đòn trúng → J → K** để hất tung, nhảy đuổi (10 khí) và nối trên không. Đòn hụt không nhảy đuổi được. Nhấn J/K đúng nhịp sau khi đòn trước trúng, không giữ một phím liên tục.

Điện thoại có nút Chiêu 1, Chiêu 2, Né và Tụ khí; nhả rồi đẩy cần lên lần nữa để nhảy kép. Mỗi bên thấy Khí và thời gian hồi U/I/O ngay trên thanh nộ. Cả hai máy phải Ctrl+F5 sau cập nhật giao thức phím.

| Hành động | Người 1 / LAN | Người 2 cùng bàn phím |
| --- | --- | --- |
| Di chuyển / nhảy / ngồi | A D / W / S | ← → / ↑ / ↓ |
| Đấm / đá / nộ | J / K / L | , / . / / hoặc Numpad 1 / 2 / 3 |

Đỡ bằng cách giữ hướng lùi. Combo và chiêu riêng có bảng hướng dẫn trong game. Điện thoại hiện cần gạt và nút cảm ứng.

## Chạy bằng terminal

```powershell
npm ci
npm start
# Cửa sổ khác:
npm test
# Đổi cổng nếu 3000 đã có ứng dụng dùng:
$env:PORT = '3001'
npm start
```

Máy chủ lắng nghe `0.0.0.0`. Mỗi trận có 2 người; sảnh có tối đa 64 kết nối. Phòng và trận chỉ lưu trong RAM, mất khi tắt máy chủ. Đây là bản dành cho LAN tin cậy, không có tài khoản hay chống gian lận; không mở cổng router ra Internet.

## Dữ liệu nguồn

`public/index.html`, `public/sim.js`, `public/mang.js` và `public/network.js` được lấy từ HTML và các script công khai của game nguồn, sau đó điều chỉnh cho LAN. `server.js` là máy chủ Node.js bổ sung cho giao thức WebSocket hiện có. Không cần backend gốc khi chơi.

`sources.json` liệt kê URL, dung lượng và SHA-256 của toàn bộ hình/font đã tải. Chạy `python scripts/crawl-assets.py` để tải lại các hình/font này; lệnh không ghi đè phần game đã sửa. Python chỉ cần cho việc tải lại dữ liệu, không cần để chơi. Font Bungee và Be Vietnam Pro lấy qua Google Fonts, dùng giấy phép SIL Open Font License.

Mã game, hình ảnh và các nhân vật nguồn thuộc về các tác giả tương ứng; bản này giữ liên kết nguồn và ghi nhận tác giả trong game. Không gán giấy phép mới cho nội dung nguồn.
