// SPDX-License-Identifier: MIT

// Nội dung sáu điểm đến. Đây là bản nháp để dựng giao diện: mùa, nhiệt độ, thời gian đi, thị thực và giá
// phải được đối chiếu nguồn trước khi phát hành (docs/pages.md).

export type Season = "best" | "ok" | "avoid";
export type Style = "hike" | "drive" | "desert" | "culture";

export type Place = {
  id: string;
  name: string;
  country: string;
  title: string;
  continent: string;
  styles: Style[];
  season: Season[];
  peak: number[];
  days: number;
  hours: number;
  travel: string;
  route: [number, number][];
  about: string;
  fits: string[];
  notFits: string;
  reason: Record<Season, string>;
  high: number[];
  low: number[];
  wet: number[];
  weatherNote: string;
  /** Nghìn đồng, cho một người ở tháng "đi được". */
  cost: { transport: number; night: number; food: number; local: number };
  localNote: string;
  /** day: ngày ghé trong lịch gợi ý. Không có nghĩa là nằm ngoài lịch. */
  sights: { name: string; day?: number; text: string }[];
  plan: { from: number; to: number; title: string; text: string }[];
  facts: { visa: string; time: string; money: string; language: string; book: string };
  pack: string[];
};

const S = (code: string) => [...code].map((c): Season => (c === "b" ? "best" : c === "o" ? "ok" : "avoid"));

export const STYLES: { id: Style; name: string }[] = [
  { id: "hike", name: "Đi bộ, leo núi" },
  { id: "drive", name: "Lái xe ngắm cảnh" },
  { id: "desert", name: "Hoang mạc, trời sao" },
  { id: "culture", name: "Văn hóa bản địa" },
];

