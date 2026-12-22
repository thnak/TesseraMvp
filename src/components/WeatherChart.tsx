// SPDX-License-Identifier: MIT

import type { Place } from "../data/places";

export const degrees = (t: number) => `${t < 0 ? "−" : ""}${Math.abs(t)}°`;

/** Mỗi cột chạy từ nhiệt độ thấp nhất tới cao nhất trong ngày. Số ngày mưa viết ngay bên dưới. */
export function WeatherChart({ place, month }: { place: Place; month: number }) {
  const min = Math.min(...place.low), max = Math.max(...place.high);
  const y = (t: number) => ((max - t) / (max - min)) * 100;
  return (
    <div className="scroll-x">
      <table className="weather">
        <caption className="hidden">Nhiệt độ và số ngày mưa từng tháng ở {place.name}</caption>
        <thead><tr><th scope="col">Tháng</th>{place.high.map((_, i) => <th key={i} scope="col" aria-current={i + 1 === month || undefined}>{i + 1}</th>)}</tr></thead>
        <tbody>
          <tr>
            <th scope="row">Ngày, đêm</th>
            {place.high.map((high, i) => (
              <td key={i} className={i + 1 === month ? "weather-col weather-now" : "weather-col"}>
                <div className="weather-range" style={{ top: `${y(high)}%`, bottom: `${100 - y(place.low[i])}%` }}>
                  <span>{degrees(high)}</span><i /><span>{degrees(place.low[i])}</span>
                </div>
              </td>
            ))}
          </tr>
          <tr className="weather-wet"><th scope="row">Ngày mưa</th>{place.wet.map((w, i) => <td key={i} aria-current={i + 1 === month || undefined}>{w}</td>)}</tr>
        </tbody>
      </table>
      <p className="small muted">Số trên và dưới mỗi cột là nhiệt độ ban ngày và ban đêm.</p>
    </div>
  );
}
