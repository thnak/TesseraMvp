// SPDX-License-Identifier: MIT

import { PHOTOS, licenseUrl, type Photo } from "../data/photos";
import { PLACES } from "../data/places";

const Credit = ({ photo: p }: { photo: Photo }) => (
  <li>
    <strong>{p.sight ?? p.stop ?? "Ảnh lớn đầu trang"}</strong>
    <span><a href={p.source} target="_blank" rel="noreferrer">{p.title}</a>, {p.author}, <a href={licenseUrl(p)} target="_blank" rel="noreferrer">{p.license}</a></span>
  </li>
);

export function About() {
  return (
    <main className="page stack">
      <header><h1>Số liệu lấy từ đâu</h1><p className="lead">Voyage là app mẫu. Hãy dùng để hình dung chuyến đi, đừng dùng làm căn cứ duy nhất khi mua vé.</p></header>
      <section><h2>Giá là số giả</h2><p className="lead">Voyage tự tính từ một mức nền cho mỗi nơi. Vé và phòng tăng 10% vào mùa đẹp, tăng 25% vào tháng cao điểm và giảm 12% vào tháng nên tránh. Giá không lấy từ hãng bay hay khách sạn nào.</p></section>
      <section><h2>Mùa, nhiệt độ và thị thực là bản nháp</h2><p className="lead">Các số này mô tả gần đúng khí hậu từng nơi và chưa được đối chiếu với nguồn chính thức. Trước khi đi, hãy xem dự báo thời tiết và hỏi đại sứ quán.</p></section>
      <section><h2>Không có gì được đặt</h2><p className="lead">Lưu chuyến đi chỉ ghi lại trên máy của bạn. Voyage không bán vé, không giữ phòng và không hỏi thông tin thanh toán.</p></section>
      <section>
        <h2>Giấy phép</h2>
        <dl className="facts">
          <div><dt>Bản đồ</dt><dd>Natural Earth, phạm vi công cộng, qua gói world-atlas</dd></div>
          <div><dt>Đường đi</dt><dd>© những người đóng góp cho <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>, giấy phép ODbL, tính bằng OSRM</dd></div>
          <div><dt>Địa hình</dt><dd><a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noreferrer">Terrain Tiles của Mapzen</a>, từ SRTM, GMTED2010, ETOPO1 và các nguồn quốc gia</dd></div>
          <div><dt>Font Phudu</dt><dd>The Phudu Project Authors, SIL Open Font License 1.1</dd></div>
          <div><dt>Font IBM Plex Sans</dt><dd>IBM Corp., SIL Open Font License 1.1</dd></div>
          <div><dt>Hình Trung tâm văn hóa Anangu</dt><dd>Vẽ riêng cho Voyage, vì chưa có ảnh dùng được</dd></div>
        </dl>
      </section>
      <section>
        <h2>Nguồn ảnh</h2>
        <p className="lead">Ảnh do các tác giả dưới đây chia sẻ trên Wikimedia Commons. Voyage đã cắt và đổi cỡ ảnh. Với ảnh lớn đầu trang, Voyage còn tách riêng phần trời và nối thêm trời ở một số ảnh. Ảnh đã sửa giữ nguyên giấy phép của ảnh gốc.</p>
        {PLACES.map((place) => (
          <div key={place.id} className="credits">
            <h3>{place.name}</h3>
            <ul>{PHOTOS.filter((p) => p.place === place.id).map((p) => <Credit key={p.file} photo={p} />)}</ul>
          </div>
        ))}
      </section>
    </main>
  );
}
