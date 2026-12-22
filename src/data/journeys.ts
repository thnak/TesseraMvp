// SPDX-License-Identifier: MIT

// Từng chặng trong lịch gợi ý. Giờ và độ cao là bản nháp như places.ts. Quãng đường bộ đã so với OSRM ngày 22/12/2026, giữ số tròn.

export type Mode = "walk" | "motorbike" | "car" | "bus" | "train" | "plane" | "boat" | "camel" | "cable";
export type Stop = { name: string; alt: number };
export type Leg = { day: number; at: number; hours: number; by: Mode; to: Stop; km?: number };
export type Journey = { start: Stop; legs: Leg[] };

export const MODE_NAME: Record<Mode, string> = {
  walk: "Đi bộ", motorbike: "Đi xe máy", car: "Đi ô tô", bus: "Đi xe buýt", train: "Đi tàu", plane: "Bay", boat: "Đi thuyền", camel: "Cưỡi lạc đà", cable: "Đi cáp treo",
};

/** Ngày thứ mấy, giờ khởi hành, đi mấy giờ, bằng gì, tới đâu, độ cao (m), quãng đường (km). */
const leg = (day: number, at: number, hours: number, by: Mode, name: string, alt: number, km?: number): Leg => ({ day, at, hours, by, to: { name, alt }, km });

