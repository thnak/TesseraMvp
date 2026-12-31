// SPDX-License-Identifier: MIT
import { VCell } from "./types";
import { useService } from "tessera";

export function YearRow({ id, name, strip, month }: { id: string; name: string; strip: VCell[]; month: int }) {
  const voyage = useService<VoyageService>();
  return (
    <View className="cal-row">
      <View role="button" tabIndex={0} aria-label={name} className="cal-name" onClick={() => voyage.open(id)}><Text>{name}</Text></View>
      {strip.map((c) => (
        <View key={c.k} className={month === c.k ? "cal-cell cal-col" : "cal-cell"}><View className={c.cls} /></View>
      ))}
    </View>
  );
}
