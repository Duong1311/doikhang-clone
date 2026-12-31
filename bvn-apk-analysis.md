# Phân tích Bleach vs Naruto Android 1.0.0

Phạm vi là APK `Bleach_vs_Naruto_1.0.0_.apk`, mã gói `net.5dplay.bleachvsnaruto`. Đây là bản Adobe AIR trên Android. Các quan sát trong tài liệu này thuộc APK đó. SHA-256 của APK là `a6abe30c6d8a376d52082378fd87e07b226f051d79e82936d7798e2347d883eb`.

REA 7.2.0 kiểm kê 363 tệp trong APK và đọc thành công toàn bộ 79 SWF trong gói cùng 8 SWF nhúng trực tiếp trong `assets/launch.swf`. JPEXS FFDec 26.6.0 đọc ActionScript của các lớp điều khiển và chiến đấu được chọn cùng các SWF đấu sĩ và trợ chiến. Báo cáo ghi nhận hành vi từ mã tĩnh, dữ liệu cấu hình và dấu vết theo tệp. APK chưa được cài hoặc chạy. [REA và SWF](https://github.com/morluto/rea/blob/main/docs/guides/artifacts/swf-artifacts.md) · [JPEXS FFDec](https://github.com/jindrapetrik/jpexs-decompiler/releases/tag/version26.6.0)

## Điều khiển

| Hành động | P1 mặc định | P2 mặc định |
| --- | --- | --- |
| Đi trái / phải | `A` / `D` | `←` / `→` |
| Hướng lên / xuống | `W` / `S` | `↑` / `↓` |
| Đánh thường | `J` | `Num 1` |
| Nhảy | `K` | `Num 2` |
| Lướt | `L` | `Num 3` |
| Kỹ năng | `U` | `Num 4` |
| Tuyệt kỹ | `I` | `Num 5` |
| Trợ chiến hoặc thoát đòn, tùy trạng thái | `O` | `Num 6` |
| Biến hình nếu có dạng và đủ nộ | `J + K` | `Num 1 + Num 2` |

Giữ hướng xuống để đỡ khi đứng đất. Trên điện thoại, pad bốn hướng đi cùng nút đánh, nhảy, lướt, kỹ năng, tuyệt kỹ, trợ chiến/thoát đòn, biến hình và tạm dừng. Game còn có lớp nhập cho tay cầm. HUD cảm ứng có thể ẩn tuyệt kỹ và biến hình khi thiếu nộ hoặc nhân vật thiếu dạng biến hình. Chế độ input thường có bộ đệm nhấn khoảng 0,1 giây. Classic đọc trạng thái giữ nút cho các thao tác đó. Nguồn trong `launch.swf` gồm `ConfigVO`, `KeyConfigVO`, `FighterKeyCtrl`, `GameInputer`, `GameKeyInput` và `ScreenPadGame`.

## Nhóm chiêu và điều kiện ra đòn

| Nhóm | Input P1 | Điều kiện hoặc cách phân nhánh |
| --- | --- | --- |
| Đòn thường | `J` | Khi ở đất, không giữ lên, xuống hoặc nút nhảy. Timeline nhân vật quyết định đòn kế tiếp được mở. |
| Hai đòn hướng | `S + J`, `W + J` | Hai nhánh đòn thường mở rộng, nếu nhân vật đăng ký hành động tương ứng ở trạng thái đó. |
| Ba kỹ năng | `U`, `S + U`, `W + U` | Ba biến thể của nút kỹ năng theo hướng dọc. |
| Vật hoặc bắt | `A/D + J`, `A/D + U` | Nhánh bắt phải được nhân vật mở, đối thủ phải đủ gần và hợp lệ. Routine bắt loại đối thủ đang trong trạng thái trúng đòn thông thường. |
| Tuyệt kỹ trên đất | `I`, `W + I`, `S + I` | Ba nhánh. Giá mặc định của hai nhánh đầu là 100 nộ, nhánh siêu tuyệt kỹ mặc định 300. Script nhân vật có thể đăng ký giá khác. |
| Đòn trên không | Ở trên không rồi `J`, `U` hoặc `I` | Nút tương ứng có hành động trên không riêng nếu nhân vật mở. Đòn thường tiêu lượt đánh trên không và khóa lượt nhảy còn lại. Kỹ năng trên không có thể dùng hết cả hai. |
| Rơi xuống và di chuyển đặc biệt | `S + K`, `S + L`, `W + L` | Xuống + nhảy có nhánh rơi. Các nhánh di chuyển đặc biệt dùng hướng + lướt, phụ thuộc trạng thái và tài nguyên. |

Input đi qua `FighterKeyCtrl`, còn `FighterMcCtrler` quyết định hành động nào được mở theo trạng thái và timeline. Ví dụ, sau một đoạn animation, kịch bản có thể cấp lại quyền di chuyển hoặc mở một đòn nối. Cùng một input vì vậy có thể cho kết quả khác nhau giữa đứng đất, trên không, đang đánh và đang bị đánh.

## Combo, đỡ và phản công

- **Combo theo timeline.** Script đấu sĩ mở hoặc khóa các hành động ở từng mốc animation. Game có nhánh chuyển đoạn khi đòn xác nhận trúng, và tùy tham số có thể về tư thế chờ nếu hụt. Ví dụ Naruto có một nhánh đi tiếp khi đòn hướng trúng. Sasuke có nhánh xác nhận trúng ở một siêu tuyệt kỹ. Những nhánh này khác việc chỉ bấm liên tục cho đến hết animation.
- **Va chạm.** Có vùng thân riêng và vùng đánh theo khung, tra theo ID đòn. Đòn mang sức mạnh, hệ số sát thương, cờ phá đỡ, hướng đẩy hoặc hất, trạng thái và thời gian phản ứng. Có nhóm chém, đánh, phép, lửa, băng, điện, đá và vật. Hiệu ứng hiển thị và va chạm có dữ liệu riêng.
- **Đỡ ở đất.** Đỡ trước hướng đòn có thể chịu 5% sát thương và mất thể lực. Đòn phá đỡ tiêu nhiều thể lực hơn. Thiếu thể lực thì vỡ đỡ. Đòn vật có cờ phá đỡ và một số đòn đánh từ sau có thể bỏ qua đỡ. Vì vậy cự ly, phía đứng và lượng thể lực đều có vai trò.
- **Trúng đòn.** Có trạng thái khựng, bay, ngã, hồi phục và KO. Khi bị hất hoặc nằm xuống, có nhánh hồi phục dùng thể lực nếu đúng cửa sổ và chuỗi sát thương chưa vượt ngưỡng. Nút trợ chiến đổi chức năng thành thoát đòn trong một số trạng thái. Nhánh thoát đòn kiểm tra đủ nộ, thể lực, loại đòn cuối và sát thương tích lũy. Tuyệt kỹ vừa trúng là một điều kiện chặn nhánh này.
- **Tầm và đối tượng tách riêng.** Timeline có thể đánh bằng vùng cận chiến, bắn đạn hoặc tạo đối tượng tấn công riêng. Kịch bản Ichigo có đạn cả ở nhánh trên không và trên đất. Naruto có nhánh sinh đối tượng riêng. Gaara trợ chiến cũng tạo một đối tượng tấn công riêng.

Nguồn trong `launch.swf` gồm `FighterMcCtrler`, `FighterCtrler`, `FighterMain`, `HitVO`, `HitType` và `GameMainLogicCtrler`. Các ví dụ đối chiếu với SWF Ichigo, Naruto, Sasuke và trợ chiến Gaara.

## Tài nguyên và tính cơ động

| Tài nguyên hoặc thao tác | Hành vi đọc được |
| --- | --- |
| Nộ | Trần 300. Gây đòn và bị đánh đều có thể cộng nộ. Tuyệt kỹ và biến hình tiêu nộ. |
| Thể lực | Tài nguyên riêng dùng cho lướt, đỡ và một số thao tác hồi phục. Có khoảng chờ trước khi hồi sau khi tiêu. Hồi khi đỡ chậm hơn bình thường. Một số hành động cho phép tiêu hụt và đưa thể lực vào trạng thái quá tải. |
| Lướt đất / lướt không | Hai đường xử lý riêng. Lướt đất dùng 20 thể lực. Lướt trên không dùng 30 thể lực, cần còn quyền nhảy và tiêu quyền nhảy còn lại. |
| Nhảy và đánh trên không | Mặc định có hai lượt nhảy và một lượt đánh trên không khi bắt đầu pha nhảy. Nhân vật có thể tùy chỉnh. Bắt đầu một chiêu trên không thường đánh đổi phần cơ động còn lại. |
| Thanh trợ chiến | Hồi riêng đến 100. Gọi trợ chiến đưa thanh về 0 và phát sự kiện tạo trợ chiến. Nhánh gọi thông thường chỉ chạy ở trạng thái đứng chờ hoặc đỡ. |
| Biến hình | Có nhánh kiểm tra timeline có dạng biến hình rồi tiêu 300 nộ. XML có nhiều dạng nhân vật dùng cùng SWF nhưng vào từ frame khác. |

## AI, vòng đấu và dữ liệu nội dung

- AI có các nhánh tiếp cận, nhảy, rơi xuống, lướt, đỡ, đánh, chọn kỹ năng, tuyệt kỹ, trợ chiến và tự thoát đòn. Quyết định xét vùng tác dụng, độ cao, trạng thái đối thủ và cấp AI. Nhánh combo có thể lưu ý định đánh tiếp trong một khoảng thời gian thay vì quyết định mọi thứ lại từ đầu.
- Mã `GameMode` khai báo tám chế độ. Có arcade tổ đội và đơn, đấu người hoặc CPU ở cả hai kiểu, sinh tồn và tập luyện. Cấu hình mặc định đặt 60 giây. Nhóm đấu giữ thành viên đang hoạt động, số trận thắng và trạng thái vòng.
- XML khai báo 48 mục đấu sĩ, 26 mục trợ chiến, 14 map và 4 tuyến nhiệm vụ, mỗi tuyến 8 màn. Các mục đấu sĩ bao gồm biến thể, vì vậy số mục XML có thể lớn hơn số tệp SWF đấu sĩ. Mỗi màn dùng ID đấu sĩ, trợ chiến và map. `select.xml` quy định hàng ô chọn riêng cho đấu sĩ và trợ chiến.
- APK có 1 tệp DEX, Android manifest và thư viện native cho `armeabi-v7a`. AIR descriptor chỉ định `assets/launch.swf` làm nội dung khởi động. Launcher chứa tám SWF UI nhúng gồm giao diện chung, trận đấu, kết thúc, hướng dẫn, tải, chọn nhân vật, cài đặt và tiêu đề. Thông số 30 fps của launcher là giá trị khai báo trong SWF. Có SWF khác khai báo 24 fps, nên không dùng giá trị launcher để suy ra frame data của mọi chiêu.

## Áp dụng cho web game

Game web đã có chuỗi đánh thường sang chiêu, hất tung và nhảy đuổi, khí, nộ, lướt và thoát combo. Phần đáng mang vào là cách **tạo lựa chọn từ trạng thái và nhịp bấm**, dùng các bộ chiêu, hình ảnh và thông số riêng của dự án. [Điều khiển web game](README.md)

1. **Mỗi biến thể có mục đích và cách đối phó.** Thử `Tiến + U` cho Tuấn để áp sát, giữ `U` tầm xa và `I` chống nhảy. Cùng chi phí và hồi chiêu của `U` để người chơi phải chọn. Chiêu áp sát hụt hoặc bị đỡ cần cho đối thủ cơ hội phản công.
2. **Mở nhánh combo ở mốc rõ ràng.** Đặt cửa sổ nhấn ngắn. Xét riêng trúng, bị đỡ và hụt. Có thể nối sang nhánh kết thúc khi đã trúng, còn hụt thì cho hết hoạt ảnh thu thế. Cho cả bàn phím, pad cảm ứng và LAN đi qua cùng bộ mô phỏng.
3. **Giới hạn lượt trên không.** Khi đã dùng một đòn không trung mạnh, có thể khóa một phần cơ động cho tới khi chạm đất. Tận dụng nhảy đuổi, giới hạn juggle và giảm sát thương combo vốn có.
4. **Thiết kế trợ chiến sau khi bộ chiêu chính ổn định.** Chia theo vai trò như chặn đường, dựng vùng nguy hiểm và hỗ trợ phòng thủ. Cho trợ chiến hồi riêng để không tranh cùng một nút hoặc thanh tài nguyên với lướt thoát combo.

## Giới hạn kiểm chứng

Báo cáo có đủ mục lục SWF, nhóm input, các đường xử lý chung và chỉ dấu script theo từng tệp. Các callback trong phụ lục cho biết một tệp **có tham chiếu** đến nhóm hành động. Một SWF có thể chứa nhiều dạng, và callback có thể chỉ mở ở một vài mốc hoặc đi qua hàm dùng chung. Vì vậy bảng chỉ dấu không xác nhận mọi dạng đều dùng được mọi chiêu. Chưa đo hitbox từng frame, frame bắt đầu và thu thế, toàn bộ sát thương theo từng đòn, đường combo thực chiến hoặc trạng thái mở khóa. Cần chạy các tình huống mẫu để kiểm chứng những phần đó.

## Phụ lục A · 48 mục đấu sĩ

Cột cuối ghi callback trực tiếp tìm thấy trong SWF dùng chung. Dấu — chỉ các chỉ dấu đã chọn vắng mặt.

| ID | SWF | Frame vào trong XML | Chỉ dấu theo tệp |
| --- | --- | --- | --- |
| `ichigo` | `ichigo.swf` | 1 | Trên không, Đòn hướng, Đạn |
| `ichigo_wanjie` | `ichigo.swf` | 2 | Trên không, Đòn hướng, Đạn |
| `ichigo_xuhua` | `ichigo.swf` | 3 | Trên không, Đòn hướng, Đạn |
| `ichigo_zero` | `ichigo_zero.swf` | 1 | Trên không, Đòn hướng, Đạn, Nối khi trúng |
| `ichigo_neixu` | `ichigo_zero.swf` | 2 | Trên không, Đòn hướng, Đạn, Nối khi trúng |
| `rukia` | `rukia.swf` | 1 | Trên không, Đòn hướng, Đạn |
| `rukia_shijie` | `rukia.swf` | 2 | Trên không, Đòn hướng, Đạn |
| `renji` | `renji.swf` | 1 | Trên không, Đòn hướng, Đối tượng riêng |
| `kenpachi` | `kenpachi.swf` | 1 | Trên không, Đòn hướng, Nối khi trúng |
| `ikkaku` | `ikkaku.swf` | 1 | Trên không, Đòn hướng |
| `yin` | `yin.swf` | 1 | Trên không, Đòn hướng |
| `chad` | `chad.swf` | 1 | Trên không, Đòn hướng, Đạn |
| `uryuu` | `uryuu.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng |
| `toushirou` | `toushirou.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng |
| `toushirou_wanjie` | `toushirou.swf` | 2 | Trên không, Đòn hướng, Đạn, Đối tượng riêng |
| `byakuya` | `byakuya.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng |
| `byakuya_wanjie` | `byakuya.swf` | 2 | Trên không, Đòn hướng, Đạn, Đối tượng riêng |
| `ulquiorra` | `ulquiorra.swf` | 1 | Trên không, Đòn hướng, Đạn |
| `ulquiorra_guiren` | `ulquiorra.swf` | 2 | Trên không, Đòn hướng, Đạn |
| `aizen` | `aizen.swf` | 1 | Trên không, Đòn hướng, Đối tượng riêng, Nối khi trúng |
| `mayuri` | `mayuri.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng, Nối khi trúng |
| `naruto` | `naruto.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng, Nối khi trúng |
| `naruto_yw` | `naruto.swf` | 2 | Trên không, Đòn hướng, Đạn, Đối tượng riêng, Nối khi trúng |
| `naruto_sw` | `naruto.swf` | 3 | Trên không, Đòn hướng, Đạn, Đối tượng riêng, Nối khi trúng |
| `sakura` | `sakura.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng |
| `sasuke` | `sasuke.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng, Nối khi trúng |
| `sasuke_zy` | `sasuke.swf` | 2 | Trên không, Đòn hướng, Đạn, Đối tượng riêng, Nối khi trúng |
| `sasuke_xz` | `sasuke_xz.swf` | 1 | Trên không, Đòn hướng, Đối tượng riêng, Nối khi trúng |
| `karin` | `karin.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng, Nối khi trúng |
| `juggo` | `juggo.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng |
| `itachi` | `itachi.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng |
| `didala` | `didala.swf` | 1 | Trên không, Đòn hướng, Đạn |
| `kakashi` | `kakashi.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng |
| `lee` | `lee.swf` | 1 | Trên không, Đòn hướng, Nối khi trúng |
| `neji` | `neji.swf` | 1 | Trên không, Đòn hướng, Đạn, Nối khi trúng |
| `gaara` | `gaara.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng, Nối khi trúng |
| `temari` | `temari.swf` | 1 | Trên không, Đòn hướng, Đạn |
| `jiraiya` | `jiraiya.swf` | 1 | Trên không, Đòn hướng, Đối tượng riêng |
| `orochimaru` | `orochimaru.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng |
| `killerbee` | `killerbee.swf` | 1 | Trên không, Đòn hướng, Đạn |
| `pain` | `pain.swf` | 1 | Trên không, Đòn hướng, Đối tượng riêng |
| `konan` | `konan.swf` | 1 | Trên không, Đòn hướng, Đối tượng riêng |
| `naruto_xianren` | `naruto_xr.swf` | 1 | Trên không, Đòn hướng, Đạn, Đối tượng riêng, Nối khi trúng |
| `naruto_gold` | `naruto_xr.swf` | 2 | Trên không, Đòn hướng, Đạn, Đối tượng riêng, Nối khi trúng |
| `obito` | `obito.swf` | 1 | Trên không, Đòn hướng, Đối tượng riêng, Nối khi trúng |
| `obito_s2` | `obito.swf` | 2 | Trên không, Đòn hướng, Đối tượng riêng, Nối khi trúng |
| `kenshin` | `kenshin.swf` | 1 | Trên không, Đòn hướng |
| `kenshin_bdz` | `kenshin.swf` | 2 | Trên không, Đòn hướng |

35 SWF đấu sĩ phục vụ 48 mục cấu hình.

## Phụ lục B · Trợ chiến và bản đồ

**26 ID trợ chiến**

`kon`, `orihime`, `yoruichi`, `uryuu`, `kenpachi`, `ichigo_white2`, `yachiru`, `stake`, `halibel`, `grimmjow`, `soifong`, `nemu`, `garra`, `temari`, `ino`, `tenten`, `itachi`, `hinata`, `tsunate`, `tsuchikage`, `minato`, `jiraiya`, `suigetsu`, `sai`, `madara`, `shishio`.

**14 ID bản đồ**

`xianshi`, `liuhunjie`, `jingyantin`, `shuangji`, `shihunjietongdao`, `jianchang`, `zoulang`, `muyecun`, `wenquan`, `pubu`, `louding`, `yuzhibocun`, `senlin`, `wuyingcun`.

## Phụ lục C · Kiểm kê REA cho toàn bộ SWF

Mục embedded/ nằm trong launch.swf. FPS là thông số khai báo.

| Tệp | Chữ ký | FPS | Frame gốc | ID bằng chứng REA |
| --- | --- | --- | --- | --- |
| `assets/META-INF/AIR/extensions/so.cuo.platform.admob/library.swf` | CWS | 24 | 1 | `ev_35458567fd8f6206284b727625b789071d8ec8728ff526b3b110cffd3d6a087c` |
| `assets/META-INF/AIR/extensions/so.cuo.platform.admob/META-INF/ANE/Android-ARM/library.swf` | CWS | 24 | 1 | `ev_35458567fd8f6206284b727625b789071d8ec8728ff526b3b110cffd3d6a087c` |
| `assets/assets/effect.swf` | CWS | 30 | 5 | `ev_d6ec5211a692dacaabc68a939c88ebed2e7d873a9ff31c21274bf4c7f9789942` |
| `assets/assets/fighter/aizen.swf` | CWS | 30 | 2 | `ev_1b74f61f1a2316bea21eec94d809700bba0c3391110b12565818f7cc8b113cb9` |
| `assets/assets/fighter/byakuya.swf` | CWS | 30 | 3 | `ev_4a1a261c3cdb4f653c96aa3b0a8811c62178baf377d9f40248c07e895a5386ad` |
| `assets/assets/fighter/chad.swf` | CWS | 30 | 2 | `ev_51ef7e1833a717153e4d189ff533a7e5a4bf565009fe99a7ae21d9713af09ebe` |
| `assets/assets/fighter/didala.swf` | CWS | 30 | 2 | `ev_13b965fe8469ea6770b39b1441f53fcf3401376ecab34f50d888989ee3925aa8` |
| `assets/assets/fighter/fz/gaara.swf` | CWS | 30 | 85 | `ev_40ace196aeeb7cac99616de38e7992901ac1576263dcf073358615383d089b4b` |
| `assets/assets/fighter/fz/grimmjow.swf` | CWS | 30 | 118 | `ev_29ecef52672026de75797cbe73c5f1d873b24ba4b98d80af741f12b60393e4f6` |
| `assets/assets/fighter/fz/harribel.swf` | CWS | 30 | 61 | `ev_cb1a493acc5e27d8fd8965181fe95ad3fe79079f1022615518ce8e10bd0fa656` |
| `assets/assets/fighter/fz/hinata.swf` | CWS | 30 | 66 | `ev_bc547a30bc4f8fd73e98dfeb531f70d907b7575eb557e228fa465ce94f22cfef` |
| `assets/assets/fighter/fz/ichigo_white2.swf` | CWS | 30 | 97 | `ev_3c323a185bdebb0c569158ac7168bcbc6e0d345a59a187907e294969b72df7cc` |
| `assets/assets/fighter/fz/ino.swf` | CWS | 30 | 73 | `ev_aa2a54ee020a6d66e654e01fdb2003898bb418246b33c37dba026b8cf2c668e3` |
| `assets/assets/fighter/fz/itachi.swf` | CWS | 30 | 199 | `ev_abc40ac32dd6b887ccb40ca3e8d68aacd14405b49bfc1eff0ad96533afc65da1` |
| `assets/assets/fighter/fz/jiraiya.swf` | CWS | 30 | 86 | `ev_b9cf60a7c0617e449ee5fbaf9d358e2a31a860f26979cebd65c5418c78e62f87` |
| `assets/assets/fighter/fz/kenpachi.swf` | CWS | 30 | 104 | `ev_b6125ccae4025a78b20f4e7c138863cc8707ea3728ce7708a43a4cdaa6419f8c` |
| `assets/assets/fighter/fz/kon.swf` | CWS | 30 | 102 | `ev_d8d0caee822350f6ca62ebbfa05a6bb62209aa639449178f1bfe1dc0c3eb2c2f` |
| `assets/assets/fighter/fz/madara.swf` | CWS | 30 | 79 | `ev_e5d89e9f4cdd26a16201870cecd09aa33919299001bb9f4ba8f6c50ad4b2ed93` |
| `assets/assets/fighter/fz/minato.swf` | CWS | 24 | 181 | `ev_fef323c4d60c48afdfa4909a561aca4756361fcb320a66b9ec9c695d8b991b9b` |
| `assets/assets/fighter/fz/nemu.swf` | CWS | 30 | 101 | `ev_5af61a1c0415f6e8e54c9d75b1b2ba2761023e2504a83ad6572f5e1781a65058` |
| `assets/assets/fighter/fz/orihime.swf` | CWS | 30 | 91 | `ev_99f0589f7848bc80758196cfbaa6ba2f32c0f1a9bb175ff14666435895a4b550` |
| `assets/assets/fighter/fz/sai.swf` | CWS | 30 | 71 | `ev_006cf76a3bcea15684288313a6e83ec8841df8912f77ea1b9fc0d974474ee968` |
| `assets/assets/fighter/fz/shishio.swf` | CWS | 30 | 117 | `ev_5247be53ac9c90e8ec73a8574ba2ecb2dde61bf8a0150789b3959178bb6a1e40` |
| `assets/assets/fighter/fz/soifong.swf` | CWS | 30 | 85 | `ev_94e5dfe0417049fa660b079d9526ecbdea97b9f97c382c02af1f09d9f933d6a2` |
| `assets/assets/fighter/fz/stake.swf` | CWS | 30 | 84 | `ev_07d16b0214768df9c5e4ba18aadf7c172216a07099f8c7b339d257da8bcf295b` |
| `assets/assets/fighter/fz/suigetsu.swf` | CWS | 30 | 76 | `ev_a6c57a4bf996f49dd8544fe9b43e9fa12034c2155873fc4511330ba2be9b51e5` |
| `assets/assets/fighter/fz/temari.swf` | CWS | 30 | 80 | `ev_0fa337f62f43c736fd6e47bf20f1995f6abfc85aff55b906c5e94001364695ec` |
| `assets/assets/fighter/fz/tenten.swf` | CWS | 30 | 118 | `ev_f8949f4b1a36f03117e60fc37ec7fe28f8ac2cf6cdecdcb8822832b6c835895d` |
| `assets/assets/fighter/fz/tsuchikage.swf` | CWS | 30 | 66 | `ev_d507551de30b79ec6c7eb405be6e5c3f6c2df9f2a2bee8aa1777e2b091932f76` |
| `assets/assets/fighter/fz/tsunate.swf` | CWS | 30 | 79 | `ev_aba59e41b056dcb6c00612a6131f23ccc4d71285b6e75793dd29978b18661e23` |
| `assets/assets/fighter/fz/uryuu.swf` | CWS | 30 | 63 | `ev_8b5caaddd303d36f6575c7e6a1e0b5628746269456b0e89734477d9b964da54a` |
| `assets/assets/fighter/fz/yachiru.swf` | CWS | 30 | 98 | `ev_6551180f034fda594380894f8980cd1f21d097365b8cf72698bf69528577c607` |
| `assets/assets/fighter/fz/yoruichi.swf` | CWS | 30 | 75 | `ev_8b6f14c520505692ba5416d6549669395b8da648e15aac0919e40fb798b87352` |
| `assets/assets/fighter/gaara.swf` | CWS | 30 | 2 | `ev_870871dc5f6a9717786f2541dd157cf1d216b59ec609476bba427ee3e9c22d09` |
| `assets/assets/fighter/ichigo.swf` | CWS | 30 | 4 | `ev_2ec4f295a40ae2d0afab4b8e862cf562e298529e5ce1a1d817a4982730bcc9a6` |
| `assets/assets/fighter/ichigo_zero.swf` | CWS | 30 | 3 | `ev_4d30deed07c19a4b7f35079884b256c8b9ae4de32fadcf9326ac798d0e815f67` |
| `assets/assets/fighter/ikkaku.swf` | CWS | 30 | 2 | `ev_83a55965fac46b0df39e2aca78389f24dc0891f515f8ae6213059f19034457ad` |
| `assets/assets/fighter/itachi.swf` | CWS | 30 | 2 | `ev_af4931872f89eac795fce5d417122a699094ce666200b8296c48d97036ab8315` |
| `assets/assets/fighter/jiraiya.swf` | CWS | 30 | 2 | `ev_e397a620fff3790b6d4c9078f41444faeb0366266bdc37c756903457fc880900` |
| `assets/assets/fighter/juggo.swf` | CWS | 30 | 2 | `ev_ffd6425cd380dbef04ffec17ea16f13e788b807a44abb9e591562798f6232770` |
| `assets/assets/fighter/kakashi.swf` | CWS | 30 | 2 | `ev_ca298e4fc729353dc4e8e07e6ae6fc2c86d41ccd56497bc73ab9b0b1d74d9eff` |
| `assets/assets/fighter/karin.swf` | CWS | 30 | 2 | `ev_f66588ebf37830acdab767e86cd1aed0bf42ab728b7902adf14206fbeac0ce33` |
| `assets/assets/fighter/kenpachi.swf` | CWS | 30 | 2 | `ev_74ffe42a8d92382fcd60e07cf80c0edd6d2da8b8194b0f1e2bb3d4b379b04441` |
| `assets/assets/fighter/kenshin.swf` | CWS | 30 | 3 | `ev_c4f7c76955405d7b5fbcb83e2a8222241a703a89895678eda6514a26d3152b36` |
| `assets/assets/fighter/killerbee.swf` | CWS | 30 | 2 | `ev_ee06bdd1b562ff1b97d6200667d3390d0d9a0272a9f337465f1190e224c238d0` |
| `assets/assets/fighter/konan.swf` | CWS | 30 | 2 | `ev_7e41e6a12cccfd1d9f8839bff3ab7c79fbcb56e2309f7d82cf543d345509c5e8` |
| `assets/assets/fighter/lee.swf` | CWS | 30 | 2 | `ev_42f738a3afba2f4d19de1528c146cc70fd1ac84420b5623b2abb20af8de45448` |
| `assets/assets/fighter/mayuri.swf` | CWS | 30 | 2 | `ev_1bc722caa0ad7d6f0eeefdcb23fa225a2471361085bbf64a34696f2521acb939` |
| `assets/assets/fighter/naruto.swf` | CWS | 30 | 4 | `ev_4d0c7a5faaee762f3af97baf5e4682073676da958f1581d6d595c7b01858983b` |
| `assets/assets/fighter/naruto_xr.swf` | CWS | 30 | 3 | `ev_90fd9d307bb0f1a0807486899c57cc36f03cfe78233606a5a294744f2ed0b079` |
| `assets/assets/fighter/neji.swf` | CWS | 30 | 2 | `ev_ea8a5ccf99420bcecdea3ccf41d950fcced830ec01047af921b4ad4b1d1ee0f1` |
| `assets/assets/fighter/obito.swf` | CWS | 30 | 3 | `ev_6663c93076746d124856c6c063ecf445dfc9391db8a48278fc60c78714907a69` |
| `assets/assets/fighter/orochimaru.swf` | CWS | 30 | 2 | `ev_80235c6484fb69e5924670880a4c929d1e990d72cb6b9c1ca939e71930f634f7` |
| `assets/assets/fighter/pain.swf` | CWS | 30 | 2 | `ev_c6b881049dad12f1091cecb228466ef34444fb57d1cb79afa907fa5df768aeea` |
| `assets/assets/fighter/renji.swf` | CWS | 30 | 2 | `ev_c5d1aa7e6b7d6102176dfb2f7d47108e48cf22bd7e8f43609e938053cf4d21b6` |
| `assets/assets/fighter/rukia.swf` | CWS | 30 | 3 | `ev_101ec25083a767f1b141eef6681a908eab90d2b301426843baeb6852b180ec79` |
| `assets/assets/fighter/sakura.swf` | CWS | 30 | 2 | `ev_f00ca003bc026ae32576732b860f256afc738cfa505f3e0dd5f7283ce67546ef` |
| `assets/assets/fighter/sasuke.swf` | CWS | 30 | 3 | `ev_0a3d4f2d0c2e5d553f3d1b4196c08ab1eacdefe3ea6582658ed83c9b84c3dc8c` |
| `assets/assets/fighter/sasuke_xz.swf` | CWS | 30 | 2 | `ev_1d98ce6e24fa4ebabf8bd18242741362f43a1bf5d9c1f5073f2b73e18b0d0f71` |
| `assets/assets/fighter/temari.swf` | CWS | 30 | 2 | `ev_7babe7d655518afafa6ed09debe77f41d379d932a5ba14ccbce0b99fae5d32f1` |
| `assets/assets/fighter/toushirou.swf` | CWS | 30 | 3 | `ev_357fc67b2e90da5838d592340e739cc997d949d87f46b6798d0c9e82a2073f5b` |
| `assets/assets/fighter/ulquiorra.swf` | CWS | 30 | 3 | `ev_43174ce1b559bb177435c7f0d1e81b0ac1967334ac9d634fc0874a2577be1f08` |
| `assets/assets/fighter/uryuu.swf` | CWS | 30 | 2 | `ev_40bf6680bf6adf5c4e3cde9971e6f47c717be1ac8c3a76f97de97c7c554b61a7` |
| `assets/assets/fighter/yin.swf` | CWS | 30 | 2 | `ev_a695e019f2a8bc27cae99cddb2de764b5808a1925c39f7e4305283cdc8065f6c` |
| `assets/assets/map/jianchang.swf` | CWS | 24 | 1 | `ev_65659a846f0edca9bb91203e1cc0c24b3390675de22c32a32cb620d3700e0df0` |
| `assets/assets/map/jingyantin.swf` | CWS | 24 | 1 | `ev_85ac2585419b9d415afa082e02b8f20ed65c1bb7dfe4a9cf8853f067371bf57d` |
| `assets/assets/map/liuhunjie.swf` | CWS | 24 | 1 | `ev_3aacaa0767fab20016456976357b375ff861b8e79f851505e1221942e22bf3ea` |
| `assets/assets/map/louding.swf` | CWS | 24 | 1 | `ev_c84a2ba9f4f8a205f1050b9ef974127c342d7a64656342daec6f8b421185ed98` |
| `assets/assets/map/muyecun.swf` | CWS | 24 | 1 | `ev_681a0cf9d0be2fc362ec0a6f34070b9dcb01128d795601de2c87018173398316` |
| `assets/assets/map/pubu.swf` | CWS | 24 | 1 | `ev_9d97ac5ddb42ccc65ce25973062bf29e84ca5de27805333765ae7f4cd490eab0` |
| `assets/assets/map/senlin.swf` | CWS | 24 | 1 | `ev_0bfed14ad0b5e5814225b58a4438b5407c7c63cea1a92a9555d71701bf5d7e4c` |
| `assets/assets/map/shihunjietongdao.swf` | CWS | 24 | 1 | `ev_79079fdfed4f8d682fe84506e91b30519e87dc0e691d3f3a2a0bc5b2b9cbe544` |
| `assets/assets/map/shuangji.swf` | CWS | 24 | 1 | `ev_a5c5fa5e2ce99a4ad2f5f5a6ac96263ef6e3f322a7178ae1d17ffdefe39fa036` |
| `assets/assets/map/wenquan.swf` | CWS | 24 | 1 | `ev_ad551ed528cfce98ef4976d25e6caf2d24cbb0dfd3730ca991208e423967b332` |
| `assets/assets/map/wuyingcun.swf` | CWS | 24 | 1 | `ev_eca5b96f6bc939d93a167eda6c7aae1b87cc12da2505014dea4a1aff114da803` |
| `assets/assets/map/xianshi.swf` | CWS | 24 | 1 | `ev_8a374a6337a0232ac8ccb1a79f4772bd9576c9d0e1092d55b646e021e67bb066` |
| `assets/assets/map/yuzhibocun.swf` | CWS | 24 | 1 | `ev_85ab39fd380fccf60a005da8d52aa259ad6648032b063fe51c8b560053f8f90f` |
| `assets/assets/map/zoulang.swf` | CWS | 24 | 1 | `ev_201c378e409fccf666f748fc9356ccbe08856a294626cee70a28509299b16b71` |
| `assets/launch.swf` | FWS | 30 | 1 | `ev_a3c4080435393575349558dd769bbd2a38db0b2164a2382bf8f4fa8cc50b0ada` |
| `embedded/common_ui.swf` | CWS | 30 | 3 | `ev_51f14d1a11915e0c767269ed35a8f3081d3a7b1c31977ca06228b299147d7d9f` |
| `embedded/fight.swf` | CWS | 30 | 1 | `ev_207e278dd596d4de6dbe9d702fc365f249eb052897b3a30a9d2387ffdfba4597` |
| `embedded/gameover.swf` | CWS | 30 | 1 | `ev_05cd09fe5d872fbdf83485d1110b0ea6036c21e4a16551dc4a77da2766082e87` |
| `embedded/howtoplay.swf` | CWS | 24 | 1 | `ev_b8526dfe825d54308cb998c489634518e3c98cd60721e81cb95cf9906a6c52ca` |
| `embedded/loading.swf` | CWS | 30 | 2 | `ev_4443c2496023559f769a536f734953144d281765e099d0c225e6186e45b1e57e` |
| `embedded/select.swf` | CWS | 30 | 1 | `ev_4a0d6c72652c71dfe84d8d1f94ce129dfd0cdacb980ce01b8873f0784ed11193` |
| `embedded/setting.swf` | CWS | 30 | 1 | `ev_67a740ab5dbddc2d1d3da25fcb9741d7ec82000bc0504892a9f119c9e3044866` |
| `embedded/title.swf` | CWS | 30 | 1 | `ev_5727d4fb3e397dd76e8e03803c581846b263c6954b2527699f4f2721fc66794a` |
