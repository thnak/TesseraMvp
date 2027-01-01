# Theo dõi những gì Tessera chưa đáp ứng

Voyage được phép thiết kế vượt khả năng hiện tại của Tessera. Mỗi chỗ vượt phải có một dòng ở đây, kèm cách làm tạm để app vẫn chạy được.

Đối chiếu lại ngày 2026-12-29 với Tessera `c06e0fff4`, khi viết bản chạy bằng Tessera trong [`tessera/`](../tessera/README.md). Cột "Đã kiểm" nói rõ mức kiểm chứng: **Chạy** là đã build và chạy trong Voyage trên Linux (Vulkan bằng lavapipe, chụp khung hình hoặc kiểm thử headless); **Đọc** là chỉ đọc mã nguồn Tessera; **Chưa** là giữ nguyên đánh giá ngày 2026-12-22 (`19fbf332c`). Lần đó chưa mục nào được kiểm trên Windows. App cũng build và qua kiểm thử với `origin/main` `754ab605d` (cùng ngày); các mục dưới đây không được đối chiếu lại ở bản đó.

Ngày 2026-12-30, với `main` `07170b880` trên Linux: đối chiếu lại **V-01, V-08 và V-33**. App build, qua `voyage_` và được chụp lại. Các dòng khác giữ nguyên đánh giá cũ.

Ngày 2026-12-31, trên Windows: chỉ đối chiếu lại **V-09, V-10** và phần `AlertDialog` của **V-17**. Các dòng khác chưa kiểm trên Windows.

**Trạng thái:** `Thiếu` là chưa có. `Một phần` là có nền nhưng chưa đủ cho Voyage. `Cần thử` là code có vẻ đủ nhưng chưa kiểm chứng. `Xong` là đã chạy trong Voyage và đã bỏ cách làm tạm.

**Ưu tiên:** `P0` chặn luồng chính hoặc nhận diện. `P1` làm trải nghiệm tốt hơn rõ rệt. `P2` làm sau bản demo đầu tiên.

