# Tessera Voyage

App mẫu về du lịch. Voyage giúp người dùng biết nên đi đâu, đi khi nào và hết bao nhiêu trước khi lên chuyến. Thư mục gốc là bản mẫu giao diện bằng React và Vite. Bản chạy native viết bằng [Tessera](https://github.com/thnak/Tessera) nằm ở [`tessera/`](tessera/README.md), đã chạy trên Linux, chưa kiểm trên Windows.

Sáu điểm đến ở sáu châu lục, mỗi nơi có bảng màu ngày và đêm. Giá là số giả. Mùa, nhiệt độ và thị thực là bản nháp chưa đối chiếu nguồn. App không bán vé.

## Chạy

```bash
npm install
npm run dev      # mở app, bảng thiết kế ở #/board
npm run build    # kiểm tra kiểu rồi đóng gói vào dist/
npm run design   # sinh lại theme và bản đồ sau khi sửa design/
python design/build-photos.py   # cắt lại ảnh sau khi thay ảnh trong design/photos
python design/build-relief.py   # dựng lại nền bản đồ sau khi đổi màu hoặc design/maps.json, có tải dữ liệu độ cao
```

## Trong thư mục

| Thư mục | Nội dung |
|---|---|
| `src/data` | Nội dung sáu nơi, cách tính giá, nguồn ảnh |
| `src/components`, `src/pages` | Giao diện |
| `design` | Nguồn của màu, ảnh và bản đồ |

`assets/theme`, `public/photos`, `public/maps` và `src/data/land.ts` được sinh ra, không sửa tay.

- [Design system](docs/design-system.md)
- [Các trang và nội dung](docs/pages.md)
- [Theo dõi những gì Tessera chưa đáp ứng](docs/tessera-tracking.md)

## Ảnh

Ảnh lấy từ Wikimedia Commons, theo CC0, CC BY hoặc CC BY-SA. Tác giả, giấy phép và đường dẫn của từng ảnh nằm trong `src/data/photos.ts` và hiện ở trang Giới thiệu. Ảnh gốc không nằm trong repo. Muốn cắt lại thì tải ảnh từ đường dẫn `source`, đặt vào `design/photos/<file>.jpg` rồi chạy `build-photos.py`. Ảnh đã sửa từ ảnh CC BY-SA vẫn theo giấy phép đó, không theo giấy phép của mã nguồn.

## Bản đồ

Địa hình từ Terrain Tiles của Mapzen. Đường bộ trong `src/data/routes.ts` từ OpenStreetMap, giấy phép ODbL, © những người đóng góp cho OpenStreetMap.
