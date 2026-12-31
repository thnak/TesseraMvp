// SPDX-License-Identifier: MIT
import { VCell } from "./types";

export function Strip({ strip, month }: { strip: VCell[]; month: int }) {
  return (
    <View className="strip">
      {strip.map((c) => (
        <View key={c.k} className="strip-cell"><View className={c.cls} /><Text className={month === c.k ? "strip-label strip-now" : "strip-label"}>{c.k}</Text></View>
      ))}
    </View>
  );
}
