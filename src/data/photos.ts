// SPDX-License-Identifier: MIT

// Nguồn của từng ảnh trong public/photos. Thêm hay đổi ảnh thì phải sửa cả ở đây, vì trang Giới thiệu đọc danh sách này.
// Giấy phép và tác giả lấy từ trang của ảnh trên Wikimedia Commons ngày 22/12/2026.

/** Không có sight nghĩa là ảnh banner của nơi đó. */
export type Photo = { place: string; sight?: string; file: string; title: string; author: string; license: string; source: string };

const LICENSES: Record<string, string> = {
  "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/", "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/", "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/", "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/", "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
};
export const licenseUrl = (p: Photo) => LICENSES[p.license];

export const PHOTOS: Photo[] = [
  { place: "ha-giang", file: "ha-giang", title: "Ruộng bậc thang ở Hoàng Su Phì", author: "Quangpraha", license: "CC0 1.0", source: "https://commons.wikimedia.org/wiki/File:Ru%E1%BB%99ng_b%E1%BA%ADc_thang_%E1%BB%9F_Ho%C3%A0ng_Su_Ph%C3%AC.jpg" },
  { place: "ha-giang", sight: "Đèo Mã Pí Lèng", file: "deo-ma-pi-leng", title: "Mã Pí Lèng by Khánh Hmoong 20150107", author: "Khánh Hmoong", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:M%C3%A3_P%C3%AD_L%C3%A8ng_by_Kh%C3%A1nh_Hmoong_20150107.jpg" },
  { place: "ha-giang", sight: "Phố cổ Đồng Văn", file: "pho-co-dong-van", title: "Pho Co Coffee in Dong Van", author: "Vuong Tri Binh", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Pho_Co_Coffee_in_Dong_Van.jpg" },
  { place: "ha-giang", sight: "Cột cờ Lũng Cú", file: "cot-co-lung-cu", title: "Cột cờ Lũng Cú 1", author: "BFDI21O", license: "CC0 1.0", source: "https://commons.wikimedia.org/wiki/File:C%E1%BB%99t_c%E1%BB%9D_L%C5%A9ng_C%C3%BA_1.jpg" },
  { place: "ha-giang", sight: "Ruộng bậc thang Hoàng Su Phì", file: "ruong-bac-thang-hoang-su-phi", title: "Một góc ruộng ở bản Nậm Ty", author: "buianhha", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:M%E1%BB%99t_g%C3%B3c_ru%E1%BB%99ng_%E1%BB%9F_b%E1%BA%A3n_N%E1%BA%ADm_Ty.jpg" },
  { place: "sahara", file: "sahara", title: "Merzouga Dunes 2011", author: "Bjørn Christian Tørrissen", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Merzouga_Dunes_2011.jpg" },
  { place: "sahara", sight: "Cồn cát Erg Chebbi", file: "con-cat-erg-chebbi", title: "Vacations - Camel ride in Sahara Desert (Morroco)", author: "Fbrandao.1963", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Vacations_-_Camel_ride_in_Sahara_Desert_(Morroco).jpg" },
  { place: "sahara", sight: "Quảng trường Jemaa el-Fna", file: "quang-truong-jemaa-el-fna", title: "Jemaa el-Fnaa Marrakech at sunset", author: "Herokk", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Jemaa_el-Fnaa_Marrakech_at_sunset.jpg" },
  { place: "sahara", sight: "Aït Benhaddou", file: "ait-benhaddou", title: "Ksar Aït Benhaddou, Marocco (أيت بن حدو، المغرب, ⴰⵢⵜ ⵃⴰⴷⴷⵓ)", author: "Petar Milošević", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Ksar_A%C3%AFt_Benhaddou,_Marocco_(%D8%A3%D9%8A%D8%AA_%D8%A8%D9%86_%D8%AD%D8%AF%D9%88%D8%8C_%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8,_%E2%B4%B0%E2%B5%A2%E2%B5%9C_%E2%B5%83%E2%B4%B0%E2%B4%B7%E2%B4%B7%E2%B5%93).jpg" },
  { place: "sahara", sight: "Hẻm Todra", file: "hem-todra", title: "Todra Gorge", author: "Jon Lean", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:Todra_Gorge.jpg" },
  { place: "uluru", file: "uluru", title: "Petermann Ranges (AU), Uluru-Kata Tjuta National Park, Uluru -- 2019 -- 3688", author: "Dietmar Rabich", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Petermann_Ranges_(AU),_Uluru-Kata_Tjuta_National_Park,_Uluru_--_2019_--_3688.jpg" },
  { place: "uluru", sight: "Đường vòng chân đá", file: "duong-vong-chan-da", title: "Petermann Ranges (AU), Uluru-Kata Tjuta National Park, Uluru, Kuniya Walk -- 2019 -- 3671", author: "Dietmar Rabich", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Petermann_Ranges_(AU),_Uluru-Kata_Tjuta_National_Park,_Uluru,_Kuniya_Walk_--_2019_--_3671.jpg" },
  { place: "uluru", sight: "Kata Tjuta", file: "kata-tjuta", title: "KataTjuta ValleyOfTheWinds", author: "Toby Hudson", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:KataTjuta_ValleyOfTheWinds.jpg" },
  { place: "uluru", sight: "Cánh đồng ánh sáng", file: "canh-dong-anh-sang", title: "Field of Light Uluru, October 2025 01", author: "DaHuzyBru", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Field_of_Light_Uluru,_October_2025_01.jpg" },
  { place: "iceland", file: "iceland", title: "Striped iceberg at Jökulsárlón Glacier Lagoon", author: "Snowolf", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Striped_iceberg_at_J%C3%B6kuls%C3%A1rl%C3%B3n_Glacier_Lagoon.jpg" },
  { place: "iceland", sight: "Vòng tròn Vàng", file: "vong-tron-vang", title: "Strokkur Geyser (3353874718)", author: "Thomas Quine", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:Strokkur_Geyser_(3353874718).jpg" },
  { place: "iceland", sight: "Bãi biển đen Reynisfjara", file: "bai-bien-den-reynisfjara", title: "The Peak of Reynisfjall (44789358445)", author: "Bernd Thaller", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:The_Peak_of_Reynisfjall_(44789358445).jpg" },
  { place: "iceland", sight: "Hồ băng Jökulsárlón", file: "ho-bang-jokulsarlon", title: "033 Freshly rotated iceberg at Jökulsárlón (Iceland) Photo by Giles Laurent", author: "Giles Laurent, gileslaurent.com", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:033_Freshly_rotated_iceberg_at_J%C3%B6kuls%C3%A1rl%C3%B3n_(Iceland)_Photo_by_Giles_Laurent.jpg" },
  { place: "iceland", sight: "Thác Seljalandsfoss", file: "thac-seljalandsfoss", title: "Seljalandsfoss, Suðurland, Islandia, 2014-08-16, DD 201-203 HDR", author: "Diego Delso, delso.photo", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Seljalandsfoss,_Su%C3%B0urland,_Islandia,_2014-08-16,_DD_201-203_HDR.JPG" },
  { place: "patagonia", file: "patagonia", title: "Cuernos del Paine 1995", author: "Bernard Gagnon", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Cuernos_del_Paine_1995.jpg" },
  { place: "patagonia", sight: "Chân tháp Torres", file: "chan-thap-torres", title: "TorresDelPaineOctober", author: "AndrewDeAngelo", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:TorresDelPaineOctober.jpg" },
  { place: "patagonia", sight: "Sông băng Grey", file: "song-bang-grey", title: "Torres del Paine - Grey Glacier - panoramio", author: "Pavel Špindler", license: "CC BY 3.0", source: "https://commons.wikimedia.org/wiki/File:Torres_del_Paine_-_Grey_Glacier_-_panoramio.jpg" },
  { place: "patagonia", sight: "Thung lũng Pháp", file: "thung-lung-phap", title: "Cerro Paine Grande, glaciar, río y valle del Francés, Cordillera Paine, Magallanes, Chile", author: "Carlos Teixidor Cadenas", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Cerro_Paine_Grande,_glaciar,_r%C3%ADo_y_valle_del_Franc%C3%A9s,_Cordillera_Paine,_Magallanes,_Chile.jpg" },
  { place: "patagonia", sight: "Puerto Natales", file: "puerto-natales", title: "Puerto Natales old pier (39330169835)", author: "Deensel", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Puerto_Natales_old_pier_(39330169835).jpg" },
  { place: "banff", file: "banff", title: "1 moraine lake pano 2019", author: "Chensiyuan", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:1_moraine_lake_pano_2019.jpg" },
  { place: "banff", sight: "Hồ Louise", file: "ho-louise", title: "Lake Louise Banff 1 (220331877)", author: "Tony Hisgett", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Lake_Louise_Banff_1_(220331877).jpg" },
  { place: "banff", sight: "Hồ Moraine", file: "ho-moraine", title: "Moraine Lake-Banff NP", author: "Tobias Alt (Tobi 87)", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Moraine_Lake-Banff_NP.JPG" },
  { place: "banff", sight: "Đường Icefields", file: "duong-icefields", title: "Icefields Parkway 005", author: "Thomas Fuhrmann", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Icefields_Parkway_005.jpg" },
  { place: "banff", sight: "Hẻm Johnston", file: "hem-johnston", title: "Johnston Canyon trip Alberta Aug 2013 (9595584560)", author: "Thank you for visiting my page from Canada", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Johnston_Canyon_trip_Alberta_Aug_2013_(9595584560).jpg" },
];

export const photoOf = (sight: string) => PHOTOS.find((p) => p.sight === sight);
