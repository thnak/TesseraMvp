// SPDX-License-Identifier: MIT

import type { Leg } from "./data/journeys";
import { ROUTES, SHEETS, SHEETS_OF } from "./data/routes";

export const SHEET_WIDTH = 2000;
export type Point = [x: number, y: number];
export type Camera = { x: number; y: number; k: number };

const mercator = (lat: number) => Math.asinh(Math.tan((lat * Math.PI) / 180));

/** Kinh vĩ độ ra điểm ảnh trên tờ bản đồ. Kinh độ được đưa về phía gần tờ hơn, để chuyến bay qua Thái Bình Dương không vẽ ngược vòng. */
export function project(sheet: string, [lon, lat]: [number, number]): Point {
  const { box: [west, south, east, north], height } = SHEETS[sheet];
  const middle = (west + east) / 2, near = lon - middle > 180 ? lon - 360 : lon - middle < -180 ? lon + 360 : lon;
  return [((near - west) / (east - west)) * SHEET_WIDTH, ((mercator(north) - mercator(lat)) / (mercator(north) - mercator(south))) * height];
}

const inside = (sheet: string, at: [number, number]) => { const [x, y] = project(sheet, at); return x >= 0 && x <= SHEET_WIDTH && y >= 0 && y <= SHEETS[sheet].height; };

/** Mỗi chặng nằm trên tờ nào và vẽ nét nào. */
export function mapLegs(place: string, start: string, legs: Leg[]) {
  const { at, lines } = ROUTES[place], { wide, close } = SHEETS_OF[place];
  return legs.map((l, i) => {
    const from = i ? legs[i - 1].to.name : start, to = l.to.name;
    const sheet = l.by === "plane" ? wide : close.find((s) => inside(s, at[from]) && inside(s, at[to])) ?? wide;
    const a = project(sheet, at[from]), b = project(sheet, at[to]);
    const line = lines[i]?.split(" ").map((p) => project(sheet, p.split(",").map(Number) as [number, number]));
    const bow = 0.18;
    const d = line
      ? "M" + line.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")
      : `M${a.join(" ")}Q${(a[0] + b[0]) / 2 + (b[1] - a[1]) * bow} ${(a[1] + b[1]) / 2 - (b[0] - a[0]) * bow} ${b.join(" ")}`;
    return { from, to, sheet, a, b, d, real: Boolean(line), points: line ?? [a, b] };
  });
}
export type MapLeg = ReturnType<typeof mapLegs>[number];

/** Khung nhìn vừa đủ thấy cả chặng, không phóng quá mức ảnh chịu được và không lộ mép tờ. Chặng dài hơn khung thì bám theo người đi. */
export function frame(leg: MapLeg, width: number, height: number, here: Point): Camera {
  const h = SHEETS[leg.sheet].height, cover = Math.max(width / SHEET_WIDTH, height / h);
  const seen = leg.points.filter(([x, y]) => x >= 0 && x <= SHEET_WIDTH && y >= 0 && y <= h);
  const xs = seen.map((p) => p[0]), ys = seen.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // Chặng bắt đầu từ ngoài tờ (bay qua đại dương) thì nhìn rộng hết mức.
  const k = seen.length < leg.points.length ? cover : Math.max(cover, Math.min(1.5, (width - 150) / Math.max(1, x1 - x0), (height - 150) / Math.max(1, y1 - y0)));
  const x = (x1 - x0) * k > width - 140 ? here[0] : (x0 + x1) / 2, y = (y1 - y0) * k > height - 140 ? here[1] : (y0 + y1) / 2;
  return hold({ x, y: y - 12 / k, k }, leg.sheet, width, height);
}
export function hold({ x, y, k }: Camera, sheet: string, width: number, height: number): Camera {
  const keep = (v: number, half: number, size: number) => Math.min(Math.max(v, half), Math.max(half, size - half));
  return { k, x: keep(x, width / 2 / k, SHEET_WIDTH), y: keep(y, height / 2 / k, SHEETS[sheet].height) };
}
