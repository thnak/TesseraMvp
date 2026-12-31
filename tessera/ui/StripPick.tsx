// SPDX-License-Identifier: MIT
import { VCell } from "./types";

export function StripPick({ strip, month, onPick }: { strip: VCell[]; month: int; onPick: (month: int) => void }) {
  return (
    <View className="strip">
      {strip.map((c) => (
        <View key={c.k} role="button" tabIndex={0} aria-label={`Tháng ${c.k}`} aria-pressed={month === c.k} className="strip-cell strip-tap" onClick={() => onPick(c.k)}><View className={c.cls} /><Text className={month === c.k ? "strip-label strip-now" : "strip-label"}>{c.k}</Text></View>
      ))}
    </View>
  );
}
