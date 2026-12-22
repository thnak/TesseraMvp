// SPDX-License-Identifier: MIT

import type { Leg } from "./data/journeys";

export type Node = { x: number; y: number };

/** Vị trí ngang của điểm dừng thứ i, tính bằng phần của bề rộng. Hai bên so le và không đều nhau để đường trông tự nhiên. */
export const sideOf = (i: number) => (i % 2 ? "right" : "left");
const LEFT = [0.35, 0.39, 0.36], RIGHT = [0.65, 0.62, 0.66];
export const nodeX = (i: number) => (i % 2 ? RIGHT : LEFT)[Math.floor(i / 2) % 3];

/** Khoảng cách dọc trước điểm dừng kế tiếp: chặng càng lâu thì đường càng dài. */
export const roomFor = (l: Leg | undefined) => (l ? 170 + Math.min(l.hours, 8) * 34 : 0);

/** Đường uốn từ a xuống b. Khoảng cách dọc càng lớn thì càng nhiều khúc cua. y luôn tăng nên tìm được điểm theo y. */
export function bend(a: Node, b: Node) {
  const height = b.y - a.y;
  const swings = Math.max(1, Math.floor(height / Math.max(56, Math.abs(b.x - a.x) * 0.38)));
  const turns = swings % 2 ? swings : swings - 1;
  const step = height / turns;
  let d = `M${a.x} ${a.y}`, x = a.x, y = a.y;
  for (let i = 1; i <= turns; i++) {
    const end = i % 2 ? b.x : a.x, inward = i === turns ? 0 : ((i * 7) % 3) * 0.07;
    const nx = end + (i % 2 ? a.x - b.x : b.x - a.x) * inward, ny = a.y + step * i;
    d += `C${x} ${y + step * 0.7} ${nx} ${ny - step * 0.7} ${nx} ${ny}`;
    x = nx; y = ny;
  }
  return d;
}

/** Giờ trong chuyến khi đã đi được phần u của đoạn thứ i. Phần đầu là lúc nghỉ, trôi nhanh; phần sau là lúc di chuyển. */
export function clockAt(legs: Leg[], i: number, u: number) {
  const l = legs[i], before = legs[i - 1], leave = (l.day - 1) * 24 + l.at;
  const since = before ? (before.day - 1) * 24 + before.at + before.hours : leave;
  const rest = 0.15;
  return u < rest ? since + (leave - since) * (u / rest) : leave + l.hours * ((u - rest) / (1 - rest));
}
