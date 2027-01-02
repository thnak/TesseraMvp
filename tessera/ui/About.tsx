// SPDX-License-Identifier: MIT
import { useEffect } from "react";
import { useService, useObservable, useRef, ScrollEvent } from "tessera";
import { Credits } from "./gen/Credits";

export function About() {
  const voyage = useService<VoyageService>();
  // Trang mới mở ở đầu, lùi lại thì đứng chỗ cũ, như trình duyệt.
  const visit = useObservable(voyage.visit);
  const scroller = useRef<View>(null);
  useEffect(() => {
    scroller.scrollTo(0.0, visit.y);
  }, [visit.n]);
  return (
    <Scroll ref={scroller} className="scroll" onScroll={(e: ScrollEvent) => voyage.page_scrolled(e.offsetY)}>
      <View className="page">
        <Text className="h1">Số liệu lấy từ đâu</Text>
        <Text className="lead">Voyage là app mẫu. Hãy dùng để hình dung chuyến đi, đừng dùng làm căn cứ duy nhất khi mua vé.</Text>
        <Text className="h2">Giá là số giả</Text>
        <Text className="lead">Voyage tự tính từ một mức nền cho mỗi nơi. Vé và phòng tăng 10% vào mùa đẹp, tăng 25% vào tháng cao điểm và giảm 12% vào tháng nên tránh. Giá không lấy từ hãng bay hay khách sạn nào.</Text>
        <Text className="h2">Mùa, nhiệt độ và thị thực là bản nháp</Text>
        <Text className="lead">Các số này mô tả gần đúng khí hậu từng nơi và chưa được đối chiếu với nguồn chính thức. Trước khi đi, hãy xem dự báo thời tiết và hỏi đại sứ quán.</Text>
        <Text className="h2">Không có gì được đặt</Text>
        <Text className="lead">Lưu chuyến đi chỉ ghi lại trên máy của bạn. Voyage không bán vé, không giữ phòng và không hỏi thông tin thanh toán.</Text>
        <Text className="h2">Giấy phép</Text>
        <View className="section">
          <View className="fact"><Text className="fact-name">Bản đồ</Text><Text className="fact-text">Natural Earth, phạm vi công cộng, qua gói world-atlas</Text></View>
          <View className="fact"><Text className="fact-name">Đường đi</Text><View className="fact-text linked-line"><Text>© những người đóng góp cho</Text><a className="link link-after" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a><Text>, giấy phép ODbL, tính bằng OSRM</Text></View></View>
          <View className="fact"><Text className="fact-name">Địa hình</Text><View className="fact-text linked-line"><a className="link" href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Terrain Tiles của Mapzen</a><Text>, từ SRTM, GMTED2010, ETOPO1 và các nguồn quốc gia</Text></View></View>
          <View className="fact"><Text className="fact-name">Font Phudu</Text><Text className="fact-text">The Phudu Project Authors, SIL Open Font License 1.1</Text></View>
          <View className="fact"><Text className="fact-name">Font IBM Plex Sans</Text><Text className="fact-text">IBM Corp., SIL Open Font License 1.1</Text></View>
          <View className="fact"><Text className="fact-name">Font Noto Sans Arabic và Tifinagh</Text><Text className="fact-text">The Noto Project Authors, SIL Open Font License 1.1</Text></View>
          <View className="fact"><Text className="fact-name">Hình Trung tâm văn hóa Anangu</Text><Text className="fact-text">Vẽ riêng cho Voyage, vì chưa có ảnh dùng được</Text></View>
        </View>
        <Text className="h2">Nguồn ảnh</Text>
        <Text className="lead">Ảnh do các tác giả dưới đây chia sẻ trên Wikimedia Commons. Voyage đã cắt và đổi cỡ ảnh. Với ảnh lớn đầu trang, Voyage còn tách riêng phần trời và nối thêm trời ở một số ảnh. Ảnh đã sửa giữ nguyên giấy phép của ảnh gốc.</Text>
        <Credits />
      </View>
    </Scroll>
  );
}
