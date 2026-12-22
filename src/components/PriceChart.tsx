// SPDX-License-Identifier: MIT

import { baseCost, type Home } from "../data/cost";
import type { Place } from "../data/places";
import { SEASON_NAME } from "./Season";

type Props = { place: Place; month: number; home: Home; onPick: (month: number) => void };

export function PriceChart({ place, month, home, onPick }: Props) {
  const totals = place.season.map((_, i) => baseCost(place, i + 1, home));
  const max = Math.max(...totals);
  return (
    <div className="scroll-x">
      <div className="price">
        {totals.map((total, i) => {
          const millions = (total / 1000).toLocaleString("vi-VN", { maximumFractionDigits: max < 20000 ? 1 : 0 });
          return (
            <button key={i} aria-pressed={i + 1 === month} aria-label={`Tháng ${i + 1}, ${millions} triệu đồng, ${SEASON_NAME[place.season[i]]}`} onClick={() => onPick(i + 1)}>
              <span className="price-value">{millions}</span>
              <span className={`price-bar strip-${place.season[i]}`} style={{ height: `${(total / max) * 120}px` }} />
              <span className={i + 1 === month ? "strip-label strip-now" : "strip-label"}>{i + 1}</span>
            </button>
          );
        })}
      </div>
      <p className="small muted">Triệu đồng mỗi người, theo tháng. Màu cột là mùa: vàng đậm đẹp nhất, vàng nhạt đi được, xám nên tránh.</p>
    </div>
  );
}
