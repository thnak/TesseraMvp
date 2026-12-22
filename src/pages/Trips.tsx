// SPDX-License-Identifier: MIT

import { Scene } from "../components/Scene";
import { vnd } from "../data/cost";
import { findPlace, fullName } from "../data/places";
import { addDays, dayMonth, daysUntil, longDate } from "../dates";
import { useGo } from "../navigation";
import { useStore, type Trip } from "../store";

export const tripStatus = (trip: Trip) => {
  const left = daysUntil(trip.start);
  if (left > 0) return `Còn ${left} ngày`;
  return daysUntil(addDays(trip.start, trip.days - 1)) >= 0 ? `Đang đi, ngày thứ ${1 - left}` : "Đã đi";
};

export function Trips() {
  const { trips } = useStore();
  const go = useGo();
  const sorted = [...trips].sort((a, b) => a.start.localeCompare(b.start));
  const over = (t: Trip) => daysUntil(addDays(t.start, t.days - 1)) < 0;
  const [next, ...later] = sorted.filter((t) => !over(t));
  const past = sorted.filter(over).reverse();

  const row = (t: Trip) => {
    const place = findPlace(t.placeId)!;
    return (
      <li key={t.id}>
        <button className="trip-row" onClick={() => go(`/trips/${t.id}`)}>
          <span className="trip-name">{fullName(place)}</span>
          <span>{dayMonth(t.start)} đến {dayMonth(addDays(t.start, t.days - 1))}, {t.people} người</span>
          <span className="muted">{tripStatus(t)}</span>
        </button>
      </li>
    );
  };

  return (
    <main className="page stack">
      <h1>Chuyến đi của tôi</h1>
      {trips.length === 0 && (
        <div className="empty">
          <p>Bạn chưa lưu chuyến nào. Hãy chọn một nơi để bắt đầu.</p>
          <button className="button primary" onClick={() => go("/")}>Tìm nơi phù hợp</button>
        </div>
      )}
      {next && (
        <section>
          <h2>Chuyến gần nhất</h2>
          <button className="card trip-next" onClick={() => go(`/trips/${next.id}`)}>
            <Scene place={findPlace(next.placeId)!} size="card" shared />
            <span className="trip-next-text">
              <span className="kpi">{tripStatus(next)}</span>
              <span className="trip-name">{fullName(findPlace(next.placeId)!)}</span>
              <span>Đi {longDate(next.start)}, {next.days} ngày, {next.people} người</span>
              <span>Dự tính {vnd(next.budget)}</span>
            </span>
          </button>
        </section>
      )}
      {later.length > 0 && <section><h2>Sau đó</h2><ul className="trip-list">{later.map(row)}</ul></section>}
      {past.length > 0 && <section><h2>Đã đi</h2><ul className="trip-list">{past.map(row)}</ul></section>}
    </main>
  );
}
