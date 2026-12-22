// SPDX-License-Identifier: MIT

import { useRef, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { Scene } from "../components/Scene";
import { HOMES, LEVELS, vnd } from "../data/cost";
import { findPlace, fullName } from "../data/places";
import { addDays, dayMonth, daysUntil, longDate } from "../dates";
import { useGo } from "../navigation";
import { useStore } from "../store";
import { NotFound } from "./NotFound";
import { tripStatus } from "./Trips";

const KINDS = ["Vé và đi lại", "Chỗ ở", "Ăn uống", "Tham quan", "Khác"];

export function TripPage() {
  const { tripId } = useParams();
  const store = useStore();
  const go = useGo();
  const [kind, setKind] = useState(KINDS[0]);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const confirm = useRef<HTMLDialogElement>(null);
  const trip = store.trips.find((t) => t.id === tripId);
  const place = findPlace(trip?.placeId);
  if (!trip || !place) return <NotFound />;

  const spent = trip.expenses.reduce((sum, e) => sum + e.amount, 0);
  const left = trip.budget - spent;
  const dayNow = 1 - daysUntil(trip.start);
  const free = trip.days - place.days;

  const add = (e: FormEvent) => {
    e.preventDefault();
    const value = Number(amount.replace(/[.\s₫]/g, ""));
    if (!Number.isFinite(value) || value < 1000) return setError("Hãy nhập số tiền từ 1.000 ₫ trở lên, ví dụ 350.000.");
    store.editTrip(trip.id, (t) => ({ ...t, expenses: [...t.expenses, { id: Date.now().toString(36), label: kind, amount: value / 1000 }] }));
    setAmount("");
    setError("");
  };
  const togglePacked = (item: string) => store.editTrip(trip.id, (t) => ({ ...t, packed: t.packed.includes(item) ? t.packed.filter((x) => x !== item) : [...t.packed, item] }));

  return (
    <main className={`themed place-${place.id}-${store.look}`}>
      <Scene place={place} size="slim" shared />
      <div className="page two">
        <header>
          <p className="kpi">{tripStatus(trip)}</p>
          <h1>{fullName(place)}</h1>
          <p>Đi {longDate(trip.start)}, về {longDate(addDays(trip.start, trip.days - 1))}. {trip.people} người, xuất phát từ {HOMES[trip.home].name}, chỗ ở mức {LEVELS[trip.level].name.toLowerCase()}.</p>
          <div className="row">
            <button className="button" onClick={() => go(`/trips/${trip.id}/journey`)}>Xem hành trình từng ngày</button>
            <button className="button" onClick={() => go(`/trips/${trip.id}/edit`)}>Sửa chuyến đi</button>
          </div>
        </header>
        <div className="stack">
          <section>
            <h2>Lịch từng ngày</h2>
            <ol className="timeline">
              {place.plan.filter((s) => s.from <= trip.days).map((s) => {
                const to = Math.min(s.to, trip.days);
                return (
                  <li key={s.from} aria-current={dayNow >= s.from && dayNow <= to ? "step" : undefined}>
                    <span className="timeline-day">{dayMonth(addDays(trip.start, s.from - 1))}{to > s.from && ` đến ${dayMonth(addDays(trip.start, to - 1))}`}</span>
                    <div><h3>{s.title}</h3><p>{s.text}</p></div>
                  </li>
                );
              })}
              {free > 0 && <li><span className="timeline-day">Thêm {free} ngày</span><div><h3>Ngày tự do</h3><p>Lịch gợi ý dài {place.days} ngày. Bạn có thể ở lại lâu hơn nơi mình thích nhất.</p></div></li>}
            </ol>
            {free < 0 && <p className="note note-warning">Chuyến của bạn ngắn hơn lịch gợi ý {-free} ngày. Hãy bỏ bớt một chặng ở giữa để kịp ngày bay về.</p>}
          </section>

          <section>
            <h2>Đồ mang theo</h2>
            <p>Đã xếp {trip.packed.length} trên {place.pack.length} món.</p>
            <ul className="checks">{place.pack.map((item) => <li key={item}><label><input type="checkbox" checked={trip.packed.includes(item)} onChange={() => togglePacked(item)} />{item}</label></li>)}</ul>
          </section>

          <section>
            <h2>Cần làm trước</h2>
            <dl className="facts">
              <div><dt>Thị thực</dt><dd>{place.facts.visa}</dd></div>
              <div><dt>Đặt trước</dt><dd>{place.facts.book}</dd></div>
              <div><dt>Tiền</dt><dd>{place.facts.money}</dd></div>
            </dl>
          </section>
        </div>

        <aside className="summary">
          <h2>Tiền của chuyến đi</h2>
          <p>{left >= 0 ? "Còn lại" : "Vượt dự tính"}</p>
          <p className={left < 0 ? "kpi over" : "kpi"}>{vnd(Math.abs(left))}</p>
          <progress max={trip.budget} value={Math.min(spent, trip.budget)} aria-label="Đã chi so với dự tính" />
          <p>Đã chi {vnd(spent)} trên {vnd(trip.budget)}</p>
          {trip.expenses.length > 0 && (
            <ul className="expenses">
              {trip.expenses.map((e) => (
                <li key={e.id}><span>{e.label}</span><span>{vnd(e.amount)}</span>
                  <button className="link" aria-label={`Xóa khoản ${e.label} ${vnd(e.amount)}`} onClick={() => store.editTrip(trip.id, (t) => ({ ...t, expenses: t.expenses.filter((x) => x.id !== e.id) }))}>Xóa</button>
                </li>
              ))}
            </ul>
          )}
          <form className="expense-form" onSubmit={add} noValidate>
            <label className="field"><span className="field-label">Chi cho việc gì</span>
              <select value={kind} onChange={(e) => setKind(e.target.value)}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select>
            </label>
            <label className="field"><span className="field-label">Số tiền (₫)</span>
              <input inputMode="numeric" placeholder="350.000" value={amount} aria-invalid={error !== ""} aria-describedby="amount-error" onChange={(e) => setAmount(e.target.value)} />
            </label>
            {error && <p id="amount-error" className="note note-danger" role="alert">{error}</p>}
            <button className="button primary">Thêm khoản chi</button>
          </form>
          <button className="link danger" onClick={() => confirm.current?.showModal()}>Xóa chuyến đi</button>
        </aside>
      </div>
      <dialog ref={confirm} aria-labelledby="confirm-title">
        <h2 id="confirm-title">Xóa chuyến {place.name}?</h2>
        <p>Lịch, khoản chi và danh sách đồ của chuyến này sẽ mất. Không lấy lại được.</p>
        <form method="dialog" className="row">
          <button className="button">Giữ lại</button>
          <button type="button" className="button destructive" onClick={() => { store.set({ trips: store.trips.filter((t) => t.id !== trip.id) }); go("/trips", { replace: true }); }}>Xóa chuyến đi</button>
        </form>
      </dialog>
    </main>
  );
}
