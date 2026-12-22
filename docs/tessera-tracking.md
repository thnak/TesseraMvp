# Theo dõi những gì Tessera chưa đáp ứng

Voyage được phép thiết kế vượt khả năng hiện tại của Tessera. Mỗi chỗ vượt phải có một dòng ở đây, kèm cách làm tạm để app vẫn chạy được.

Đối chiếu lần đầu ngày 2026-12-22 với Tessera `19fbf332c`, bằng cách đọc code, tài liệu và issue. Chưa mục nào được chạy thử trong Voyage. Danh sách này tạm dừng trong lúc hoàn thiện bản mẫu Vite.

**Trạng thái:** `Thiếu` là chưa có. `Một phần` là có nền nhưng chưa đủ cho Voyage. `Cần thử` là code có vẻ đủ nhưng chưa kiểm chứng. `Xong` là đã chạy trong Voyage và đã bỏ cách làm tạm.

**Ưu tiên:** `P0` chặn luồng chính hoặc nhận diện. `P1` làm trải nghiệm tốt hơn rõ rệt. `P2` làm sau bản demo đầu tiên.

## Hình ảnh và chữ

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue |
|---|---|---|---|---|---|---|
| V-01 | P0 | Hai font: Phudu cho tiêu đề, Plex cho nội dung | Thiếu | `font-family` chỉ được đọc, chưa dùng để chọn font. Font được chọn theo độ đậm | Nạp Phudu ở mức 800, Plex ở 400, 600, 700. Tiêu đề đặt `font-weight: 800` | Chưa có issue mở |
| V-02 | P0 | Tên địa danh nằm sau dãy núi | Cần thử | PNG và WebP có nền trong suốt, `z-index` | Xếp ba lớp: trời, chữ, núi đã cắt nền | Không cần |
| V-03 | P1 | Ảnh lồng trong nét chữ | Thiếu | Không có `background-clip: text`, `mask-image` không nhận `url()` | Không dùng kiểu này trong MVP | Chưa có |
| V-04 | P1 | Trời, chữ và núi trôi lệch nhau khi cuộn | Một phần | `animation-timeline` có `scroll()` và `view()` ở mức tập con | Để tĩnh | [#1721](https://github.com/thnak/Tessera/issues/1721) |
| V-05 | P1 | Video ngắn không tiếng ở đầu trang | Thiếu | Có bộ điều khiển và nguồn giả, chưa có bộ giải mã | Ba lớp ảnh | [#1303](https://github.com/thnak/Tessera/issues/1303), [#1302](https://github.com/thnak/Tessera/issues/1302), [#1301](https://github.com/thnak/Tessera/issues/1301) |

## Màu theo địa điểm

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue |
|---|---|---|---|---|---|---|
| V-06 | P0 | Nhiều bảng màu cùng lúc trên một màn hình | Cần thử | Token kế thừa theo cây giao diện, `MediaTheme` dùng cách này | Lớp trong `places.css` | Không cần |
| V-07 | P1 | Đổi 15 theme lúc chạy, màu chuyển mượt khi mở điểm đến | Cần thử | `set_theme` đổi ngay cả cửa sổ. Mẫu `view-transition` có đổi theme kèm hiệu ứng | Crossfade cả trang | Không cần |
| V-08 | P1 | Kiểm tra font cho theme dùng hai gói font | Thiếu | Mỗi theme chỉ ghim một gói font | Gộp hai font vào một gói của Voyage | Chưa có |

## Điều hướng và chuyển cảnh

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue |
|---|---|---|---|---|---|---|
| V-09 | P0 | Cảnh ba lớp phóng từ thẻ sang trang chi tiết | Cần thử | Tên chuyển cảnh nhận biểu thức động. `samples/navigator` mới dùng khối màu | Crossfade | [#1319](https://github.com/thnak/Tessera/issues/1319) |
| V-10 | P1 | Hiệu ứng khác nhau theo từng trang | Thiếu | ADR-152 chỉ có một hiệu ứng cho cả cửa sổ | Crossfade cho mọi trang | Chưa có |
| V-11 | P0 | App không phải tự nối vòng lặp và điều hướng | Một phần | Phải nối tay trong `main.cpp` | Làm theo Notes | [#1238](https://github.com/thnak/Tessera/issues/1238), [#1225](https://github.com/thnak/Tessera/issues/1225) |

## Bản đồ, biểu đồ, số liệu

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue |
|---|---|---|---|---|---|---|
| V-12 | P0 | Bản đồ thế giới thật | Thiếu | Chỉ có quần đảo mẫu | Voyage tự đóng gói dữ liệu, có ghi nguồn | [#1536](https://github.com/thnak/Tessera/issues/1536) |
| V-13 | P0 | Kéo và phóng bản đồ bằng chuột | Thiếu | Có lệnh phóng và dịch, chưa nối với chuột | Nút phóng to, thu nhỏ | [#1536](https://github.com/thnak/Tessera/issues/1536) |
| V-14 | P1 | Đường bay từ Việt Nam đến châu Mỹ | Cần thử | Có cung đường lớn và cắt ở kinh tuyến 180 | Không cần | [#1536](https://github.com/thnak/Tessera/issues/1536) |
| V-15 | P0 | Biểu đồ sống qua đổi trang, đổi theme, đổi cỡ | Một phần | Có `ChartSurfaceHost`, issue còn mở | App tự gắn bằng C++ như gallery | [#1097](https://github.com/thnak/Tessera/issues/1097), [#1087](https://github.com/thnak/Tessera/issues/1087) |
| V-16 | P1 | Tiền ₫, ngày, tháng theo tiếng Việt | Một phần | Định dạng theo vùng chưa đủ | App tự định dạng | [#1084](https://github.com/thnak/Tessera/issues/1084), [#1172](https://github.com/thnak/Tessera/issues/1172) |

## Chạy và phát hành

| Mã | Ưu tiên | Voyage cần | Trạng thái | Hiện có ở Tessera | Làm tạm | Issue |
|---|---|---|---|---|---|---|
| V-17 | P0 | Component không vỡ khi nút cao 40, chữ 16 | Cần thử | Mặc định là 32 và 14 | Chỉnh CSS trong app | Mở khi gặp lỗi |
| V-18 | P0 | Chạy trên máy không có Vulkan 1.3 | Cần thử | Mã nguồn có backend D3D12 và D3D11 | Ghi rõ yêu cầu máy | Chưa rõ |
| V-19 | P1 | RAM hợp lý khi có nhiều ảnh lớn | Một phần | Notes dùng khoảng 160 đến 210 MB | Giới hạn cỡ ảnh | [#1272](https://github.com/thnak/Tessera/issues/1272) |
| V-20 | P2 | Bộ cài và bản portable chính thức | Thiếu | Có CPack tạo file zip | File zip | [#1863](https://github.com/thnak/Tessera/issues/1863) |
| V-21 | P2 | Thông báo Windows nhắc chuyến đi | Thiếu | Chỉ có bản giả | Nhắc trong app | [#1036](https://github.com/thnak/Tessera/issues/1036) |
| V-22 | P2 | Tự cập nhật | Thiếu | Đang ở mức thiết kế | Tải bản mới từ GitHub | [#1862](https://github.com/thnak/Tessera/issues/1862) |

## Điều kiện đóng các mục P0

- **V-01:** hai font cùng độ đậm 700 trên một màn hình hiện đúng font của mình, đo và vẽ khớp nhau.
- **V-02:** ở mọi cỡ cửa sổ từ 420 đến 1600 px, chữ bị che đúng theo viền núi và không có viền răng cưa.
- **V-06:** sáu thẻ mang sáu bảng màu, đổi sáng và tối thì cả sáu cùng đổi.
- **V-09:** mở và quay lại từ thẻ bất kỳ, kể cả khi danh sách đã cuộn, không nháy và không méo.
- **V-11:** `main.cpp` của Voyage không gọi commit điều hướng hay xử lý hàng đợi.
- **V-12, V-13:** thấy đủ 6 điểm đến, kéo và lăn chuột được. Khi ngừng thao tác, app không vẽ thêm khung hình.
- **V-15:** đổi trang 20 lần, đổi theme và đổi cỡ cửa sổ, biểu đồ vẫn đúng.
- **V-17:** mọi component Voyage dùng không cắt chữ ở ba theme gốc.
- **V-18:** exe mở được trên một máy chỉ có DirectX.

## Cách cập nhật

1. Phát hiện chỗ thiếu thì thêm dòng mới với mã kế tiếp. Không dùng lại mã cũ.
2. Trong code, đánh dấu cách làm tạm bằng `// TESSERA-GAP V-xx` để tìm lại được.
3. Khi nâng phiên bản Tessera, xem lại mọi dòng chưa `Xong`.
4. Chỉ chuyển sang `Xong` khi đã chạy trong Voyage và đã xóa cách làm tạm.
