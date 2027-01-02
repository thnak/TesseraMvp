# Theo dõi những gì Tessera chưa đáp ứng

Voyage được phép thiết kế vượt khả năng hiện tại của Tessera. Mỗi chỗ vượt phải có một dòng ở đây, kèm cách làm tạm để app vẫn chạy được.

Đối chiếu lại ngày 2026-12-29 với Tessera `c06e0fff4`, khi viết bản chạy bằng Tessera trong [`tessera/`](../tessera/README.md). Cột "Đã kiểm" nói rõ mức kiểm chứng: **Chạy** là đã build và chạy trong Voyage trên Linux (Vulkan bằng lavapipe, chụp khung hình hoặc kiểm thử headless); **Đọc** là chỉ đọc mã nguồn Tessera; **Chưa** là giữ nguyên đánh giá ngày 2026-12-22 (`19fbf332c`). Lần đó chưa mục nào được kiểm trên Windows. App cũng build và qua kiểm thử với `origin/main` `754ab605d` (cùng ngày); các mục dưới đây không được đối chiếu lại ở bản đó.

Ngày 2026-12-30, với `main` `07170b880` trên Linux: đối chiếu lại **V-01, V-08 và V-33**. App build, qua `voyage_` và được chụp lại. Các dòng khác giữ nguyên đánh giá cũ.

Ngày 2026-12-31, trên Windows: chỉ đối chiếu lại **V-09, V-10** và phần `AlertDialog` của **V-17**. Các dòng khác chưa kiểm trên Windows.

Ngày 2026-12-31, trên Linux (clang 21, lavapipe), với `main` `f1fa042e6`: đối chiếu lại **V-28, V-29, V-30, V-32, V-34, V-35, V-36**, phần `AlertDialog` của **V-17**, và thử **V-25, V-26, V-37**. App build, qua `voyage_` và được chụp 14 khung trước và sau khi bỏ cách làm tạm; 14 khung giống nhau từng byte. Các phép thử riêng dùng một trang tạm, không nằm trong repo. Các dòng khác giữ nguyên đánh giá cũ; chưa mục nào trong đợt này được kiểm trên Windows.

Ngày 2027-01-01, trên Windows 11 (MSVC), với `main` `776516239`: đối chiếu lại **V-24, V-25, V-29, V-34, V-37, V-39** và bỏ các cách làm tạm tương ứng; thêm V-40. V-13 được làm xong cùng ngày (thử bằng thông điệp cửa sổ; chưa thử bàn di chuột, chưa đo khung hình lúc nghỉ). V-04 chỉ đọc lại mã. Các dòng khác giữ nguyên đánh giá cũ.

Ngày 2027-01-01, trên Linux (clang, lavapipe), với nhánh Tessera `ca0f87f9d` (chưa lên `main`): làm **V-26**, đối chiếu **V-03** với bản mẫu, thêm **V-44**. App build, qua `voyage_` và được chụp ở nhiều vị trí cuộn. Các dòng khác giữ nguyên đánh giá cũ.

Ngày 2027-01-02: rà từng trang so với bản mẫu và đóng các khác biệt (màu theo nơi, trang Hành trình, bộ thẻ, biểu mẫu, Giới thiệu). Bảy bộ kiểm thử `voyage_` đạt trên Windows; chưa thử bằng tay trong cửa sổ.

**Trạng thái:** `Thiếu` là chưa có. `Một phần` là có nền nhưng chưa đủ cho Voyage. `Cần thử` là code có vẻ đủ nhưng chưa kiểm chứng. `Xong` là đã chạy trong Voyage và đã bỏ cách làm tạm.

**Ưu tiên:** `P0` chặn luồng chính hoặc nhận diện. `P1` làm trải nghiệm tốt hơn rõ rệt. `P2` làm sau bản demo đầu tiên.