## Hình ảnh và chữ

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue | Đã kiểm |
|---|---|---|---|---|---|---|---|
| V-01 | P0 | Hai font: Phudu cho tiêu đề, Plex cho nội dung | Xong | `font-family` chọn đúng họ font (Tessera `796d718a2`). Chỗ bản mẫu dùng `--font-display` nay cũng dùng nó; đổi `.hero` sang độ đậm 700 vẫn ra Phudu, ảnh giống từng byte | Không cần | Không cần | Chạy |
| V-02 | P0 | Tên địa danh nằm sau dãy núi | Một phần | Ba lớp ảnh đúng thứ tự, chữ nằm sau núi ở 420, 800, 1200, 1600 px | Vị trí và cỡ chữ đặt theo mốc `@media` (xem V-25); ở banner và slim chữ bị che nhiều ở vài cỡ | Không cần | Chạy |
| V-03 | P1 | Ảnh lồng trong nét chữ | Thiếu | `background-clip` bị từ chối; `mask-image` chỉ nhận gradient | Không dùng kiểu này | Chưa có | Đọc |
| V-04 | P1 | Trời, chữ và núi trôi lệch nhau khi cuộn | Một phần | `animation-timeline` được phân tích; chưa thử trong app | Để tĩnh | [#1721](https://github.com/thnak/Tessera/issues/1721) | Đọc |
| V-05 | P1 | Video ngắn không tiếng ở đầu trang | Cần thử | Đã có provider phát media cho Windows (Media Foundation) và Linux (GStreamer) | Ba lớp ảnh | [#1303](https://github.com/thnak/Tessera/issues/1303), [#1302](https://github.com/thnak/Tessera/issues/1302), [#1301](https://github.com/thnak/Tessera/issues/1301) | Đọc |

## Màu theo địa điểm

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue | Đã kiểm |
|---|---|---|---|---|---|---|---|
| V-06 | P0 | Nhiều bảng màu cùng lúc trên một màn hình | Xong | Sáu thẻ mang sáu bảng màu, đúng ở bản sáng và bản tối | Không cần | Không cần | Chạy |
| V-07 | P1 | Đổi 15 theme lúc chạy, màu chuyển mượt khi mở điểm đến | Một phần | `set_theme` đổi đúng theme theo địa điểm và sáng, tối, tương phản cao; chưa có chuyển màu mượt | Đổi ngay | Không cần | Chạy |
| V-08 | P1 | Kiểm tra font cho theme dùng hai gói font | Cần thử | Một theme đã ghim được nhiều gói font (Tessera `796d718a2`). Gói chỉ ghim phiên bản, không nạp font; Voyage vẫn khai một gói `ibm-plex` và chưa thử thêm gói Phudu | App truyền bốn tệp font cho host | Không cần | Đọc |

## Điều hướng và chuyển cảnh

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue | Đã kiểm |
|---|---|---|---|---|---|---|---|
| V-09 | P0 | Cảnh ba lớp phóng từ thẻ sang trang chi tiết | Xong | Bật `<Navigator>` và `viewTransitionName`; ảnh thẻ phóng thành ảnh đầu trang (mở Banff, Windows). Cần Tessera `a94527619` trở lên. Ngày 2027-01-01 đã thử mở từ danh sách đã cuộn rồi quay lại: giữ đúng vị trí cuộn | Không cần | [#1319](https://github.com/thnak/Tessera/issues/1319) | Chạy |
| V-10 | P1 | Hiệu ứng khác nhau theo từng trang | Xong | `<Route effect="slide">` cho trang lên chuyến và trang hành trình, còn lại `crossfade`. Cần Tessera có [PR #1912](https://github.com/thnak/Tessera/pull/1912). `slide` không đảo chiều khi quay lại | Không cần | [#1910](https://github.com/thnak/Tessera/issues/1910) | Chạy |
| V-11 | P0 | App không phải tự nối vòng lặp và điều hướng | Một phần | `AppRuntime::commit_each_frame` lo việc commit; `main.cpp` vẫn phải đẩy và commit đường dẫn đầu tiên, và tự tạo `CaretSeam`, `BehaviorBinding` | Nối trong `main.cpp` | [#1238](https://github.com/thnak/Tessera/issues/1238), [#1225](https://github.com/thnak/Tessera/issues/1225) | Chạy |

## Bản đồ, biểu đồ, số liệu

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue | Đã kiểm |
|---|---|---|---|---|---|---|---|
| V-12 | P0 | Bản đồ thế giới thật | Một phần | Voyage tự sinh bản đồ SVG từ dữ liệu của bản mẫu và hiển thị được, có ghi nguồn. `Map` trong `tessera-ui` chưa thử | `tools/gen.mjs` | [#1536](https://github.com/thnak/Tessera/issues/1536) | Chạy |
| V-13 | P0 | Kéo và phóng bản đồ bằng chuột | Thiếu | Chưa xem lại phần `Map` của thư viện | Nút phóng to, thu nhỏ | [#1536](https://github.com/thnak/Tessera/issues/1536) | Chưa |
| V-14 | P1 | Đường bay từ Việt Nam đến châu Mỹ | Xong | Cung đường bay sinh sẵn theo phép chiếu của bản mẫu, vẽ đúng tới Banff và Patagonia | Không cần | [#1536](https://github.com/thnak/Tessera/issues/1536) | Chạy |
| V-15 | P0 | Biểu đồ sống qua đổi trang, đổi theme, đổi cỡ | Cần thử | Biểu đồ của Voyage dựng bằng khối nên không dùng `ChartSurfaceHost` | Không cần | [#1097](https://github.com/thnak/Tessera/issues/1097), [#1087](https://github.com/thnak/Tessera/issues/1087) | Chưa |
| V-16 | P1 | Tiền ₫, ngày, tháng theo tiếng Việt | Một phần | `DatePicker` hiện ngày dạng `2027-10-10`, không theo tiếng Việt | App tự định dạng tiền, ngày, số (`src/domain.cpp`) | [#1084](https://github.com/thnak/Tessera/issues/1084), [#1172](https://github.com/thnak/Tessera/issues/1172) | Chạy |

## Chạy và phát hành

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue | Đã kiểm |
|---|---|---|---|---|---|---|---|
| V-17 | P0 | Component không vỡ khi nút cao 40, chữ 16 | Một phần | `Select`, `DatePicker`, `TextField`, `Checkbox` không cắt chữ trong các theme của Voyage; `AlertDialog` chỉ rộng khoảng 190 px và gãy chữ nút, đã sửa ở Tessera `41f786355` (bản tối, Windows), ba theme gốc chưa thử | Chỉnh CSS trong app | Mở khi gặp lỗi | Chạy |
| V-18 | P0 | Chạy trên máy không có Vulkan 1.3 | Cần thử | Chưa thử: chỉ chạy trên Linux | Ghi rõ yêu cầu máy | Chưa rõ | Chưa |
| V-19 | P1 | RAM hợp lý khi có nhiều ảnh lớn | Một phần | Chưa đo RAM của Voyage | Giới hạn cỡ ảnh | [#1272](https://github.com/thnak/Tessera/issues/1272) | Chưa |
| V-20 | P2 | Bộ cài và bản portable chính thức | Thiếu | Có CPack; chưa thử đóng gói Voyage | File zip | [#1863](https://github.com/thnak/Tessera/issues/1863) | Đọc |
| V-21 | P2 | Thông báo Windows nhắc chuyến đi | Thiếu | Có giao diện `NotificationService`, chưa thấy backend hệ điều hành | Nhắc trong app | [#1036](https://github.com/thnak/Tessera/issues/1036) | Đọc |
| V-22 | P2 | Tự cập nhật | Thiếu | Chưa xem lại | Tải bản mới từ GitHub | [#1862](https://github.com/thnak/Tessera/issues/1862) | Chưa |

## Phát hiện khi viết app

Đều đã gặp khi build hoặc chạy Voyage với `c06e0fff4`, trừ chỗ ghi khác. Mã V-31 đã hủy (giả thuyết ban đầu sai), không dùng lại.

| Mã | Ưu tiên | Hiện tượng | Trạng thái | Làm tạm |
|---|---|---|---|---|
| V-23 | P2 | Lớp của thành phần mới chỉ được tạo lúc build, nên lần build đầu lỗi liên kết cho tới khi cấu hình lại | Thiếu | Commit các lớp trong `src/components` |
| V-24 | P1 | `clamp()`, `min()`, `calc()` chứa `vw` bị bỏ qua ở `height` và `font-size` | Thiếu | Mốc `@media` |
| V-25 | P1 | Không có đơn vị `cqw` | Thiếu | Mốc `@media` |
| V-26 | P1 | TSX không nhận được sự kiện cuộn và chiều cao phần tử, nên đường đi không vẽ theo tay cuộn (mới đọc, chưa thử hết các API) | Thiếu | Chọn điểm dừng, ngày hoặc ghim |
| V-27 | P2 | Không nghiêng được bộ thẻ theo vị trí cuộn | Thiếu | Một hàng cuộn ngang |
| V-28 | P1 | `grid-template` viết gộp làm mất tên vùng | Thiếu | Khai báo `grid-template-areas` và `grid-template-columns` riêng |
| V-29 | P1 | `useMediaQuery` trong thành phần có `useService` sinh getter sai kiểu, C++ không biên dịch | Thiếu | "Theo máy" hiện giống bản sáng |
| V-30 | P1 | Callback của thành phần con trong `.map` đọc trường bản ghi sinh ra C++ sai kiểu | Đã sửa ở `596424456` (sau `c06e0fff4`), chưa thử lại | Con nhận khóa vô hướng và tự gọi service |
| V-32 | P1 | `Scroll` xếp các con theo hàng ngang, khác khối cuộn của trình duyệt | Thiếu | Bọc nội dung trong một `View` cột |
| V-33 | **P0** | Thành phần dựng muộn (trang theo route) mất prop của thành phần cháu: cảnh, nhãn nút, số bước để trống | Xong | Đã sửa ở `e38fb475d`; `src/late_mount.hpp` đã xóa |
| V-34 | P2 | Ô lưới chỉ chứa con `position: absolute` không lấy chiều cao từ `aspect-ratio` (bản đồ thế giới cao gần bằng 0) | Thiếu | Dùng flex |
| V-35 | P2 | Mẫu danh sách lồng trong mẫu danh sách báo `TESSERA_CODEGEN_UNSUPPORTED` | Thiếu | Viết đủ 12 ô |
| V-36 | P2 | Trong mẫu danh sách, `<img src={record.field}>` báo lỗi "does not name a declared cell or prop" | Thiếu | Thành phần con nhận prop vô hướng |
| V-37 | P1 | SVG: không `var()` trong `fill`/`stroke`, không `className` hay `strokeDasharray` trên `<path>`, không có con động | Một phần | Mỗi lớp màu một `<svg>` dùng `currentColor`; hình Anangu chưa chuyển, thẻ đó để trống |
| V-38 | P2 | Tên lớp CSS và tên thành phần của `tessera-ui` là toàn cục, trùng với tên của app | Thiếu | Đổi tên trong app |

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
