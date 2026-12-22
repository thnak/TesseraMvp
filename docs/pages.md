# Các trang và nội dung

## Khách hàng

Người ở Việt Nam muốn đi chơi 4 đến 12 ngày, trong nước hoặc nước ngoài, đi một mình, theo cặp hoặc cùng gia đình. Họ biết mình rảnh lúc nào và có khoảng bao nhiêu tiền, nhưng chưa biết đi đâu.

**Lời hứa của Voyage:** biết nên đi đâu, đi khi nào và hết bao nhiêu trước khi lên chuyến.

## Đường đi

```text
Khám phá  /
   └─ Chi tiết  /destinations/:id ── Hành trình  /destinations/:id/journey
         └─ Lên chuyến  /plan/:id
               └─ Chuyến đi  /trips/:tripId
                     ├─ Hành trình  /trips/:tripId/journey
                     └─ Sửa chuyến  /trips/:tripId/edit
Chuyến đi của tôi  /trips ── Chuyến đi  /trips/:tripId
Cài đặt  /settings ── Nguồn dữ liệu và giấy phép  /about
```

- Thanh trên cùng có ba mục: Khám phá, Chuyến đi của tôi, Cài đặt.
- Kết quả nằm ngay dưới ba câu hỏi ở trang Khám phá, đổi theo từng lần bấm. Bản đồ là một cách xem kết quả, không phải trang riêng, vì khách tìm nơi đi chứ không tìm bản đồ.
- Tháng, ngân sách và sở thích theo khách từ Khám phá đến Lên chuyến, không hỏi lại.
- Nút quay lại trả về đúng bộ lọc và vị trí cuộn trước đó.
- Lưu chuyến xong thì thay trang Lên chuyến bằng trang Chuyến đi, để quay lại không mở biểu mẫu cũ.

## Mục tiêu từng trang

"Khách phải hiểu" là điều người mới dùng nói lại được sau 5 giây nhìn trang.

### 1. Khám phá

- **Câu hỏi của khách:** App này giúp gì cho tôi, và nơi nào hợp với tôi nhất?
- **Khách phải hiểu:** Chọn tháng và số tiền, app chỉ ra nơi phù hợp và lý do.
- **Nội dung:** câu mở đầu; ba lựa chọn (tháng, chi tối đa mỗi người, sở thích); thẻ xếp theo mùa đẹp rồi đến chi phí; nút đổi giữa danh sách và bản đồ; lịch cả năm của sáu nơi cho người chưa chốt ngày.
- **Lời chính:** "Đi đâu, khi nào, hết bao nhiêu?"
- **Mặc định:** tháng tới, "Bao nhiêu cũng được", "Gì cũng được". Khách chưa bấm gì vẫn có kết quả.
- **Trên bản đồ:** đường bay từ thành phố xuất phát, bấm vào một nơi để xem thẻ của nơi đó.
- **Không có kết quả:** "Rẻ nhất trong tháng 1 là Sahara, khoảng 46,1 triệu ₫ mỗi người." Nút: Nới số tiền để xem Sahara.

### 2. Chi tiết điểm đến

- **Câu hỏi của khách:** Tôi có nên đi nơi này vào lúc đó không?
- **Khách phải hiểu:** Tháng mình chọn tốt hay không, và tổng chi phí gồm những gì.
- **Nội dung theo thứ tự:** nơi này hợp với ai; khi nào nên đi (dải 12 tháng, nhiệt độ và mưa); hết bao nhiêu (từng khoản, biểu đồ giá theo tháng); gợi ý từng ngày; điểm không nên bỏ lỡ; cách đi, có bản đồ; thị thực, múi giờ, tiền và đồ mang theo.
- **Tiêu đề biểu đồ nói kết luận:** "Muốn đi đúng mùa, tháng 5 là rẻ nhất, khoảng 62,1 triệu ₫", không ghi "Biểu đồ giá".
- **Nút chính:** Lên chuyến đi này

### 3. Hành trình

- **Câu hỏi của khách:** Mỗi ngày tôi ở đâu, đi bằng gì và có vất vả không?
- **Khách phải hiểu:** Ngày nào di chuyển nhiều, ngày nào leo dốc, điểm đáng xem nằm ở ngày nào.
- **Nội dung theo thứ tự:**
  - Banner lớn với tên địa danh lấp sau núi.
  - Bộ thẻ bài "Đừng bỏ lỡ": mỗi thẻ có hình riêng và số ngày ghé, bấm "Xem trên đường đi" để tới đúng ngày đó. Điểm không nằm trong lịch ghi "Ngoài lịch".
  - Bên trái là đường uốn từ trên xuống: chặng lâu thì đường dài và nhiều khúc cua hơn, bay và đi thuyền vẽ bằng nét mảnh. Mỗi điểm dừng có phương tiện, quãng đường, thời gian và số mét lên hoặc xuống dốc.
  - Bên phải là khung dính gồm ảnh lớn của nơi sắp tới và bản đồ địa hình có ghim ảnh. Bấm vào ghim để tới điểm dừng đó.