## Hình ảnh và chữ

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue | Đã kiểm |
|---|---|---|---|---|---|---|---|
| V-01 | P0 | Hai font: Phudu cho tiêu đề, Plex cho nội dung | Xong | `font-family` chọn đúng họ font (Tessera `796d718a2`). Chỗ bản mẫu dùng `--font-display` nay cũng dùng nó; đổi `.hero` sang độ đậm 700 vẫn ra Phudu, ảnh giống từng byte | Không cần | Không cần | Chạy |
| V-02 | P0 | Tên địa danh nằm sau dãy núi | Xong | Ba lớp ảnh đúng thứ tự; chân chữ đặt theo đường chân trời của từng ảnh như bản mẫu (xem trên Windows ở 420, 800, 1200 px). `top: calc(30% + Xcqw)` dùng được từ Tessera `c4cb3d0be` | Không cần | Không cần | Chạy |
| V-03 | P1 | Ảnh lồng trong nét chữ | Cần thử | Tessera `ca0f87f9d` có `background-clip: text` và `mask-image: url()`. Bản mẫu không dùng kiểu nào trong hai kiểu này (chữ lớn nằm giữa hai lớp ảnh, xem V-02), nên Voyage không có gì để làm hay để chụp kiểm | Không cần | Chưa có | Đọc |
| V-04 | P1 | Trời, chữ và núi trôi lệch nhau khi cuộn | Xong | `animation-range` chưa được hỗ trợ, nên `Scene.tsx` tính dịch chuyển từ `onScroll` của `Scroll` theo đúng mốc của bản mẫu; tắt khi người dùng giảm chuyển động. Đã thử ở trang điểm đến | Không cần | [#1721](https://github.com/thnak/Tessera/issues/1721) | Chạy |
| V-05 | P1 | Video ngắn không tiếng ở đầu trang | Một phần | Tessera `d23c74053` cho `<video autoPlay muted loop>` trong TSX với `PlatformMedia` (đã thử trên Linux); Voyage chưa dùng và chưa thử trên Windows | Ba lớp ảnh | [#1303](https://github.com/thnak/Tessera/issues/1303), [#1302](https://github.com/thnak/Tessera/issues/1302), [#1301](https://github.com/thnak/Tessera/issues/1301) | Đọc |

## Màu theo địa điểm

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue | Đã kiểm |
|---|---|---|---|---|---|---|---|
| V-06 | P0 | Nhiều bảng màu cùng lúc trên một màn hình | Xong | Sáu thẻ mang sáu bảng màu, đúng ở bản sáng và bản tối | Không cần | Không cần | Chạy |
| V-07 | P1 | Đổi 15 theme lúc chạy, màu chuyển mượt khi mở điểm đến | Xong | `set_theme` đổi đúng theme và màu chuyển mượt khi đổi (xem trong cửa sổ trên Windows, Tessera `d23c74053`) | Không cần | Không cần | Chạy |
| V-08 | P1 | Kiểm tra font cho theme dùng hai gói font | Xong | Hai gói font (và một gói Noto dự phòng) nạp bằng `app::add_font_packs` | Không cần | Không cần | Chạy |

## Điều hướng và chuyển cảnh

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue | Đã kiểm |
|---|---|---|---|---|---|---|---|
| V-09 | P0 | Cảnh ba lớp phóng từ thẻ sang trang chi tiết | Xong | Bật `<Navigator>` và `viewTransitionName`; ảnh thẻ phóng thành ảnh đầu trang (mở Banff, Windows). Cần Tessera `a94527619` trở lên. Ngày 2027-01-01 đã thử mở từ danh sách đã cuộn rồi quay lại: giữ đúng vị trí cuộn | Không cần | [#1319](https://github.com/thnak/Tessera/issues/1319) | Chạy |
| V-10 | P1 | Hiệu ứng khác nhau theo từng trang | Xong | `<Route effect="slide">` cho trang lên chuyến và trang hành trình, còn lại `crossfade`. Cần Tessera có [PR #1912](https://github.com/thnak/Tessera/pull/1912). `slide` không đảo chiều khi quay lại | Không cần | [#1910](https://github.com/thnak/Tessera/issues/1910) | Chạy |
| V-11 | P0 | App không phải tự nối vòng lặp và điều hướng | Xong | `AppRuntime` lo vòng lặp, commit, đường dẫn đầu tiên, con trỏ nhập và `Storage` (`open_storage`, Tessera `ca0f87f9d`); `main.cpp` đã bỏ phần tự nối | Không cần | [#1238](https://github.com/thnak/Tessera/issues/1238), [#1225](https://github.com/thnak/Tessera/issues/1225) | Chạy |
| V-39 | P1 | Nút chuột bên (lùi, tới) để quay lại và đi tiếp | Xong | Tessera `a4d37bad8`. Cả hai nút chạy trên Windows (gửi thông điệp cửa sổ, chưa bấm chuột thật) | Không cần | Không cần | Chạy |

## Bản đồ, biểu đồ, số liệu

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue | Đã kiểm |
|---|---|---|---|---|---|---|---|
| V-12 | P0 | Bản đồ thế giới thật | Một phần | Voyage tự sinh bản đồ SVG từ dữ liệu của bản mẫu và hiển thị được, có ghi nguồn. `Map` trong `tessera-ui` nay có `MapSurfaceHost` và lớp đất liền ngoại tuyến (Tessera `d23c74053`); Voyage chưa dùng | `tools/gen.mjs` | [#1536](https://github.com/thnak/Tessera/issues/1536) | Chạy |
| V-13 | P0 | Kéo và phóng bản đồ bằng chuột | Xong | `WorldMap` (sinh bởi `tools/gen.mjs`) dùng `onWheel` và sự kiện con trỏ: lăn chuột để phóng theo bốn mức, kéo để dời, ghim và nút vẫn bấm được | Không cần | [#1536](https://github.com/thnak/Tessera/issues/1536) | Chạy |
| V-14 | P1 | Đường bay từ Việt Nam đến châu Mỹ | Xong | Cung đường bay sinh sẵn theo phép chiếu của bản mẫu, vẽ đúng tới Banff và Patagonia | Không cần | [#1536](https://github.com/thnak/Tessera/issues/1536) | Chạy |
| V-15 | P0 | Biểu đồ sống qua đổi trang, đổi theme, đổi cỡ | Cần thử | Biểu đồ của Voyage dựng bằng khối nên không dùng `ChartSurfaceHost` | Không cần | [#1097](https://github.com/thnak/Tessera/issues/1097), [#1087](https://github.com/thnak/Tessera/issues/1087) | Chưa |
| V-16 | P1 | Tiền ₫, ngày, tháng theo tiếng Việt | Xong | Ô ngày hiện `dd/mm/yyyy` (`dayFirst`), lịch có tên thứ, tháng tiếng Việt (Tessera `9f496823b`) | App tự định dạng tiền, ngày, số (`src/domain.cpp`) | [#1084](https://github.com/thnak/Tessera/issues/1084), [#1172](https://github.com/thnak/Tessera/issues/1172) | Chạy |

## Chạy và phát hành

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue | Đã kiểm |
|---|---|---|---|---|---|---|---|
| V-17 | P0 | Component không vỡ khi nút cao 40, chữ 16 | Một phần | `Select`, `DatePicker`, `TextField`, `Checkbox` không cắt chữ trong các theme của Voyage. `AlertDialog` (hộp "Xóa hết dữ liệu?") hiện đủ chữ, nút không gãy ở ba theme sáng, tối, tương phản cao của Voyage và ở bề ngang 420 px (Tessera `f1fa042e6`, Linux). Ba theme gốc của Tessera chưa thử | App không còn CSS nào chỉnh `AlertDialog` | Mở khi gặp lỗi | Chạy |
| V-18 | P0 | Chạy trên máy không có Vulkan 1.3 | Cần thử | Chưa thử: chỉ chạy trên Linux | Ghi rõ yêu cầu máy | Chưa rõ | Chưa |
| V-19 | P1 | RAM hợp lý khi có nhiều ảnh lớn | Bản release trên Windows 11, cửa sổ 1200 x 800: working set 122 MB lúc mở, khoảng 198 MB sau khi xem Uluru, Banff và Iceland (private 158 lên 338 MB). Lặp 5 vòng không tăng thêm sau vòng 2. Chưa đo bộ nhớ GPU, chưa xem đủ mọi điểm đến | Đã sửa rò ảnh bị loại khỏi bộ đệm (Tessera `d23c74053`). Đo nhanh trên Windows: working set 119 lên 166 MB, private 134 lên 277 MB khi xem trang điểm đến và hành trình; chưa đo lại đủ các điểm như lần trước | Giới hạn cỡ ảnh | [#1272](https://github.com/thnak/Tessera/issues/1272) | Chạy |
| V-20 | P2 | Bộ cài và bản portable chính thức | Một phần | CPack ra zip portable, đã giải nén và chạy trên Linux; chưa thử trên Windows, chưa có bộ cài | File zip | [#1863](https://github.com/thnak/Tessera/issues/1863) | Chạy (Linux) |
| V-21 | P2 | Thông báo Windows nhắc chuyến đi | Một phần | Nhắc chuyến đi trong 7 ngày lúc mở app, bấm thì mở chuyến; thử với máy chủ D-Bus giả, chưa thấy thông báo thật trên Windows. Không nhắc khi app đóng | Nhắc trong app | [#1036](https://github.com/thnak/Tessera/issues/1036) | Chạy (Linux) |
| V-22 | P2 | Tự cập nhật | Thiếu | Chưa xem lại | Tải bản mới từ GitHub | [#1862](https://github.com/thnak/Tessera/issues/1862) | Chưa |

## Phát hiện khi viết app

Đều đã gặp khi build hoặc chạy Voyage với `c06e0fff4`, trừ chỗ ghi khác. Mã V-31 đã hủy (giả thuyết ban đầu sai), không dùng lại.

| Mã | Ưu tiên | Hiện tượng | Trạng thái | Làm tạm |
|---|---|---|---|---|
| V-23 | P2 | Lớp của thành phần mới chỉ được tạo lúc build, nên lần build đầu lỗi liên kết cho tới khi cấu hình lại | Xong (Tessera `c4cb3d0be`): lớp mới liên kết được ngay lần build đầu | Không cần |
| V-24 | P1 | `clamp()`, `min()`, `calc()` chứa `vw` bị bỏ qua ở `height` và `font-size` | Xong | Đã bỏ mốc `@media`: chiều cao cảnh và cỡ chữ dùng `clamp()`, `min()` như bản mẫu |
| V-25 | P1 | Cỡ chữ theo bề ngang khung (`cqw`) | Xong | Đã bỏ mốc `@media`: tên địa danh dùng `cqw` (Tessera `4b12944b9`; xem V-40) |
| V-26 | P1 | Đường đi vẽ theo tay cuộn | Xong. Có đường uốn lượn, người đi, bản đồ đóng khung theo chặng, thanh chọn ngày và cột ảnh dính. Khác bản mẫu: bản đồ và ảnh đổi ngay, không phóng hay trượt dần | Không cần |
| V-27 | P2 | Không nghiêng được bộ thẻ theo vị trí cuộn | Xong. Bộ thẻ xòe, đè nhau, hít vào giữa, mờ hai mép, có nút Thẻ trước/Thẻ sau và bấm để căn giữa. Ô cuộn chưa nhận tiêu điểm bàn phím | Không cần |
| V-28 | P1 | `grid-template` viết gộp làm mất tên vùng | Xong | Đã bỏ: `.two` dùng `grid-template` viết gộp như bản mẫu |
| V-29 | P1 | "Theo máy" theo chế độ sáng, tối của hệ điều hành | Xong | Đã bỏ: `App.tsx` đọc `useMediaQuery` (Tessera `c23409f07`). Giá trị tới app lúc mở; chưa thử đổi giao diện hệ điều hành khi app đang chạy |
| V-30 | P1 | Callback của thành phần con trong `.map` đọc trường bản ghi sinh ra C++ sai kiểu | Xong | Đã bỏ: `Choice` nhận `onPick` đọc `o.k`; kiểm thử bấm nút thật |
| V-32 | P1 | `Scroll` xếp các con theo hàng ngang, khác khối cuộn của trình duyệt | Xong | Đã bỏ cột bọc trong `Scroll` |
| V-33 | **P0** | Thành phần dựng muộn (trang theo route) mất prop của thành phần cháu: cảnh, nhãn nút, số bước để trống | Xong | Đã sửa ở `e38fb475d`; `src/late_mount.hpp` đã xóa |
| V-34 | P2 | Ô lưới có `width: 100%` bọc (hoặc là) hộp `aspect-ratio` cao 0, nên bản đồ thế giới gần như biến mất | Xong | Đã bỏ: `.map-split` dùng lưới như bản mẫu |
| V-35 | P2 | Mẫu danh sách lồng trong mẫu danh sách báo `TESSERA_CODEGEN_UNSUPPORTED` | Xong | Đã bỏ 12 ô viết tay: `Strip`, `YearRow`, `StripPick` dùng `strip.map` |
| V-36 | P2 | Trong mẫu danh sách, `<img src={record.field}>` báo lỗi "does not name a declared cell or prop" | Xong | Đã bỏ thành phần `DeckCard` |
| V-37 | P1 | SVG: `var()` trong `fill`/`stroke`, `className` và `strokeDasharray` trên `<path>`, con động | Xong | `var()`, `strokeDasharray`, `className` và con sinh bằng `.map` hoặc điều kiện trong `<svg>` đã dùng được (Tessera `c4cb3d0be`, kiểm thử) |
| V-38 | P2 | Tên lớp CSS và tên thành phần của `tessera-ui` là toàn cục, trùng với tên của app | Xong (Tessera `d23c74053`): CSS của `tessera-ui` nằm trong `@layer`, lớp và thành phần của app được ưu tiên | Không cần (tên đã đổi trong app có thể giữ) |
| V-40 | P1 | Giá trị `cq*` (ví dụ `font-size: 18cqw`) có thể bị bố cục tính như chữ 16px sau khi cây style được dựng lại: chữ vẽ đúng cỡ nhưng hộp chỉ cao 16px, nên lề `em` lệch. Lỗi ở `AppHost`, không phải ở `em` | Xong | Đã vào `main` của Tessera (`9f496823b`) |
| V-41 | P2 | `Math.min(700.0, e.offsetY)` (trường `float` của sự kiện với số thực) qua được bộ phân tích nhưng sinh ra C++ không biên dịch được (`std::min` khác kiểu) | Xong | Đã vào `main` của Tessera (`9f496823b`) |
| V-42 | P1 | Lịch trong `DatePicker` mở ở tháng 1/1970 khi giá trị của app đến sau lúc dựng (`useObservable`) | Xong | Đã vào `main` của Tessera (`9f496823b`) |
| V-43 | P2 | `tessera_add_app` chỉ chép `tessera-ui` vào `packages/` khi chưa có, nên cập nhật Tessera không cập nhật thư viện thành phần của app | Xong (Tessera `c4cb3d0be`): tệp chưa sửa được cập nhật, tệp app đã sửa được giữ | Không cần |
| V-44 | P1 | `position: sticky` không bám: phần tử được dàn như `relative` và cuộn đi mất (`style_resolve.cpp`, Tessera `ca0f87f9d`) | Xong. App đã bỏ `translateY`, dùng `position: sticky` | Không cần |
| V-45 | P2 | `DatePicker`, `Select` của `tessera-ui` chỉ dùng `label` làm tên trợ năng, không hiện nhãn | Thiếu | App tự thêm `Text` |
| V-46 | P1 | Chưa thấy vòng tiêu điểm `:focus-visible` của app khi Tab trong `voyage_dev`; chưa rõ do Tab không chuyển hay vòng không vẽ | Cần thử | Không có |
| V-47 | P2 | `<a href>` nằm trong `Text` không phải điểm dừng Tab | Thiếu | `<a>` riêng trong hàng `flex-wrap` |
| V-48 | P2 | Phần tử `flex: 1` trong cột cao tự động bị cao 0 (trình duyệt: cao theo nội dung) | Thiếu | `flex: none` |
| V-49 | P2 | Khoảng trắng cuối `Text` bị cắt dù có `white-space: pre-wrap` | Thiếu | Chừa lề cho liên kết |
| V-50 | P2 | `tabIndex` chỉ nhận hằng `0` hoặc `-1`; `<Scroll>` không nhận `tabIndex` | Thiếu | `aria-disabled`; bộ thẻ không nhận tiêu điểm |
| V-51 | P2 | `z-index` không nội suy trong `@keyframes`; thành phần trong `.map` có nút bọc nên `z-index` ở gốc không xếp được với thẻ khác | Thiếu | Tính trong TSX |
| V-52 | P2 | Lề trong ở cuối một hàng con không tính vào tầm cuộn | Thiếu | Khối đệm |
| V-53 | P2 | `Math.round`, `Math.abs` bị từ chối ở vài vị trí trong TSX | Thiếu | Viết cách khác |

### V-33: đã sửa

Trước đây lệnh `schedule_update()` gọi trước khi thành phần gắn scheduler bị bỏ; nay Tessera giữ lại (`e38fb475d`). Đã xóa `src/late_mount.hpp`: `voyage_app_tests` đạt, `explore`, `destination`, `trip-dark` và đoạn hoạt hình chụp lại giống từng byte bản có cách làm tạm, các trang `/plan`, `/trips`, `/trips/1`, `/settings` hiện đủ chữ.

## Điều kiện đóng các mục P0

- **V-01** (đạt 2026-12-30): hai font cùng độ đậm 700 trên một màn hình hiện đúng font của mình, đo và vẽ khớp nhau.
- **V-02:** ở mọi cỡ cửa sổ từ 420 đến 1600 px, chữ bị che đúng theo viền núi và không có viền răng cưa.
- **V-33** (đạt 2026-12-30): xóa được `late_mount.hpp` mà `voyage_app_tests` vẫn đạt.
- **V-09:** mở và quay lại từ thẻ bất kỳ, kể cả khi danh sách đã cuộn, không nháy và không méo.
- **V-11:** `main.cpp` và `script.cpp` của Voyage không gọi commit điều hướng hay xử lý hàng đợi.
- **V-12, V-13:** thấy đủ 6 điểm đến, kéo và lăn chuột được. Khi ngừng thao tác, app không vẽ thêm khung hình.
- **V-15:** đổi trang 20 lần, đổi theme và đổi cỡ cửa sổ, biểu đồ vẫn đúng.
- **V-17:** mọi component Voyage dùng không cắt chữ ở ba theme gốc.
- **V-18:** exe mở được trên một máy chỉ có DirectX.

## Cách cập nhật

1. Phát hiện chỗ thiếu thì thêm dòng mới với mã kế tiếp. Không dùng lại mã cũ.
2. Trong code, đánh dấu cách làm tạm bằng `// TESSERA-GAP V-xx` để tìm lại được.
3. Khi nâng phiên bản Tessera, xem lại mọi dòng chưa `Xong`.
4. Chỉ chuyển sang `Xong` khi đã chạy trong Voyage và đã xóa cách làm tạm.
