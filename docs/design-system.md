# Design system

Giá trị được sửa ở hai file nguồn: [base.theme.json](../design/base.theme.json) cho màu chung và kích thước, [places.json](../design/places.json) cho màu từng nơi. `design/build.mjs` ghép chúng thành [voyage.theme.json](../assets/theme/voyage.theme.json) (15 theme) và [themes.css](../assets/theme/themes.css). Theme giữ đủ tên token của theme Instrument trong Tessera, nên component của `tessera-ui` nhận màu và kích thước mới mà không phải sửa.

## Nguyên tắc

1. **Trả lời trước, trang trí sau.** Mỗi khối nội dung trả lời một trong ba câu: đi đâu, khi nào, hết bao nhiêu.
2. **Một vai trò, một nghĩa.** Màu nhấn đổi theo nơi nhưng luôn là thứ bấm được. Màu nghệ, xanh, cam và đỏ báo trạng thái thì giống nhau ở mọi nơi.
3. **Màu luôn đi kèm chữ.** Người không phân biệt được màu vẫn hiểu đủ.
4. **Số tiền luôn có ngữ cảnh:** cho mấy người, mấy ngày, đã gồm gì.
5. **Chuyển động giải thích sự thay đổi.** Ảnh từ thẻ phóng lên thành ảnh đầu trang để người xem biết mình vừa mở nơi nào.

## Bảng màu chung: "Măng cụt và nghệ"

Dùng cho Khám phá, Chuyến đi của tôi và Cài đặt.

Ảnh du lịch phần lớn là xanh trời, xanh biển và xanh lá. Tím măng cụt không trùng các màu đó nên nút chính luôn dễ thấy.

| Vai trò | Token | Sáng | Tối | Dùng cho |
|---|---|---|---|---|
| Hành động | `--accent` | `#7d1d52` | `#f08fbd` | Nút chính, mục đang chọn, đường bay |
| Mùa đẹp nhất | `--best` | `#f3b61f` | `#f6c445` | Dải 12 tháng, nhãn mùa |
| Đi được | `--best-subtle` | `#fdf0cc` | `#35290c` | Như trên |
| Nên tránh | `--season-avoid` | `#857a8b` | `#857a8b` | Cột tháng nên tránh |
| Đã xong | `--success` | `#1d7635` | `#67bb75` | Lưu thành công |
| Cần lưu ý | `--warning` | `#a04a00` | `#f0964f` | Mưa lớn, vượt ngân sách |
| Lỗi | `--danger` | `#ac3031` | `#f97770` | Lỗi nhập, xóa |
| Nền | `--surface` | `#ffffff` | `#18131b` | Nền trang |
| Chữ | `--on-surface` | `#211a24` | `#f3edf5` | Chữ chính |

Tháng nên tránh dùng màu xám, không dùng đỏ, vì đó là lời khuyên chứ không phải lỗi. Đỏ và tím nhấn gần nhau, nên nút xóa luôn ghi rõ hành động, ví dụ "Xóa chuyến đi".

Theme `voyage-high-contrast` dành cho chế độ tương phản cao.

## Bảng màu từng nơi

Sáu nơi, mỗi nơi hai bảng: bản sáng là cảnh ban ngày, bản tối là chính cảnh đó ban đêm.

| Nơi | Châu lục | Lấy màu từ | Nhấn, sáng | Nhấn, tối |
|---|---|---|---|---|
| Banff, Canada | Bắc Mỹ | Hồ băng, núi tuyết | `#0a6068` | `#84b9bf` |
| Patagonia, Chile | Nam Mỹ | Sông băng, bình minh hồng | `#24569a` | `#88b0e9` |
| Iceland | Châu Âu | Hoa lupin, đá đen, cực quang | `#6a3d9e` | `#bc9ceb` |
| Sahara, Maroc | Châu Phi | Cồn cát, lửa trại | `#85500a` | `#d0a479` |
| Hà Giang, Việt Nam | Châu Á | Ruộng bậc thang, núi đá | `#466200` | `#9fb97b` |
| Uluru, Úc | Châu Úc | Đá đỏ lúc hoàng hôn | `#9c3a1a` | `#e7967e` |

- Trang Chi tiết, Lên chuyến và Chuyến đi dùng trọn bảng màu của nơi đó.
- Ở Khám phá, chỉ cảnh trong thẻ mang màu riêng. Nút và chữ giữ màu chung để sáu thẻ không tranh nhau.
- Chế độ tương phản cao không đổi màu theo nơi, bỏ ảnh và chỉ giữ tên.
- Mỗi nơi có thêm 8 token `--place-*` cho trời, ba lớp núi, mặt đất, tên và ánh sáng.

## Tên địa danh sau dãy núi

Cảnh gồm ba lớp: cả bức ảnh, tên địa danh, rồi chính ảnh đó đã bỏ trời. Nhờ vậy tên nằm sau núi thật.