- **Khi cuộn:** đường vẽ tới đâu, người đi tới đó, cả trên đường uốn lẫn trên bản đồ. Sang chặng mới thì ảnh lớn trượt dọc và bản đồ dời theo. Thanh ngày dính ở trên cho biết ngày, giờ, nơi sắp tới, và bấm được để nhảy ngày.
- **Màn hình hẹp:** bản đồ dính ở trên, ảnh nằm trong từng điểm dừng.
- **Chuyến đã lưu** dùng cùng trang này, có thêm ngày thật và dừng đúng số ngày đã chọn.
- **Nút chính:** Lên chuyến đi này, hoặc Về chuyến đi nếu mở từ chuyến đã lưu.
- **Khi máy bật giảm chuyển động:** đường hiện đủ ngay, không có người đi, thẻ xếp thẳng hàng.

### 4. Lên chuyến

- **Câu hỏi của khách:** Chuyến của tôi cụ thể ra sao, tổng hết bao nhiêu?
- **Khách phải hiểu:** Mỗi lựa chọn làm tổng tiền thay đổi thế nào, và bấm lưu không mất tiền.
- **Nội dung:** ngày đi, số ngày, số người, mức chỗ ở, nơi xuất phát; tổng tiền cập nhật ngay cạnh đó.
- **Khi đổi lựa chọn:** "Thêm một ngày: 6.400.000 ₫ mỗi người"
- **Lời cạnh nút:** "Voyage là bản demo. Lưu chuyến đi không mất tiền và không đặt vé."
- **Nút chính:** Lưu chuyến đi
- **Không hỏi:** thẻ thanh toán, số giấy tờ, số điện thoại.

### 5. Chuyến đi của tôi

- **Câu hỏi của khách:** Sắp tới tôi đi đâu?
- **Khách phải hiểu:** Chuyến gần nhất là chuyến nào và còn bao nhiêu ngày.
- **Nội dung:** chuyến gần nhất ở trên cùng, các chuyến sau, rồi chuyến đã qua.
- **Khi chưa có chuyến:** "Bạn chưa lưu chuyến nào. Hãy chọn một nơi để bắt đầu." Nút: Tìm nơi phù hợp.

### 6. Một chuyến đi

- **Câu hỏi của khách:** Hôm nào làm gì, và tôi còn bao nhiêu tiền?
- **Khách phải hiểu:** Lịch từng ngày và phần ngân sách còn lại.
- **Nội dung:** còn mấy ngày; lịch từng ngày; đã chi so với dự tính; đồ mang theo; việc cần làm trước.
- **Nút chính:** Thêm khoản chi. **Nút phụ:** Xem hành trình từng ngày, Sửa chuyến đi, Xóa chuyến đi (có hỏi lại).
- **Khi sửa:** dùng lại trang Lên chuyến với lựa chọn cũ, hiện tổng tiền trước khi sửa. Khoản đã chi và đồ đã xếp được giữ nguyên.

### 7. Cài đặt

- **Khách phải hiểu:** Đổi gì thì thấy ngay điều đó, và dữ liệu chỉ nằm trên máy mình.
- **Nội dung:** giao diện (theo máy, sáng, tối, tương phản cao), thành phố xuất phát, xóa dữ liệu.
- **Để sau:** ngôn ngữ và dữ liệu trực tuyến, khi app có hai thứ đó.

### 8. Nguồn dữ liệu và giấy phép

- **Khách phải hiểu:** Số nào là giả, số nào là thật và lấy từ đâu.
- **Nội dung:** cách tính giá giả, nguồn khí hậu, tên ảnh, tác giả và giấy phép của từng ảnh, giấy phép phần mềm.

Bảng hiệu năng (F12) dành cho lập trình viên. Nó không xuất hiện trong menu và không nằm trong đường đi của khách.

## Điểm đến trong MVP

Mỗi châu lục có người ở một nơi: Banff (Bắc Mỹ), Patagonia (Nam Mỹ), Iceland (châu Âu), Sahara (châu Phi), Hà Giang (châu Á), Uluru (châu Úc).

Mùa đẹp của sáu nơi lệch nhau, một phần vì Patagonia và Uluru ở nam bán cầu. Đổi tháng thì thứ tự gợi ý đổi theo. Với nơi ngược mùa, trang Chi tiết phải nói rõ: "Nam bán cầu ngược mùa với Việt Nam".

Mùa, giá và thời gian bay trong bản mẫu là bản nháp. Thông tin thị thực phải lấy từ nguồn chính thức, có ghi ngày kiểm tra. Trước khi phát hành phải đối chiếu mùa và thời gian bay của từng nơi với nguồn khí hậu và ghi nguồn vào trang 8.

## Lưu ý về bản đồ

Bản đồ có Việt Nam phải thể hiện Hoàng Sa và Trường Sa đúng quy định. Bộ dữ liệu công khai có thể thiếu hoặc ghi khác, nên cần người duyệt bản đồ trước khi phát hành. Bản đồ của Voyage không vẽ đường biên giới, chỉ vẽ đất liền, đảo và điểm đến.

## Cách kiểm tra

Đưa từng trang cho 5 người chưa biết app, mỗi người xem 5 giây rồi trả lời câu "Khách phải hiểu". Trang đạt khi ít nhất 4 người trả lời đúng. Trang không đạt thì sửa lời và thứ tự nội dung trước, rồi mới sửa hình thức.