export const PLACES: Place[] = [
  {
    id: "ha-giang", name: "Hà Giang", country: "Việt Nam", title: "HÀ GIANG", continent: "Châu Á",
    styles: ["drive", "culture", "hike"], season: S("oobboaaabbbo"), peak: [10, 11],
    days: 4, hours: 6, travel: "6 giờ xe giường nằm từ Hà Nội", route: [[105.0, 22.8]],
    about: "Đèo dốc, núi đá tai mèo và ruộng bậc thang ở cực bắc. Chuyến gần nhất và rẻ nhất trong sáu nơi, đi được chỉ với vài ngày nghỉ.",
    fits: ["Thích tự lái xe máy hoặc ngồi sau người lái địa phương", "Có 4 ngày nghỉ và không muốn làm thị thực", "Muốn ngủ nhà dân, ăn cơm bản"],
    notFits: "Dễ say xe hoặc sợ độ cao. Đường có nhiều khúc cua và vực sâu.",
    reason: { best: "Trời khô, đường đèo an toàn, có hoa hoặc lúa chín.", ok: "Đi được, nhưng trời lạnh và hay có sương mù trên đèo.", avoid: "Mưa lớn, đường đèo dễ sạt lở. Nên chọn tháng khác." },
    high: [19, 21, 25, 29, 32, 33, 33, 33, 31, 28, 25, 21], low: [12, 14, 17, 21, 23, 25, 25, 24, 23, 20, 16, 13], wet: [8, 8, 11, 13, 18, 21, 23, 21, 14, 12, 8, 6],
    weatherNote: "Trên cao nguyên Đồng Văn lạnh hơn thành phố Hà Giang khoảng 5 độ.",
    cost: { transport: 700, night: 430, food: 300, local: 1600 }, localNote: "Thuê xe máy, xăng, vé thuyền sông Nho Quế",
    sights: [
      { name: "Đèo Mã Pí Lèng", day: 3, text: "Con đường men vách đá nhìn xuống hẻm Tu Sản và sông Nho Quế." },
      { name: "Phố cổ Đồng Văn", day: 2, text: "Những dãy nhà trình tường, đẹp nhất vào sáng chủ nhật có chợ phiên." },
      { name: "Cột cờ Lũng Cú", day: 2, text: "Điểm cực bắc, leo khoảng 800 bậc thang để nhìn ra hai phía." },
      { name: "Ruộng bậc thang Hoàng Su Phì", text: "Lúa chín vàng trong tháng 9 và đầu tháng 10, nằm lệch khỏi cung chính." },
    ],
    plan: [
      { from: 1, to: 1, title: "Hà Giang đến Yên Minh", text: "Nhận xe, qua dốc Bắc Sum và cổng trời Quản Bạ. Khoảng 100 km." },
      { from: 2, to: 2, title: "Yên Minh đến Đồng Văn", text: "Ghé nhà Vương, cột cờ Lũng Cú, tối đi dạo phố cổ." },
      { from: 3, to: 3, title: "Mã Pí Lèng đến Du Già", text: "Đi thuyền sông Nho Quế buổi sáng, chiều vượt đèo về bản Du Già." },
      { from: 4, to: 4, title: "Về Hà Giang", text: "Tắm thác Du Già, trả xe, lên xe đêm về Hà Nội." },
    ],
    facts: { visa: "Không cần. Mang căn cước công dân.", time: "Cùng giờ", money: "Đồng. Nên mang tiền mặt khi lên bản.", language: "Tiếng Việt", book: "Đặt phòng trước 2 tuần, trước 1 tháng nếu đi tháng 10 và 11" },
    pack: ["Áo gió và áo mưa", "Giày đế bám", "Bằng lái xe máy", "Thuốc say xe", "Tiền mặt"],
  },
  {
    id: "sahara", name: "Sahara", country: "Maroc", title: "SAHARA", continent: "Châu Phi",
    styles: ["desert", "culture"], season: S("oobboaaaobbo"), peak: [4, 10],
    days: 8, hours: 22, travel: "khoảng 22 giờ bay, nối chuyến ở Doha", route: [[51.6, 25.3], [-7.6, 33.4], [-4.0, 31.1]],
    about: "Từ thành cổ Marrakech vượt dãy Atlas tới cồn cát Merzouga, ngủ một đêm trong lều giữa hoang mạc.",
    fits: ["Muốn một chuyến khác hẳn ngày thường", "Thích chợ cổ, kiến trúc và đồ ăn lạ", "Muốn xem dải Ngân hà bằng mắt thường"],
    notFits: "Không chịu được ngồi xe lâu. Có hai ngày phải đi trên 7 giờ đường núi.",
    reason: { best: "Ngày ấm, đêm mát, cưỡi lạc đà lúc hoàng hôn dễ chịu.", ok: "Đi được, nhưng đêm mùa đông gần 0 độ hoặc trưa bắt đầu nóng.", avoid: "Ban ngày trên 40 độ, nhiều trại lều đóng cửa." },
    high: [17, 20, 25, 29, 34, 39, 43, 41, 35, 29, 22, 17], low: [2, 5, 9, 13, 18, 23, 27, 26, 21, 15, 8, 3], wet: [1, 2, 2, 2, 1, 1, 1, 1, 2, 2, 2, 1],
    weatherNote: "Ngày và đêm chênh nhau hơn 15 độ, nên cần cả áo mỏng và áo ấm.",
    cost: { transport: 26000, night: 1150, food: 620, local: 7000 }, localNote: "Xe riêng qua dãy Atlas, trại lều, lạc đà, vé thành cổ",
    sights: [
      { name: "Cồn cát Erg Chebbi", day: 5, text: "Cồn cao tới 150 mét, đổi từ hồng sang cam khi mặt trời lặn." },
      { name: "Quảng trường Jemaa el-Fna", day: 1, text: "Tim của Marrakech, đông nhất sau khi trời tối." },
      { name: "Aït Benhaddou", day: 3, text: "Làng thành lũy bằng đất nung, di sản UNESCO." },
      { name: "Hẻm Todra", day: 4, text: "Vách đá cao 300 mét, có chỗ chỉ rộng 10 mét." },
    ],
    plan: [
      { from: 1, to: 2, title: "Marrakech", text: "Nghỉ sau chuyến bay dài, dạo khu medina, vườn Majorelle." },
      { from: 3, to: 3, title: "Vượt dãy Atlas", text: "Qua đèo Tizi n'Tichka, chiều thăm Aït Benhaddou." },
      { from: 4, to: 4, title: "Hẻm Todra đến Merzouga", text: "Đi bộ trong hẻm núi, tối tới rìa hoang mạc." },
      { from: 5, to: 5, title: "Đêm trong hoang mạc", text: "Cưỡi lạc đà lúc hoàng hôn, ăn tối bên lửa trại, ngủ lều." },
      { from: 6, to: 7, title: "Fès", text: "Khu medina lớn nhất thế giới không có ô tô, xưởng thuộc da." },
      { from: 8, to: 8, title: "Bay về", text: "Tàu hoặc bay nội địa ra Casablanca, nối chuyến về Việt Nam." },
    ],
    facts: { visa: "Cần xin thị thực trước khi đi", time: "Chậm hơn Việt Nam 6 giờ", money: "Dirham. Thẻ dùng được ở thành phố, hoang mạc cần tiền mặt.", language: "Tiếng Ả Rập, Berber, Pháp", book: "Đặt trước 2 đến 3 tháng" },
    pack: ["Khăn trùm đầu che cát", "Áo ấm cho ban đêm", "Kem chống nắng", "Đèn pin", "Ổ cắm chuyển loại C, E"],
  },
  {
    id: "uluru", name: "Uluru", country: "Úc", title: "ULURU", continent: "Châu Úc",
    styles: ["desert", "culture", "hike"], season: S("aaaobbbbboaa"), peak: [7],
    days: 7, hours: 15, travel: "khoảng 15 giờ bay, nối chuyến ở Sydney", route: [[151.2, -33.9], [131.0, -25.3]],
    about: "Khối đá sa thạch đỏ cao 348 mét giữa hoang mạc trung tâm nước Úc, nơi linh thiêng của người Anangu.",
    fits: ["Muốn hiểu văn hóa bản địa lâu đời", "Thích đi bộ đường bằng, dậy sớm ngắm bình minh", "Muốn ghép thêm vài ngày ở Sydney"],
    notFits: "Muốn leo lên đỉnh đá. Việc leo đã bị cấm từ năm 2019 theo ý nguyện của người Anangu.",
    reason: { best: "Ngày mát, trời trong, đi bộ quanh đá cả ngày được.", ok: "Đi được, nhưng trưa còn nóng. Nên đi bộ trước 10 giờ.", avoid: "Rất nóng, nhiều đường đi bộ đóng từ 11 giờ trưa." },
    high: [38, 37, 34, 30, 24, 20, 20, 24, 29, 32, 35, 37], low: [23, 22, 19, 15, 10, 6, 5, 6, 11, 15, 18, 21], wet: [5, 4, 3, 2, 3, 3, 2, 2, 2, 4, 5, 6],
    weatherNote: "Nam bán cầu ngược mùa với Việt Nam: tháng 6 đến tháng 8 là mùa đông, đêm có thể dưới 5 độ.",
    cost: { transport: 27000, night: 2330, food: 1140, local: 9000 }, localNote: "Vé vườn quốc gia, xe đưa đón, hướng dẫn viên bản địa",
    sights: [
      { name: "Đường vòng chân đá", day: 4, text: "10,6 km bằng phẳng, đi hết khoảng 3 đến 4 giờ." },
      { name: "Kata Tjuta", day: 5, text: "36 vòm đá lớn, có thung lũng Gió đi bộ nửa ngày." },
      { name: "Cánh đồng ánh sáng", day: 4, text: "Hàng chục nghìn bóng đèn sợi quang trải trên cát, xem sau khi trời tối." },
      { name: "Trung tâm văn hóa Anangu", day: 4, text: "Nghe chuyện kể Tjukurpa trước khi đi quanh đá." },
    ],
    plan: [
      { from: 1, to: 2, title: "Sydney", text: "Nghỉ chân, đi phà qua cảng, nhà hát Con Sò, bãi Bondi." },
      { from: 3, to: 3, title: "Bay tới Uluru", text: "Bay khoảng 3 giờ 30 phút, chiều ngắm hoàng hôn trên đá." },
      { from: 4, to: 4, title: "Quanh chân Uluru", text: "Ngắm bình minh, đi bộ cùng hướng dẫn viên Anangu, tối xem Cánh đồng ánh sáng." },
      { from: 5, to: 5, title: "Kata Tjuta", text: "Đi bộ thung lũng Gió vào buổi sáng, chiều nghỉ." },
      { from: 6, to: 7, title: "Về qua Sydney", text: "Bay lại Sydney, mua quà, sáng hôm sau bay về Việt Nam." },
    ],
    facts: { visa: "Cần xin thị thực du lịch trực tuyến", time: "Nhanh hơn Việt Nam 2 giờ 30 phút", money: "Đô la Úc. Thẻ dùng được mọi nơi.", language: "Tiếng Anh, Pitjantjatjara", book: "Đặt trước 3 tháng, phòng gần Uluru rất ít" },
    pack: ["Mũ rộng vành", "Lưới trùm chống ruồi", "Bình nước 2 lít", "Áo ấm cho bình minh", "Ổ cắm chuyển loại I"],
  },
  {
    id: "iceland", name: "Iceland", country: "Iceland", title: "ICELAND", continent: "Châu Âu",
    styles: ["drive", "hike"], season: S("ooooobbbooao"), peak: [7],
    days: 8, hours: 20, travel: "khoảng 20 giờ bay, nối chuyến ở châu Âu", route: [[8.6, 50.0], [-21.9, 64.1]],
    about: "Lái xe dọc bờ nam qua thác nước, bãi biển đen và sông băng. Mùa hè gần như không có đêm, mùa đông có cực quang.",
    fits: ["Thích tự lái, dừng ở đâu cũng được", "Mê chụp ảnh phong cảnh", "Muốn tắm suối nóng giữa trời lạnh"],
    notFits: "Muốn chi tiêu ít. Ăn ngoài và khách sạn ở đây đắt nhất trong sáu nơi.",
    reason: { best: "Ấm nhất trong năm, đường mở hết, trời sáng gần như cả đêm.", ok: "Lạnh và gió mạnh, đổi lại vắng khách. Từ tháng 9 đến tháng 3 có thể thấy cực quang.", avoid: "Mưa gió nhiều, ngày ngắn mà tuyết chưa phủ." },
    high: [3, 3, 4, 6, 10, 13, 15, 14, 11, 7, 5, 3], low: [-2, -2, -2, 1, 4, 7, 9, 8, 6, 2, 0, -2], wet: [14, 14, 14, 12, 11, 10, 10, 12, 13, 15, 13, 14],
    weatherNote: "Thời tiết đổi nhanh trong ngày và gió rất mạnh. Luôn xem cảnh báo đường trước khi lái.",
    cost: { transport: 34000, night: 3150, food: 1500, local: 14000 }, localNote: "Thuê ô tô, xăng, vé suối nóng, đi bộ trên sông băng",
    sights: [
      { name: "Vòng tròn Vàng", day: 2, text: "Vườn quốc gia Þingvellir, mạch phun Strokkur và thác Gullfoss trong một ngày." },
      { name: "Bãi biển đen Reynisfjara", day: 4, text: "Cột đá bazan và sóng lớn. Không đứng gần mép nước." },
      { name: "Hồ băng Jökulsárlón", day: 6, text: "Tảng băng trôi ra biển rồi dạt lên bãi cát đen." },
      { name: "Thác Seljalandsfoss", day: 3, text: "Có lối đi vòng ra sau màn nước." },
    ],
    plan: [
      { from: 1, to: 1, title: "Reykjavík", text: "Nhận xe, nghỉ, dạo trung tâm và nhà thờ Hallgrímskirkja." },
      { from: 2, to: 2, title: "Vòng tròn Vàng", text: "Þingvellir, mạch phun Strokkur, thác Gullfoss. Khoảng 230 km." },
      { from: 3, to: 4, title: "Bờ nam đến Vík", text: "Hai thác lớn, mỏm Dyrhólaey, bãi biển đen." },
      { from: 5, to: 6, title: "Sông băng Vatnajökull", text: "Đi bộ trên băng có hướng dẫn, hồ Jökulsárlón, bãi Kim cương." },
      { from: 7, to: 7, title: "Quay về Reykjavík", text: "Tắm suối nóng trên đường về, ăn tối ở cảng cũ." },
      { from: 8, to: 8, title: "Bay về", text: "Trả xe ở sân bay Keflavík." },
    ],
    facts: { visa: "Cần thị thực Schengen", time: "Chậm hơn Việt Nam 7 giờ", money: "Krona. Gần như chỉ dùng thẻ.", language: "Tiếng Iceland, tiếng Anh", book: "Đặt trước 4 tháng để kịp thị thực" },
    pack: ["Áo khoác chống nước", "Giày leo núi chống nước", "Đồ bơi", "Bằng lái quốc tế", "Bịt mắt ngủ nếu đi mùa hè"],
  },
  {
    id: "patagonia", name: "Patagonia", country: "Chile", title: "PATAGONIA", continent: "Nam Mỹ",
    styles: ["hike"], season: S("bbboaaaaoobb"), peak: [1, 2, 12],
    days: 12, hours: 38, travel: "khoảng 38 giờ bay, nối chuyến ở Auckland và Santiago", route: [[174.8, -37.0], [289.3, -33.4], [287.0, -51.0]],
    about: "Tháp đá Torres del Paine, sông băng Grey và những ngày đi bộ dài ở gần cuối châu Mỹ.",
    fits: ["Khỏe, từng đi bộ đường dài", "Có ít nhất 12 ngày nghỉ", "Muốn một chuyến lớn để nhớ lâu"],
    notFits: "Lần đầu đi bộ đường dài. Có ngày phải đi 20 km và leo 900 mét.",
    reason: { best: "Mùa hè ở nam bán cầu, ngày dài, đủ dịch vụ trên đường mòn.", ok: "Đi được, vắng hơn, lạnh và một số nhà nghỉ đã đóng.", avoid: "Mùa đông, phần lớn nhà nghỉ trên đường mòn đóng cửa." },
    high: [15, 15, 13, 10, 7, 4, 4, 6, 9, 11, 13, 14], low: [6, 6, 4, 2, 0, -2, -2, -1, 0, 2, 4, 5], wet: [11, 9, 11, 11, 11, 10, 10, 9, 8, 8, 9, 10],
    weatherNote: "Nam bán cầu ngược mùa với Việt Nam. Gió mùa hè có thể trên 80 km/giờ.",
    cost: { transport: 62000, night: 2360, food: 1160, local: 16000 }, localNote: "Vé vườn quốc gia, thuyền qua hồ, thuê đồ leo núi",
    sights: [
      { name: "Chân tháp Torres", day: 4, text: "Ba tháp đá trên hồ xanh, đi và về khoảng 8 giờ." },
      { name: "Sông băng Grey", day: 7, text: "Ngắm từ đường mòn hoặc chèo kayak giữa băng trôi." },
      { name: "Thung lũng Pháp", day: 6, text: "Nhìn cả hai phía dãy núi từ đài quan sát giữa thung lũng." },
      { name: "Puerto Natales", day: 3, text: "Thị trấn nhỏ bên vịnh, nơi chuẩn bị đồ trước khi vào vườn quốc gia." },
    ],
    plan: [
      { from: 1, to: 2, title: "Bay tới Santiago", text: "Hai chặng bay dài, nghỉ một đêm trong thành phố." },
      { from: 3, to: 3, title: "Xuống Puerto Natales", text: "Bay về phía nam, thuê đồ, mua đồ ăn cho đường mòn." },
      { from: 4, to: 4, title: "Chân tháp Torres", text: "Ngày khó nhất: 20 km, leo khoảng 900 mét." },
      { from: 5, to: 6, title: "Los Cuernos và thung lũng Pháp", text: "Đi dọc hồ Nordenskjöld, ngủ nhà nghỉ trên đường mòn." },
      { from: 7, to: 8, title: "Sông băng Grey", text: "Đi bộ tới đài ngắm, thuyền qua hồ Pehoé về lại." },
      { from: 9, to: 10, title: "Nghỉ ở Puerto Natales", text: "Hai ngày dự phòng khi thời tiết xấu, đi thuyền trong vịnh." },
      { from: 11, to: 12, title: "Bay về", text: "Qua Santiago, về tới Việt Nam vào ngày hôm sau." },
    ],
    facts: { visa: "Cần xin thị thực trước khi đi", time: "Chậm hơn Việt Nam 10 giờ", money: "Peso Chile. Thẻ dùng được ở thị trấn.", language: "Tiếng Tây Ban Nha", book: "Đặt nhà nghỉ trên đường mòn trước 6 tháng" },
    pack: ["Áo chống gió", "Giày leo núi đã đi quen", "Gậy đi bộ", "Túi ngủ mỏng", "Đồ ăn khô"],
  },
  {
    id: "banff", name: "Banff", country: "Canada", title: "BANFF", continent: "Bắc Mỹ",
    styles: ["hike", "drive"], season: S("oooaobbbboao"), peak: [7, 8],
    days: 8, hours: 20, travel: "khoảng 20 giờ bay, nối chuyến ở Vancouver", route: [[236.8, 49.2], [244.4, 51.2]],
    about: "Hồ xanh ngọc dưới chân dãy núi Rocky, đường mòn nào cũng có bảng chỉ dẫn rõ và nhiều mức khó.",
    fits: ["Đi cùng gia đình, có trẻ em hoặc người lớn tuổi", "Thích đi bộ nhẹ, tối về phòng ấm", "Muốn trượt tuyết nếu đi mùa đông"],
    notFits: "Ghét chỗ đông. Tháng 7 và 8 các hồ lớn kín khách từ sáng sớm.",
    reason: { best: "Hồ tan băng, nước xanh nhất, đường núi mở hết.", ok: "Hồ còn đóng băng, hợp trượt tuyết và ngắm cảnh hơn đi bộ.", avoid: "Giao mùa: tuyết tan bẩn đường, hồ chưa có màu, khu trượt tuyết đã đóng." },
    high: [-4, -1, 4, 9, 14, 18, 22, 21, 16, 9, 0, -5], low: [-14, -12, -8, -3, 1, 5, 7, 6, 3, -1, -8, -13], wet: [10, 9, 10, 9, 11, 14, 12, 11, 9, 7, 9, 9],
    weatherNote: "Hồ Louise thường đóng băng tới đầu tháng 6.",
    cost: { transport: 33000, night: 2580, food: 1120, local: 9000 }, localNote: "Thuê ô tô, vé vườn quốc gia, xe buýt lên hồ Moraine",
    sights: [
      { name: "Hồ Louise", day: 3, text: "Nước xanh sữa dưới sông băng Victoria, có thuyền kayak cho thuê." },
      { name: "Hồ Moraine", day: 4, text: "Mười đỉnh núi quanh hồ. Phải đi xe buýt, không được tự lái lên." },
      { name: "Đường Icefields", day: 5, text: "230 km từ hồ Louise tới Jasper, dừng ngắm sông băng Athabasca." },
      { name: "Hẻm Johnston", day: 7, text: "Đường mòn dễ trên cầu treo sát vách đá, tới hai thác nước." },
    ],
    plan: [
      { from: 1, to: 1, title: "Tới Calgary", text: "Nhận xe, lái 1 giờ 30 phút tới thị trấn Banff." },
      { from: 2, to: 2, title: "Quanh Banff", text: "Cáp treo núi Sulphur, suối nóng Upper Hot Springs." },
      { from: 3, to: 4, title: "Hồ Louise và hồ Moraine", text: "Đi sớm để vắng, đi bộ lên quán trà Lake Agnes." },
      { from: 5, to: 6, title: "Đường Icefields", text: "Hồ Peyto, sông băng Athabasca, ngủ một đêm ở Jasper." },
      { from: 7, to: 7, title: "Hẻm Johnston", text: "Ngày nhẹ, chiều mua quà ở phố Banff." },
      { from: 8, to: 8, title: "Bay về", text: "Trả xe ở Calgary, nối chuyến ở Vancouver." },
    ],
    facts: { visa: "Cần xin thị thực du lịch", time: "Chậm hơn Việt Nam 13 giờ, mùa đông là 14 giờ", money: "Đô la Canada. Thẻ dùng được mọi nơi.", language: "Tiếng Anh, tiếng Pháp", book: "Đặt trước 5 tháng để kịp thị thực" },
    pack: ["Giày đi bộ", "Áo khoác nhiều lớp", "Bình xịt gấu, mua tại chỗ", "Bằng lái quốc tế", "Kính râm"],
  },
];

export const findPlace = (id: string | undefined) => PLACES.find((p) => p.id === id);

/** "Sahara, Maroc", nhưng chỉ "Iceland" khi nơi đến chính là cả nước. */
export const fullName = (p: Place) => (p.name === p.country ? p.name : `${p.name}, ${p.country}`);
