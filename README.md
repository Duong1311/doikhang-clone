# Meme đối kháng LAN

19 nhân vật gồm Yasuo, 13 nhân vật nguồn và 5 nhân vật tạo từ ảnh người dùng bằng ImageGen. Hình/font lưu local; máy chủ Node.js hỗ trợ LAN và đường hầm công khai.

| Nhân vật | U · 20 khí | S + U · 20 khí | W + U · 35 khí | I · đầy nộ |
| --- | --- | --- | --- | --- |
| Yasuo | Bão kiếm · trúng hai lần để tích lốc | Tường gió · chặn đạn thường 2,5 giây | Phong trảm · hất tung | Trăn trối · chỉ khi đối thủ bị hất tung |
| Phú · kiếm tu | Hộ thể rồi phóng kiếm khí | Kính trảm · bước ngắn, chém nhanh | Ảnh độn, chém kiếm khí sau lưng | Cửu ảnh kiếm quyết: ba đợt, mỗi đợt ba kiếm ảnh |
| Dương · kim hệ | Đại kim quang chưởng | Kim ấn hất · đứng tại chỗ, hất đối thủ đang nhảy | Ba kim ấn giáng từ trên cao | Hoàng kim pháp vực: ba sóng chấn bán kính 420 |
| Tuấn · tử nguyệt | Nguyệt nhận tím bay nhanh | Cước áp sát · lướt tới đá văng | Thăng long kiếm khí chống trên không | Tam trảm phá không |
| Anh Hiệp · thổ hệ | Cự linh thần chưởng, chậm và mạnh | Địa trảm · quét thấp, đỡ thấp hoặc nhảy né được | Chấn địa phá thủ bán kính 330 | Hai đợt địa long, lan về cả hai phía |
| Ninh · băng kiếm | Huyền băng phi kiếm | Băng ti · kéo đối thủ lại gần | Lục mang kiếm trận tồn tại 3 giây | Thiên kiếm trường hồng, tầm 900 |

Chưởng/kiếm khí thường bay khoảng 850–920 đơn vị tính từ điểm xuất chiêu; sát thương ở xa được mô phỏng thực. Hai phía có thể cách nhau tối đa 928 trên sàn rộng 1000. Camera tự thu xa để giữ cả hai người trong khung, kể cả trên điện thoại. Đỡ và lướt né vẫn dùng được; tia trường hồng có thể ngồi né. Đạn thường chạm nhau triệt tiêu, đạn tuyệt chiêu không bị đạn thường triệt tiêu.

Các nhân vật mới giữ ở cuối danh sách để bảo toàn lựa chọn đã lưu. Cả hai máy cần tải lại trang sau cập nhật. Bộ ảnh trong `public/art/`; prompt nằm ở các tệp `*-design.md`. Cân bằng ban đầu, chưa thử nghiệm thi đấu dài hạn.

## Chơi ngay trên Windows

1. Cài Node.js 22 trở lên nếu máy chưa có. Nhấp đúp **start-lan.cmd**. Lần đầu cần Internet để cài thư viện `ws` nếu chưa có `node_modules`.
2. Mở **http://localhost:3000** trên máy chủ. Giữ cửa sổ máy chủ mở khi chơi.
3. Cho máy bạn bè/điện thoại kết nối cùng Wi-Fi hoặc Ethernet. Trên trang chủ, phần **Chơi LAN** hiển thị địa chỉ dạng `http://192.168.1.10:3000`. Bạn bè mở địa chỉ đó bằng trình duyệt; không mở localhost trên máy bạn bè.
4. Chọn **Rủ bạn solo**, gửi link mời hoặc mã phòng. Người kia chọn **Rủ bạn solo** rồi nhập mã. Cả hai chọn nhân vật/map, bấm **Sẵn sàng** để bắt đầu. Hoặc cả hai bấm **Tìm kèo trong LAN** để tự ghép.

Nếu có nhiều card mạng/VPN, chọn IP đúng của card Wi-Fi/Ethernet trong danh sách trước khi copy link. Link mời từ localhost cũng dùng địa chỉ LAN đã chọn.

Nếu không vào được từ thiết bị khác: cho phép Node.js trên mạng **Private** trong Windows Firewall (TCP 3000), tránh Wi-Fi khách có chế độ client/AP isolation. Khi IP máy chủ đổi, gửi lại link mới. Không cần Internet trong lúc chơi.

## Hướng dẫn chơi Yasuo

**Thử ngay trong chế độ Tập combo.** Chọn Yasuo, đứng sát bao cát, giữ W rồi nhấn U. Khi đối thủ vừa bị hất khỏi mặt đất, nhấn I để tung Trăn trối. Trong trận thường, bạn cần tích đủ 100 nộ trước khi dùng I.

### Đọc dấu hiệu trên đầu Yasuo

- **Thanh xanh dài** là giáp gió. Đi hoặc lướt để nạp. Khi đầy, giáp tự chặn một đòn thường hoặc kỹ năng, sau đó phải nạp lại. Tuyệt kỹ xuyên giáp.
- **Hai vạch ngắn** báo đã tích đủ lốc. Đánh trúng bằng U hoặc L + U để nhận một vạch. Đòn hụt hoặc bị đỡ không tính. Sau 6 giây kể từ lần tích gần nhất, các vạch biến mất.

### Chiêu thức

