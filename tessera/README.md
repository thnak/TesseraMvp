# Voyage chạy bằng Tessera

Bản native của Voyage, viết bằng TSX và biên dịch thành C++ bằng [Tessera](https://github.com/thnak/Tessera). Không có trình duyệt, không có JavaScript lúc chạy. Bản mẫu React ở thư mục gốc vẫn là nguồn thiết kế và dữ liệu.

![Một phiên mẫu: khám phá, điểm đến, hành trình, lên chuyến, bản tối](docs/images/voyage.png)

| | |
|---|---|
| ![Khám phá](docs/images/explore.png) | ![Điểm đến](docs/images/destination.png) |
| ![Hành trình](docs/images/journey.png) | ![Một chuyến đã lưu, bản tối](docs/images/trip-dark.png) |

Ảnh chụp bằng lavapipe trên Linux. Ảnh địa danh trong các hình giữ giấy phép CC0, CC BY hoặc CC BY-SA của tác giả gốc; tên tác giả và giấy phép từng ảnh nằm ở [`src/data/photos.ts`](../src/data/photos.ts) và trang "Số liệu lấy từ đâu" trong app. Dữ liệu đường đi © những người đóng góp cho OpenStreetMap (ODbL); địa hình từ Terrain Tiles của Mapzen.

## Build

Cần CMake 3.24, Ninja, trình biên dịch C++23, Node (bản dùng được cho Vite 8), Vulkan SDK (có `glslc`) và một bản mã nguồn Tessera.

```sh
npm ci                       # ở thư mục gốc: dữ liệu được sinh từ bản mẫu
cd tessera
cmake --preset release -DTESSERA_SOURCE_DIR=<thư mục Tessera>
cmake --build --preset release
ctest --preset release -R voyage_
./build/release/voyage       # chạy từ thư mục tessera/
```

Đã kiểm trên Linux (clang 21). Trên Windows 11 (MSVC) đã build, chạy `voyage_app_tests` và thử điều hướng trong cửa sổ thật ngày 2027-01-01; chưa kiểm hết mọi trang.

Lần đầu thêm một thành phần TSX mới phải cấu hình lại (V-23).

## Chạy với công cụ phát triển (`voyage_dev`)

`voyage_dev` chạy các màn hình TSX qua trình thông dịch, với service C++ thật của app. Sửa TSX hoặc CSS thì thấy ngay, không phải build lại; sửa C++ thì vẫn phải build. Bản này không build mặc định và chưa kiểm trên Windows.

```sh
cmake --build --preset release --target voyage_dev
./build/release/voyage_dev --window      # bỏ --window để điều khiển bằng lệnh JSON qua stdin
```

Chưa làm được: ảnh địa danh và hình vector chưa vẽ, và bản này không lưu chuyến đi. Lệnh đầy đủ xem [`docs/guides/dev-tool.md`](https://github.com/thnak/Tessera/blob/main/docs/guides/dev-tool.md) của Tessera.

## Bản portable

```sh
cmake --build --preset release --target package   # ra build/release/voyage-0.1.0-<nền>.zip
```

Giải nén rồi chạy `voyage` trong thư mục đó; mở từ đâu cũng được. Tệp chạy, `assets/`, `licenses/` và `voyage-data/` (tạo khi chạy) nằm cạnh nhau. Đã thử trên Linux; chưa thử trên Windows.

## Nhắc chuyến đi

Lúc mở, nếu có chuyến khởi hành trong 7 ngày tới, app gửi một thông báo hệ thống (mỗi ngày tối đa một lần); bấm vào thì mở chuyến đó. Trên Linux dùng `org.freedesktop.Notifications`, trên Windows dùng biểu tượng ở khay hệ thống. App không chạy thì không có nhắc. Chưa thử trên Windows.

## Chụp ảnh tất định

`--capture ra.png` chụp một trang không cần cửa sổ: `--route`, `--month`, `--scheme light|dark|high-contrast`, `--width`, `--height`, `--view map`, `--leg`, `--demo` (hai chuyến mẫu), `--today yyyymmdd`, `--scroll px` (cuộn trang trước khi chụp). `--record thư_mục` ghi chuỗi khung của một phiên mẫu.

```sh
tools/shots.sh build/release/voyage      # làm lại docs/images, chạy từ tessera/
```

Hai lần chạy trên cùng một máy cho tệp giống nhau từng byte. Máy không có màn hình thì bọc bằng `xvfb-run -a`.

## Font

App nạp IBM Plex Sans (400, 600, 700) và Phudu ExtraBold qua hai gói font, `assets/fonts/*.font-pack.json` (`font_packs()` trong `src/app.cpp`, `app::add_font_packs`). CSS chọn font bằng `font-family`, như bản mẫu: tiêu đề lớn, tên địa danh và tên điểm dừng dùng `var(--font-display)` (Phudu); phần còn lại là IBM Plex Sans, họ của tệp nạp đầu tiên. Phudu chỉ có độ đậm 800 nên mọi `font-weight` trên chữ Phudu đều ra bản ExtraBold. Noto Sans Arabic và Noto Sans Tifinagh chỉ để dự phòng cho tên ảnh trên trang Giới thiệu (`.credit-info` liệt kê chúng trong `font-family`; Tessera chỉ tìm font dự phòng khi phần tử có `font-family`). Liên kết `<a href>` mở bằng trình duyệt của hệ thống (`route_links` và back end shell trong `src/main.cpp`).

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `ui/` | Giao diện TSX và CSS |
| `src/domain.*`, `src/state.*` | Quy tắc giá, ngày, lưu trạng thái |
| `src/service.*`, `src/view_*.cpp` | Service cho TSX |
| `src/components/` | Lớp do người viết sở hữu, sinh một lần |
| `tools/gen.mjs` | Sinh dữ liệu, bản đồ và ảnh từ bản mẫu |
| `tests/` | Kiểm thử headless |

Những chỗ phải làm tạm được đánh dấu `TESSERA-GAP V-xx`, xem [docs/tessera-tracking.md](../docs/tessera-tracking.md).

## Khác bản mẫu

Hiệu ứng theo cuộn mới có ở ảnh đầu trang; bộ thẻ xòe, đè nhau và hít vào giữa như bản mẫu (kéo chuột chỉ hít lúc thả, không trượt mượt; ô của bộ thẻ chưa nhận tiêu điểm bàn phím). Trang Hành trình có đường uốn lượn, người đi, thanh chọn ngày và cột ảnh, bản đồ dính như bản mẫu. Còn khác: bản đồ nhảy tới chặng mới thay vì phóng, trượt dần; ảnh lớn đổi ngay, không trượt dọc và không có chấm chỉ vị trí; ghim ảnh không phóng to ở nơi đang tới và không thu thành chấm khi chật; đường uốn nhảy theo tay cuộn, không trễ nhẹ; chữ điểm dừng không trượt vào khi cuộn tới; màn hình hẹp vẫn giữ lề hai bên bản đồ.
