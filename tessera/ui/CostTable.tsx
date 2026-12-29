// SPDX-License-Identifier: MIT
import { VCostRow } from "./types";
import { useService, useObservable } from "tessera";

export function CostTable() {
  const voyage = useService<VoyageService>();
  const rows = useObservable(voyage.cost_rows);
  return (
    <View className="cost">
      {rows.map((r) => (
        <View key={r.k} className="cost-row">
          <View className="cost-what"><Text>{r.name}</Text><Text className="small muted">{r.note}</Text></View>
          <Text className="cost-value">{r.value}</Text>
        </View>
      ))}
    </View>
  );
}