- Núi che tối đa khoảng một phần ba chiều cao chữ, và không che hết chữ cái nào.
- Tên đầy đủ luôn được viết lại bằng chữ thường ngay dưới cảnh, ví dụ "Hà Giang, Việt Nam". Trình đọc màn hình đọc dòng này, bỏ qua chữ trang trí.
- Tên đạt tương phản ít nhất 3:1 với cả hai đầu màu trời. Màu tên phải đo lại trên ảnh mỗi khi thay ảnh.
- Mỗi nơi một ảnh gốc, `design/build-photos.py` cắt thành hai lớp. Chế độ tối dùng cùng ảnh, giảm sáng còn một nửa.
- Chọn ảnh có trời thoáng, đỉnh núi nằm khoảng 35% đến 45% chiều cao. Nếu thiếu trời, kịch bản nối thêm phía trên.
- Ảnh phải chụp đúng nơi được nhắc tới. Không có ảnh đúng thì dùng hình vẽ. Mỗi ảnh phải có dòng nguồn trong `src/data/photos.ts`.

## Chữ

**Phudu** cho tiêu đề lớn và tên địa danh. Font theo phong cách chữ kẻ biển hiệu Việt Nam, chỉ dùng độ đậm 800 và cỡ từ 36 trở lên. **IBM Plex Sans** cho mọi thứ còn lại. Cả hai có giấy phép OFL và đủ dấu tiếng Việt.

| Kiểu | Cỡ / dòng | Độ đậm | Dùng cho |
|---|---|---|---|
| Tên địa danh | co theo cảnh | Phudu 800 | Cảnh ba lớp |
| Hero | 48 / 56 | Phudu 800 | Một câu ở đầu trang Khám phá |
| Display | 36 / 44 | 700 | Tên trang, tên điểm đến |
| KPI | 28 / 36 | 700 | Tổng tiền |
| Title | 20 / 28 | 600 | Tiêu đề khối |
| Body | 16 / 24 | 400 | Nội dung, nhãn ô nhập |
| Label | 13 / 18 | 400 | Chú thích, số tháng |

Không dùng chữ nhỏ hơn 13. Đoạn văn rộng tối đa 640 px. Cột số tiền dùng `tabular-nums` và căn phải.

## Kích thước và bố cục

- Khoảng cách theo bội số 4. Trong một khối dùng 8 đến 16, giữa hai khối dùng 40 đến 48.
- Nút và ô nhập cao 40. Bo góc: nút 8, ảnh và khối 12.
- Nội dung rộng tối đa 1120. Từ 900 px trở xuống còn hai cột thẻ, từ 600 px trở xuống còn một cột.
- Không lồng khung trong khung. Danh sách điểm đến là ảnh và chữ, không cần viền hay bóng đổ.

## Thành phần riêng của Voyage

**Dải 12 tháng** là thành phần nhận diện, xuất hiện ở thẻ, trang chi tiết và lúc chọn ngày. Ba chiều cao ứng với đẹp nhất, đi được và nên tránh. Tháng đang chọn được tô đậm, và luôn có một câu nói rõ tháng đó ra sao.

**Thẻ điểm đến** theo thứ tự: cảnh, tên, nhận xét về tháng đã chọn, dải 12 tháng, chi phí, thời gian đi. Cả thẻ là một vùng bấm.

**Khối chi phí** gồm tổng tiền, số người, số ngày, những gì đã gồm và một nút chính.

Khi chuyển sang Tessera, phần còn lại dùng `tessera-ui`: `Button`, `Select`, `DateRangePicker`, `NumberInput`, `TopNav`, `Banner`, `Toast`, `AlertDialog`, `Timeline`, `EmptyState`, `Skeleton`.

## Chuyển động

| Khi nào | Chuyển động | Thời lượng |
|---|---|---|
| Rê chuột, bấm | Đổi màu nền | 120 ms |
| Mở điểm đến | Cảnh phóng từ thẻ lên đầu trang, màu trang chuyển sang màu của nơi đó | 320 ms |
| Cuộn trang chi tiết | Tên địa danh lùi dần xuống sau núi | theo tay cuộn |
| Cuộn trang hành trình | Núi, tên và trời trong banner trôi khác tốc độ; đường uốn vẽ dần, người đi chạy theo | theo tay cuộn |
| Sang chặng mới | Ảnh lớn trượt dọc, bản đồ dời và phóng tới chặng đó | 700 ms cho ảnh, bản đồ bám theo tay cuộn |
| Lật bộ thẻ bài | Thẻ ở giữa đứng thẳng, hai bên nghiêng như cầm trên tay | theo tay cuộn hoặc vuốt ngang |
| Mở bản đồ | Đường bay vẽ một lần rồi dừng | tối đa 900 ms |

Khi hệ điều hành bật giảm chuyển động, mọi thứ hiện ngay ở trạng thái cuối. Không có chuyển động lặp vô hạn.

## Lời văn

- Gọi người dùng là "bạn". Câu ngắn, nói việc cụ thể.
- Nút ghi đúng việc sẽ xảy ra: "Lưu chuyến đi", không ghi "Xác nhận".
- Tiền viết "5.900.000 ₫", trong thẻ rút gọn thành "5,9 triệu ₫".
- Thông báo lỗi nói điều sai và cách sửa: "Ngày đi phải sau hôm nay. Hãy chọn lại ngày."

## Kiểm tra

```bash
tessera_theme theme --check assets/theme/voyage.theme.json   # các cặp màu của Tessera
npm run design                                               # các cặp màu riêng, sinh lại theme và bản đồ
```