export const JOURNEYS: Record<string, Journey> = {
  "ha-giang": {
    start: { name: "Hà Giang", alt: 110 },
    legs: [
      leg(1, 8, 2, "motorbike", "Cổng trời Quản Bạ", 1200, 46), leg(1, 13, 2, "motorbike", "Yên Minh", 380, 54),
      leg(2, 8, 1.5, "motorbike", "Nhà Vương", 1150, 28), leg(2, 11, 1, "motorbike", "Lũng Cú", 1400, 39), leg(2, 15, 1.25, "motorbike", "Đồng Văn", 1020, 25),
      leg(3, 8, 0.75, "motorbike", "Mã Pí Lèng", 1250, 20), leg(3, 10, 1, "boat", "Sông Nho Quế", 250), leg(3, 14, 3, "motorbike", "Du Già", 500, 95),
      leg(4, 11, 3, "motorbike", "Hà Giang", 110, 65),
    ],
  },
  sahara: {
    start: { name: "Marrakech", alt: 450 },
    legs: [
      leg(1, 15, 1, "walk", "Khu medina", 460, 2), leg(2, 9, 1, "walk", "Vườn Majorelle", 450, 3),
      leg(3, 8, 3, "car", "Đèo Tizi n'Tichka", 2260, 105), leg(3, 13, 2, "car", "Aït Benhaddou", 1300, 65),
      leg(4, 7.5, 4, "car", "Hẻm Todra", 1400, 215), leg(4, 15, 3.5, "car", "Merzouga", 700, 200),
      leg(5, 16.5, 1.5, "camel", "Trại lều Erg Chebbi", 750, 5),
      leg(6, 8, 8, "car", "Fès", 410, 470), leg(7, 9, 1, "walk", "Khu medina Fès", 380, 5),
      leg(8, 8, 4, "train", "Casablanca", 30, 290),
    ],
  },
  uluru: {
    start: { name: "Sân bay Sydney", alt: 5 },
    legs: [
      leg(1, 11, 0.5, "car", "Trung tâm Sydney", 20, 14), leg(1, 15, 0.5, "boat", "Phà qua cảng", 0), leg(2, 10, 0.75, "bus", "Bãi Bondi", 10, 8),
      leg(3, 9, 3.5, "plane", "Uluru", 510), leg(3, 17, 0.5, "car", "Đài ngắm hoàng hôn", 520, 15),
      leg(4, 7, 3.5, "walk", "Vòng quanh chân đá", 510, 10.6), leg(4, 19, 0.5, "bus", "Cánh đồng ánh sáng", 510, 20),
      leg(5, 6.5, 0.75, "car", "Kata Tjuta", 560, 50), leg(5, 8, 3, "walk", "Thung lũng Gió", 650, 7.4),
      leg(6, 12, 3.5, "plane", "Sydney", 20), leg(7, 8, 0.5, "car", "Sân bay Sydney", 5, 12),
    ],
  },
  iceland: {
    start: { name: "Sân bay Keflavík", alt: 50 },
    legs: [
      leg(1, 11, 0.75, "car", "Reykjavík", 20, 50),
      leg(2, 8.5, 1, "car", "Þingvellir", 110, 45), leg(2, 11, 1, "car", "Mạch phun Strokkur", 120, 60), leg(2, 14, 0.25, "car", "Thác Gullfoss", 200, 10), leg(2, 16, 1.75, "car", "Reykjavík", 20, 115),
      leg(3, 9, 1.75, "car", "Thác Seljalandsfoss", 40, 125), leg(3, 13, 0.5, "car", "Thác Skógafoss", 30, 30),
      leg(4, 10, 0.5, "car", "Mỏm Dyrhólaey", 110, 30), leg(4, 14, 0.5, "car", "Vík", 20, 20),
      leg(5, 9, 2, "car", "Skaftafell", 100, 140), leg(6, 9, 3, "walk", "Lưỡi sông băng", 300, 5), leg(6, 15, 0.75, "car", "Hồ Jökulsárlón", 10, 55),
      leg(7, 9, 5, "car", "Reykjavík", 20, 375), leg(8, 8, 0.75, "car", "Sân bay Keflavík", 50, 50),
    ],
  },
  patagonia: {
    start: { name: "Auckland, nối chuyến", alt: 10 },
    legs: [
      leg(1, 9, 11, "plane", "Santiago", 550), leg(3, 9, 3.5, "plane", "Puerto Natales", 10),
      leg(4, 6, 2, "car", "Cổng Torres del Paine", 130, 115), leg(4, 8.5, 4, "walk", "Chân tháp Torres", 870, 10), leg(4, 14, 3.5, "walk", "Nhà nghỉ Central", 130, 10),
      leg(5, 9, 5, "walk", "Los Cuernos", 80, 12), leg(6, 8, 5, "walk", "Thung lũng Pháp", 600, 11),
      leg(7, 9, 6, "walk", "Đài ngắm Grey", 200, 18), leg(8, 9, 3, "walk", "Hồ Pehoé", 40, 9), leg(8, 15, 0.5, "boat", "Bến Pudeto", 40), leg(8, 16, 2, "bus", "Puerto Natales", 10, 130),
      leg(10, 10, 3, "boat", "Vịnh Última Esperanza", 0), leg(11, 10, 3.5, "plane", "Santiago", 550), leg(12, 8, 12, "plane", "Auckland, nối chuyến", 10),
    ],
  },
  banff: {
    start: { name: "Calgary", alt: 1050 },
    legs: [
      leg(1, 14, 1.5, "car", "Banff", 1380, 130), leg(2, 10, 0.25, "cable", "Đỉnh Sulphur", 2280), leg(2, 14, 0.5, "cable", "Suối nóng Upper", 1585),
      leg(3, 7, 0.75, "car", "Hồ Louise", 1730, 60), leg(3, 9, 1.5, "walk", "Quán trà Lake Agnes", 2135, 3.5), leg(4, 8, 0.5, "bus", "Hồ Moraine", 1885, 14),
      leg(5, 9, 1, "car", "Hồ Peyto", 2080, 55), leg(5, 12, 1.5, "car", "Sông băng Athabasca", 1980, 90), leg(5, 16, 1.25, "car", "Jasper", 1060, 105),
      leg(6, 13, 3.5, "car", "Banff", 1380, 290), leg(7, 9, 0.5, "car", "Hẻm Johnston", 1430, 25), leg(7, 10, 1.5, "walk", "Thác trên Johnston", 1550, 2.6),
      leg(8, 9, 2, "car", "Calgary", 1050, 155),
    ],
  },
};
