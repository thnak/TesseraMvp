// SPDX-License-Identifier: MIT

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, "0");

export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromISO = (iso: string) => new Date(`${iso}T00:00:00`);
export const addDays = (iso: string, days: number) => {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
};
export const today = () => toISO(new Date());
export const daysUntil = (iso: string) => Math.round((fromISO(iso).getTime() - fromISO(today()).getTime()) / DAY);
export const monthOf = (iso: string) => fromISO(iso).getMonth() + 1;
export const longDate = (iso: string) => fromISO(iso).toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "numeric" });
export const dayMonth = (iso: string) => fromISO(iso).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" });

/** Ngày 10 của lần tới tháng đó diễn ra, tính từ hôm nay. */
export function nextDateIn(month: number) {
  const now = new Date();
  const date = new Date(now.getFullYear(), month - 1, 10);
  if (date <= now) date.setFullYear(date.getFullYear() + 1);
  return toISO(date);
}
