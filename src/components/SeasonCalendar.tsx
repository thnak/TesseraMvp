// SPDX-License-Identifier: MIT

import { PLACES } from "../data/places";
import { useGo } from "../navigation";
import { SEASON_NAME } from "./Season";

/** Bảng sáu nơi theo 12 tháng, để người chưa chốt ngày thấy cả năm. */
export function SeasonCalendar({ month, onPick }: { month: number; onPick: (month: number) => void }) {
  const go = useGo();
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  return (
    <div className="scroll-x">
      <table className="calendar">
        <thead>
          <tr>
            <th scope="col"><span className="hidden">Nơi đến</span></th>
            {months.map((m) => <th key={m} scope="col"><button className={m === month ? "calendar-month calendar-now" : "calendar-month"} aria-label={`Chọn tháng ${m}`} aria-pressed={m === month} onClick={() => onPick(m)}>{m}</button></th>)}
          </tr>
        </thead>
        <tbody>
          {PLACES.map((p) => (
            <tr key={p.id}>
              <th scope="row"><button className="link" onClick={() => go(`/destinations/${p.id}`)}>{p.name}</button></th>
              {p.season.map((s, i) => <td key={i} className={i + 1 === month ? "calendar-col" : undefined}><i className={`strip-bar strip-${s}`}><span className="hidden">{SEASON_NAME[s]}</span></i></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
