// SPDX-License-Identifier: MIT

import { useParams } from "react-router-dom";
import { CostTable } from "../components/CostTable";
import { PriceChart } from "../components/PriceChart";
import { Scene } from "../components/Scene";
import { SeasonLegend, SeasonStrip, Verdict } from "../components/Season";
import { degrees, WeatherChart } from "../components/WeatherChart";
import { WorldMap } from "../components/WorldMap";
import { costOf, HOMES, priceAdvice, vnd } from "../data/cost";
import { findPlace, fullName } from "../data/places";
import { useGo } from "../navigation";
import { useStore } from "../store";
import { NotFound } from "./NotFound";

export function Destination() {
  const place = findPlace(useParams().id);
  const { month, home, look, set } = useStore();
  const go = useGo();
  if (!place) return <NotFound />;

  const season = place.season[month - 1];
  const cost = costOf(place, { month, days: place.days, level: 1, home });
  const pick = (m: number) => set({ month: m });
  const f = place.facts;

  return (
    <main className={`themed place-${place.id}-${look}`}>
      <Scene place={place} size="wide" shared />
      <div className="page two">
        <header>
          <h1>{fullName(place)}</h1>
          <p className="lead">{place.about}</p>
        </header>
        <div className="stack">
          <section>
            <h2>Nơi này hợp với bạn nếu</h2>
            <ul className="ticks">{place.fits.map((x) => <li key={x}>{x}</li>)}</ul>
            <p><strong>Nên chọn nơi khác nếu:</strong> {place.notFits}</p>
          </section>

          <section>
            <h2>Khi nào nên đi</h2>
            <Verdict season={season} month={month} />
            <p className="lead">{place.reason[season]}</p>
            <SeasonStrip season={place.season} month={month} onPick={pick} />
            <SeasonLegend />
            <h3>Tháng {month}: ban ngày {degrees(place.high[month - 1])}, ban đêm {degrees(place.low[month - 1])}, {place.wet[month - 1]} ngày có mưa</h3>
            <WeatherChart place={place} month={month} />
            <p className="lead">{place.weatherNote}</p>
          </section>

          <section>
            <h2>Hết bao nhiêu</h2>
            <p>Ước tính cho một người, {place.days} ngày, đi trong tháng {month} từ {HOMES[home].name}.</p>
            <CostTable cost={cost} place={place} days={place.days} />
            <h3>{priceAdvice(place, month, home)}</h3>
            <PriceChart place={place} month={month} home={home} onPick={pick} />
          </section>

          <section>
            <h2>{place.days} ngày đi những đâu</h2>
            <ol className="timeline">
              {place.plan.map((s) => (
                <li key={s.from}>
                  <span className="timeline-day">{s.from === s.to ? `Ngày ${s.from}` : `Ngày ${s.from} đến ${s.to}`}</span>
                  <div><h3>{s.title}</h3><p>{s.text}</p></div>
                </li>
              ))}
            </ol>
            <button className="button" onClick={() => go(`/destinations/${place.id}/journey`)}>Xem hành trình từng ngày</button>
          </section>

          <section>
            <h2>Đừng bỏ lỡ</h2>
            <dl className="sights">{place.sights.map((s) => <div key={s.name}><dt>{s.name}</dt><dd>{s.text}</dd></div>)}</dl>
          </section>

          <section>
            <h2>Đi bằng cách nào</h2>
            <p className="lead">Từ {HOMES[home].name}: {home === "saigon" && place.id === "ha-giang" ? "bay ra Hà Nội khoảng 2 giờ, rồi " : ""}{place.travel}.</p>
            <WorldMap places={[place]} selected={place.id} />
          </section>

          <section>
            <h2>Cần biết trước khi đi</h2>
            <dl className="facts">
              <div><dt>Thị thực</dt><dd>{f.visa}</dd></div>
              <div><dt>Giờ địa phương</dt><dd>{f.time}</dd></div>
              <div><dt>Tiền</dt><dd>{f.money}</dd></div>
              <div><dt>Ngôn ngữ</dt><dd>{f.language}</dd></div>
              <div><dt>Đặt trước</dt><dd>{f.book}</dd></div>
              <div><dt>Mang theo</dt><dd>{place.pack.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join("; ")}</dd></div>
            </dl>
            <p className="small muted">Quy định thị thực có thể thay đổi. Hãy hỏi đại sứ quán trước khi mua vé.</p>
          </section>
        </div>

        <aside className="summary">
          <p>Tháng {month}, một người</p>
          <p className="kpi">{vnd(cost.total)}</p>
          <p>{place.days} ngày, đã gồm đi lại, chỗ ở, ăn uống và vé tham quan.</p>
          <button className="button primary" onClick={() => go(`/plan/${place.id}`)}>Lên chuyến đi này</button>
          <p className="small muted">Giá ước tính để bạn dự trù. Voyage là bản demo, không bán vé.</p>
        </aside>
      </div>
    </main>
  );
}
