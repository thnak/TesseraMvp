// SPDX-License-Identifier: MIT

import { useState } from "react";
import { Choices } from "../components/Choices";
import { PlaceCard } from "../components/PlaceCard";
import { SeasonLegend } from "../components/Season";
import { SeasonCalendar } from "../components/SeasonCalendar";
import { WorldMap } from "../components/WorldMap";
import { baseCost, HOMES, short } from "../data/cost";
import { PLACES, STYLES, type Season } from "../data/places";
import { NO_LIMIT, useStore } from "../store";

const RANK: Record<Season, number> = { best: 0, ok: 1, avoid: 2 };
const BUDGETS = [10_000, 60_000, 90_000];

export function Explore() {
  const { month, budget, style, home, set } = useStore();
  const [view, setView] = useState<"list" | "map">("list");
  const [picked, setPicked] = useState<string>();
  const price = (id: string) => baseCost(PLACES.find((p) => p.id === id)!, month, home);

  const liked = PLACES.filter((p) => style === "any" || p.styles.includes(style));
  const found = liked
    .filter((p) => price(p.id) <= budget)
    .sort((a, b) => RANK[a.season[month - 1]] - RANK[b.season[month - 1]] || price(a.id) - price(b.id));
  const best = found.filter((p) => p.season[month - 1] === "best").length;
  const cheapest = [...liked].sort((a, b) => price(a.id) - price(b.id))[0];
  const selected = found.find((p) => p.id === picked) ?? found[0];
  const limit = budget === NO_LIMIT ? "" : `, dưới ${short(budget)} mỗi người`;

  return (
    <main className="page">
      <h1 className="hero">Đi đâu, khi nào, hết bao nhiêu?</h1>
      <p className="lead">Chọn tháng và số tiền bạn có. Voyage chỉ ra nơi đang vào mùa đẹp và chi phí ước tính cho cả chuyến, tính từ {HOMES[home].name}.</p>

      <section className="ask" aria-label="Điều kiện của bạn">
        <Choices label="Bạn đi tháng mấy?" value={month} onChange={(m) => set({ month: m })} options={Array.from({ length: 12 }, (_, i) => ({ value: i + 1, name: String(i + 1) }))} />
        <Choices label="Chi tối đa mỗi người" value={budget} onChange={(b) => set({ budget: b })} options={[...BUDGETS.map((b) => ({ value: b, name: short(b) })), { value: NO_LIMIT, name: "Bao nhiêu cũng được" }]} />
        <Choices label="Bạn thích gì?" value={style} onChange={(s) => set({ style: s })} options={[{ value: "any" as const, name: "Gì cũng được" }, ...STYLES.map((s) => ({ value: s.id, name: s.name }))]} />
      </section>

      <section>
        <div className="section-head">
          <div>
            <h2>Đi tháng {month}{limit}</h2>
            <p aria-live="polite">{found.length === 0 ? "Chưa có nơi nào phù hợp." : best > 0 ? `${best} nơi đang vào mùa đẹp nhất, xếp trước.` : "Tháng này chưa nơi nào vào mùa đẹp nhất. Xem lịch cả năm bên dưới để đổi tháng."}</p>
          </div>
          <Choices label="Cách xem" hideLabel value={view} onChange={setView} options={[{ value: "list", name: "Danh sách" }, { value: "map", name: "Bản đồ" }]} />
        </div>

        {found.length === 0 && (
          <div className="empty">
            <p>Rẻ nhất trong tháng {month} là {cheapest.name}, khoảng {short(price(cheapest.id))} mỗi người.</p>
            <button className="button primary" onClick={() => set({ budget: BUDGETS.find((b) => b >= price(cheapest.id)) ?? NO_LIMIT })}>Nới số tiền để xem {cheapest.name}</button>
          </div>
        )}
        {view === "list" && <div className="cards">{found.map((p) => <PlaceCard key={p.id} place={p} />)}</div>}
        {view === "map" && selected && (
          <div className="map-split">
            <WorldMap places={found} selected={selected.id} onSelect={setPicked} />
            <PlaceCard key={selected.id} place={selected} />
          </div>
        )}
      </section>

      <section>
        <div className="section-head"><div><h2>Cả năm nên đi đâu</h2><p>Chưa chốt ngày? Bấm vào một tháng để xem gợi ý cho tháng đó.</p></div><SeasonLegend /></div>
        <SeasonCalendar month={month} onPick={(m) => set({ month: m })} />
      </section>
    </main>
  );
}
