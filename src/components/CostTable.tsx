// SPDX-License-Identifier: MIT

import { vnd, type costOf } from "../data/cost";
import type { Place } from "../data/places";

type Props = { cost: ReturnType<typeof costOf>; place: Place; days: number; people?: number };

export function CostTable({ cost, place, days, people = 1 }: Props) {
  const rows = [
    ["Đi lại khứ hồi", place.travel, cost.transport],
    ["Chỗ ở", `${days - 1} đêm, phòng đôi chia hai`, cost.lodging],
    ["Ăn uống", `${days} ngày`, cost.food],
    ["Đi lại tại chỗ và vé tham quan", place.localNote, cost.local],
  ] as const;
  return (
    <table className="cost">
      <tbody>
        {rows.map(([name, note, value]) => <tr key={name}><th scope="row">{name}<span className="small muted sentence">{note}</span></th><td>{vnd(value * people)}</td></tr>)}
      </tbody>
      <tfoot><tr><th scope="row">Tổng{people > 1 && ` cho ${people} người`}</th><td>{vnd(cost.total * people)}</td></tr></tfoot>
    </table>
  );
}