| Phím | Khí | Cách dùng |
| --- | ---: | --- |
| J | 0 | Bấm từng nhịp khi đòn trước chạm mục tiêu. Nhát mở đầu luân phiên chém ngang và chéo lên. Nhát thứ ba hất tung. |
| U | 20 | Bão kiếm đâm thẳng ở cự ly gần. Khi có hai vạch, U phóng lốc tầm xa và tiêu cả hai vạch dù lốc trượt. |
| S + U | 20 | Giữ S rồi nhấn U để dựng Tường gió phía trước trong 2,5 giây. Tường chặn đạn thường, không chặn đòn cận chiến hay đạn tuyệt kỹ. |
| L | 25 | Lướt xuyên đối thủ. Giữ hướng lùi để lướt về sau. Lướt đơn không gây sát thương. |
| L + U | 45 | Nhấn cùng lúc hoặc nhấn U trong lúc lướt để chém xoáy. Khi đủ hai vạch, chiêu này hất tung quanh người thay vì phóng lốc. |
| W + U | 35 | Phong trảm hất tung đối thủ ở gần trước mặt, không cần tích lốc. |
| I | 0 | Trăn trối tiêu 100 nộ. Yasuo áp sát, chém bốn nhát trên không rồi đánh đối thủ xuống đất. Đối thủ tự nhảy lên không đủ điều kiện. |

U và S + U dùng chung thời gian hồi khoảng 1,08 giây. L + U cần cả L và U sẵn sàng. W + U hồi riêng trong khoảng 2,67 giây. Sau mỗi đòn lẻ hoặc chuỗi đánh, Yasuo tự tra kiếm. Bạn có thể di chuyển hoặc đánh tiếp ngay.

### Ba combo để tập

1. **Cận chiến** — J → J → J → I. Nhấn I ngay khi nhát thứ ba hất đối thủ lên.
2. **Bắt từ xa** — Đánh trúng hai lần U ở gần, lùi ra rồi dùng U lần ba. Chờ lốc chạm đối thủ mới bấm I.
3. **Lướt xuyên** — Tích đủ hai vạch, giữ lại ít nhất 45 khí. Khi cả L và U đã hồi, dùng L + U xuyên qua mục tiêu rồi nhấn I lúc đối thủ đang bị hất tung.

Trên điện thoại, kéo cần lên hoặc xuống rồi bấm **Kỹ năng** để dùng W + U hoặc S + U. Bấm **Lướt** rồi **Kỹ năng** để chém xoáy. Bấm **Nộ** để kết thúc combo. Khi chơi LAN, cả hai máy cần tải lại trang sau khi cập nhật.

## Điều khiển

Năm nhân vật Phú, Dương, Tuấn, Anh Hiệp và Ninh có thêm **80 tư thế kỹ năng** (16 mỗi người), tạo bằng ImageGen từ bộ hình hiện có. Ba hàng đầu của các sheet `public/art/*-skills.webp` dành cho `U`, `W + U` và tuyệt kỹ `I`. Bộ hình gốc vẫn dùng cho đi lại, đòn thường và khi ảnh mới chưa tải xong.

Hoạt ảnh chuyển pha theo khung mô phỏng. Phú có ánh kính và cổng tàn ảnh; Dương có kim ấn và vòng chấn vàng; Tuấn có cung cước tím; Anh Hiệp có mảnh đất đá và sóng mặt đất; Ninh có ấn lục giác, bẫy xoay và tia quang tử. Va chạm cũng dùng dấu riêng theo nhân vật. Hiệu ứng chỉ thuộc phần vẽ, không làm đổi sát thương hay đồng bộ LAN; tàn ảnh và các chuyển động trang trí giảm khi trình duyệt bật Reduce motion.

Game dùng một bộ điều khiển kiểu *Bleach vs. Naruto*. **Khí** tự hồi và tách riêng với thanh nộ. `U` và `S + U` chung giá 20 khí và cùng hồi sau 65 bước. `W + U` tốn 35 khí, hồi sau 160 bước. Mô phỏng chạy 60 bước mỗi giây và tạm dừng khi khựng hình vì đòn trúng.

| Hành động | Người 1 / LAN | Người 2 cùng bàn phím | Cảm ứng |
| --- | --- | --- | --- |
| Di chuyển trái / phải | A / D | ← / → | Kéo cần trái / phải |
| Đỡ phía trước | Giữ S | Giữ ↓ | Kéo cần xuống |
| Đánh thường | J | Num 1 | Đánh |
| Nhảy / nhảy kép | K / nhấn K hai lần | Num 2 / nhấn hai lần | Nhảy / nhấn hai lần |
| Lướt · 25 khí | L | Num 3 | Lướt |
| Kỹ năng | U | Num 4 | Kỹ năng |
| Kỹ năng nâng cao | W + U | ↑ + Num 4 | Cần lên + Kỹ năng |
| Chiêu riêng theo nhân vật | S + U | ↓ + Num 4 | Cần xuống + Kỹ năng |
| Tuyệt kỹ khi đầy nộ | I | Num 5 | Nộ |
| Thoát combo khi trúng đòn · 40 khí | O | Num 6 | Thoát đòn |

`W + J` hất tung, `S + J` quét thấp. Khi đòn hất đã trúng, nhấn `K` để nhảy đuổi, rồi nối `J` → `U` trên không. Với năm võ sĩ tự tạo, thử **J → J → S + U** khi hai đòn đầu đã trúng. Nếu đòn hụt hoặc bị đỡ, phải thu thế xong mới ra nhánh chiêu.

Hai máy chơi LAN cần tải lại trang sau khi cập nhật bộ điều khiển.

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
