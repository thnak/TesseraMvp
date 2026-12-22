// SPDX-License-Identifier: MIT

import type { Place, Season } from "./places";

export type Home = "hanoi" | "saigon";
export const HOMES: Record<Home, { name: string; at: [number, number] }> = {
  hanoi: { name: "Hà Nội", at: [105.8, 21.0] },
  saigon: { name: "TP.HCM", at: [106.7, 10.8] },
};
export const LEVELS = [
  { name: "Tiết kiệm", text: "Phòng tập thể hoặc nhà nghỉ", rate: 0.65 },
  { name: "Vừa phải", text: "Khách sạn 3 sao, phòng đôi chia hai", rate: 1 },
  { name: "Thoải mái", text: "Khách sạn 4 sao, vị trí đẹp", rate: 1.8 },
];

const SEASON_RATE: Record<Season, number> = { best: 1.1, ok: 1, avoid: 0.88 };
const round = (thousands: number) => Math.round(thousands / 100) * 100;

export type Options = { month: number; days: number; level: number; home: Home };

/** Chi phí ước tính cho một người, nghìn đồng. Vé và phòng đắt hơn vào mùa đẹp và tháng cao điểm. */
export function costOf(place: Place, { month, days, level, home }: Options) {
  const rate = place.peak.includes(month) ? 1.25 : SEASON_RATE[place.season[month - 1]];
  // Hà Giang xuất phát từ Hà Nội, nên người ở TP.HCM cần thêm một vé bay nội địa khứ hồi.
  const extra = place.id === "ha-giang" && home === "saigon" ? 2600 : 0;
  const transport = round((place.cost.transport + extra) * rate);
  const lodging = round(place.cost.night * LEVELS[level].rate * (days - 1) * rate);
  const food = round(place.cost.food * days);
  const local = round((place.cost.local * days) / place.days);
  return { transport, lodging, food, local, total: transport + lodging + food + local };
}

export const baseCost = (place: Place, month: number, home: Home) => costOf(place, { month, days: place.days, level: 1, home }).total;

export const vnd = (thousands: number) => `${(thousands * 1000).toLocaleString("vi-VN")} ₫`;
export const short = (thousands: number) => `${(thousands / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} triệu ₫`;

/** Câu kết luận cho biểu đồ giá: tháng rẻ nhất trong những tháng nên đi. */
export function priceAdvice(place: Place, month: number, home: Home) {
  const months = place.season.map((s, i) => ({ month: i + 1, season: s, total: baseCost(place, i + 1, home) }));
  const cheapest = months.filter((m) => m.season === "best").reduce((a, b) => (b.total < a.total ? b : a));
  const now = months[month - 1];
  if (now.season !== "best") return `Muốn đi đúng mùa, tháng ${cheapest.month} là rẻ nhất, khoảng ${short(cheapest.total)}`;
  if (now.total <= cheapest.total) return `Tháng ${month} đang là tháng rẻ nhất trong mùa đẹp`;
  return `Đi tháng ${cheapest.month} rẻ hơn tháng ${month} khoảng ${short(now.total - cheapest.total)}`;
}
