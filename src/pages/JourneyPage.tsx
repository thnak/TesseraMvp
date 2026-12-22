// SPDX-License-Identifier: MIT

import { useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { CardDeck } from "../components/CardDeck";
import { JourneyMap, type MapHandle } from "../components/JourneyMap";
import { ModeIcon } from "../components/ModeIcon";
import { Scene } from "../components/Scene";
import { StopPhotos } from "../components/StopPhotos";
import { type RoadHandle, WindingRoad } from "../components/WindingRoad";
import { JOURNEYS, MODE_NAME, type Leg } from "../data/journeys";
import { photoAt } from "../data/photos";
import { findPlace } from "../data/places";
import { addDays, dayMonth } from "../dates";
import { useGo } from "../navigation";
import { useStore } from "../store";
import { NotFound } from "./NotFound";

const number = (n: number) => n.toLocaleString("vi-VN");
const clock = (hour: number) => `${Math.floor(hour)}:${String(Math.floor((hour % 1) * 6) * 10).padStart(2, "0")}`;
const lasting = (hours: number) => {
  const whole = Math.floor(hours), minutes = Math.round((hours - whole) * 60);
  return [whole && `${whole} giờ`, minutes && `${minutes} phút`].filter(Boolean).join(" ");
};
/** Chỉ nói lên dốc hay xuống dốc khi chênh lệch đủ lớn để người đi thấy khác. */
const climb = (l: Leg, from: number) => {
  const rise = l.to.alt - from;
  return l.by === "plane" || l.by === "boat" || Math.abs(rise) < 300 ? "" : `${rise > 0 ? "Lên" : "Xuống"} ${number(Math.abs(rise))}\u00a0mét.`;
};

/** Dùng cho cả lịch gợi ý của một nơi và chuyến đã lưu. Chuyến đã lưu có thêm ngày thật. */
export function JourneyPage() {
  const { id, tripId } = useParams();
  const { trips, look } = useStore();
  const go = useGo();
  const trip = trips.find((t) => t.id === tripId);
  const place = findPlace(id ?? trip?.placeId);
  const days = Math.min(place?.days ?? 1, trip?.days ?? Infinity);
  const legs = useMemo(() => (place ? JOURNEYS[place.id].legs.filter((l) => l.day <= days) : []), [place, days]);
  const road = useRef<RoadHandle>(null);
  const map = useRef<MapHandle>(null);
  const [now, setNow] = useState({ leg: 0, time: "" });

  if (!place || (tripId && !trip)) return <NotFound />;

  const { start } = JOURNEYS[place.id];
  const stages = place.plan.filter((s) => s.from <= days).map((s) => ({ ...s, to: Math.min(s.to, days), first: legs.findIndex((l) => l.day >= s.from && l.day <= s.to) }));
  const current = stages.filter((s) => s.first <= now.leg).at(-1);
  const date = (d: number) => dayMonth(addDays(trip!.start, d - 1));
  const span = (s: { from: number; to: number }) => (s.from === s.to
    ? `Ngày ${s.from}${trip ? `, ${date(s.from)}` : ""}`
    : `Ngày ${s.from} đến ${s.to}${trip ? `, ${date(s.from)} đến ${date(s.to)}` : ""}`);
  const brief = (s: { from: number; to: number }) => (s.from === s.to ? `${s.from}` : `${s.from}–${s.to}`);
  const top = [start, ...legs.map((l) => l.to)].reduce((a, b) => (b.alt > a.alt ? b : a));
  const sum = (walk: boolean) => Math.round(legs.filter((l) => (l.by === "walk") === walk).reduce((n, l) => n + (l.km ?? 0), 0));
  const toStage = (day: number) => { const s = stages.filter((x) => x.from <= day).at(-1); if (s) road.current?.goTo(s.first + 1); };

  const stops = [
    { key: "start", body: <><p className="muted">Xuất phát</p><h3 className="road-title">{start.name}</h3></> },
    ...legs.map((l, i) => {
      const stage = stages.find((s) => s.first === i), photo = photoAt(place.id, l.to.name);
      return {
        key: `${l.day}-${l.at}`,
        body: (
          <>
            {stage && <><p className="road-day">{span(stage)}</p><h3 className="road-title">{stage.title}</h3><p className="road-text">{stage.text}</p></>}
            <h4><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><ModeIcon mode={l.by} /></svg>{l.to.name}</h4>
            <p className="muted">{MODE_NAME[l.by]}{l.km ? ` ${number(l.km)} km` : ""}, khoảng {lasting(l.hours)}. {climb(l, (legs[i - 1]?.to ?? start).alt)}</p>
            {photo && look !== "high-contrast" && <img className="road-photo" src={`photos/${photo.file}-big.webp`} alt="" loading="lazy" width={1280} height={800} />}
          </>
        ),
      };
    }),
  ];

  return (
    <main className={`themed place-${place.id}-${look}`}>
      <Scene place={place} size="banner" shared />
      <div className="page stack journey">
        <header>
          <h1>Hành trình {place.name}, {days} ngày</h1>
          <p className="lead">
            {sum(false) > 0 && `${number(sum(false))} km bằng xe và tàu. `}{sum(true) > 0 && `${number(sum(true))} km đi bộ. `}Điểm cao nhất là {top.name}, khoảng {number(top.alt)} mét.
          </p>
        </header>

        <section>
          <h2>Đừng bỏ lỡ</h2>
          <CardDeck place={place} days={days} onDay={toStage} />
        </section>
      </div>

      <section className="tour">
        <h2>Đường đi từng ngày</h2>
        <div className="road-bar">
          <nav aria-label="Tới ngày">
            {stages.map((s) => <button key={s.from} aria-current={s === current ? "step" : undefined} aria-label={span(s)} onClick={() => road.current?.goTo(s.first + 1)}>{brief(s)}</button>)}
          </nav>
          <p><strong>{now.time}</strong> <span>tới {legs[now.leg].to.name}</span></p>
        </div>
        <div className="tour-body">
          <WindingRoad
            ref={road} legs={legs} stops={stops}
            onSpot={({ leg, hours, u }) => {
              const time = `Ngày ${Math.floor(hours / 24) + 1}, ${clock(hours % 24)}`;
              setNow((n) => (n.leg === leg && n.time === time ? n : { leg, time }));
              map.current?.move(leg, u);
            }}
          />
          <aside className="tour-view" aria-label="Ảnh và bản đồ của chặng đang xem">
            {look !== "high-contrast" && <StopPhotos place={place.id} legs={legs} leg={now.leg} />}
            <JourneyMap ref={map} place={place} start={start.name} legs={legs} onStop={(stop) => road.current?.goTo(stop)} />
          </aside>
        </div>
      </section>

      <div className="page stack">
        <section>
          {days < place.days && <p className="note note-warning">Chuyến của bạn ngắn hơn lịch gợi ý {place.days - days} ngày, nên hành trình dừng ở ngày {days}.</p>}
          <p className="small muted">Giờ, quãng đường và độ cao là số gần đúng. Bản đồ vẽ đường bộ thật khi có dữ liệu, còn chặng bay, đi thuyền và một số đường mòn là nét nối.</p>
        </section>

        <div className="row">
          {trip
            ? <button className="button primary" onClick={() => go(`/trips/${trip.id}`)}>Về chuyến đi</button>
            : <><button className="button primary" onClick={() => go(`/plan/${place.id}`)}>Lên chuyến đi này</button><button className="button" onClick={() => go(`/destinations/${place.id}`)}>Xem chi phí và mùa</button></>}
        </div>
      </div>
    </main>
  );
}
