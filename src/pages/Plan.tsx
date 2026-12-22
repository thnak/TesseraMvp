// SPDX-License-Identifier: MIT

import { useState } from "react";
import { useParams } from "react-router-dom";
import { Choices } from "../components/Choices";
import { CostTable } from "../components/CostTable";
import { Scene } from "../components/Scene";
import { Stepper } from "../components/Stepper";
import { Verdict } from "../components/Season";
import { costOf, HOMES, LEVELS, vnd, type Home } from "../data/cost";
import { findPlace } from "../data/places";
import { addDays, longDate, monthOf, nextDateIn, today } from "../dates";
import { useGo } from "../navigation";
import { useStore } from "../store";
import { NotFound } from "./NotFound";

const signed = (n: number) => (n === 0 ? "đang chọn" : `${n > 0 ? "thêm" : "bớt"} ${vnd(Math.abs(n))} mỗi người`);

/** Lên chuyến mới (/plan/:id) hoặc sửa chuyến đã lưu (/trips/:tripId/edit). */
export function Plan() {
  const { id, tripId } = useParams();
  const store = useStore();
  const trip = store.trips.find((t) => t.id === tripId);
  const place = findPlace(id ?? trip?.placeId);
  const go = useGo();
  const [start, setStart] = useState(() => trip?.start ?? nextDateIn(store.month));
  const [days, setDays] = useState(trip?.days ?? place?.days ?? 1);
  const [people, setPeople] = useState(trip?.people ?? 2);
  const [level, setLevel] = useState(trip?.level ?? 1);
  const [home, setHome] = useState<Home>(trip?.home ?? store.home);
  if (!place) return <NotFound />;

  // Chuyến đang đi hoặc đã đi vẫn sửa được các mục khác, miễn là giữ nguyên ngày đi.
  const valid = start !== "" && (start > today() || start === trip?.start);
  const month = valid ? monthOf(start) : store.month;
  const season = place.season[month - 1];
  const cost = costOf(place, { month, days, level, home });
  const dayMore = costOf(place, { month, days: days + 1, level, home }).total - cost.total;

  const save = () => {
    const choices = { start, days, people, level, home, budget: cost.total * people };
    if (trip) {
      store.editTrip(trip.id, (t) => ({ ...t, ...choices }));
      return go(`/trips/${trip.id}`, { replace: true });
    }
    const id = Date.now().toString(36);
    store.set({ trips: [...store.trips, { id, placeId: place.id, ...choices, expenses: [], packed: [] }] });
    go(`/trips/${id}`, { replace: true });
  };

  return (
    <main className={`themed place-${place.id}-${store.look}`}>
      <Scene place={place} size="slim" shared />
      <div className="page two">
        <header>
          <h1>{trip ? "Sửa chuyến" : "Lên chuyến"} {place.name}</h1>
          <p className="lead">Đổi từng mục bên dưới, tổng tiền thay đổi theo ngay.{trip && " Khoản đã chi và đồ đã xếp được giữ nguyên."}</p>
        </header>
        <div className="stack">
          <section>
            <h2>Khi nào và mấy người</h2>
            <label className="field"><span className="field-label">Ngày đi</span>
              <input type="date" value={start} min={trip ? undefined : addDays(today(), 1)} aria-invalid={!valid} aria-describedby="date-note" onChange={(e) => setStart(e.target.value)} />
            </label>
            {valid ? (
              <div id="date-note" className={season === "avoid" ? "note note-warning" : "note"}>
                <Verdict season={season} month={month} />
                <p>{place.reason[season]}</p>
              </div>
            ) : <p id="date-note" className="note note-danger">Ngày đi {trip && "mới "}phải sau hôm nay. Hãy chọn lại ngày.</p>}
            <Stepper label="Đi mấy ngày" value={days} unit="ngày" min={Math.max(3, place.days - 2)} max={place.days + 5} onChange={setDays} />
            <p>Lịch gợi ý dài {place.days} ngày. Thêm một ngày: {vnd(dayMore)} mỗi người.</p>
            <Stepper label="Đi mấy người" value={people} unit="người" min={1} max={9} onChange={setPeople} />
          </section>

          <Choices label="Chỗ ở" value={level} onChange={setLevel} options={LEVELS.map((l, i) => ({ value: i, name: l.name, note: `${l.text}, ${signed(costOf(place, { month, days, level: i, home }).total - cost.total)}` }))} />
          <Choices label="Đi từ đâu" value={home} onChange={setHome} options={(Object.keys(HOMES) as Home[]).map((h) => ({ value: h, name: HOMES[h].name }))} />

          <section>
            <h2>Chi phí cho {people} người</h2>
            <CostTable cost={cost} place={place} days={days} people={people} />
          </section>
        </div>

        <aside className="summary">
          <p>{people} người, {days} ngày</p>
          <p className="kpi">{vnd(cost.total * people)}</p>
          <p>Mỗi người {vnd(cost.total)}</p>
          {valid && <p>Đi {longDate(start)}, về {longDate(addDays(start, days - 1))}.</p>}
          {trip && trip.budget !== cost.total * people && <p>Trước khi sửa: {vnd(trip.budget)}</p>}
          <button className="button primary" disabled={!valid} onClick={save}>{trip ? "Lưu thay đổi" : "Lưu chuyến đi"}</button>
          {trip && <button className="button" onClick={() => go(`/trips/${trip.id}`, { replace: true })}>Bỏ thay đổi</button>}
          <p className="small muted">Voyage là bản demo. Lưu chuyến đi không mất tiền và không đặt vé.</p>
        </aside>
      </div>
    </main>
  );
}
