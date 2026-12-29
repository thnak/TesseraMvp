// SPDX-License-Identifier: MIT
import { VPriceCol } from "./types";
import { useService, useObservable } from "tessera";

export function PriceChart() {
  const voyage = useService<VoyageService>();
  const cols = useObservable(voyage.price_cols);
  return (
    <View className="price">
      {cols.map((c) => (
        <View key={c.k} role="button" tabIndex={0} aria-label={c.value} className="price-col" onClick={() => voyage.set_month(c.k)}>
          <Text className="price-value">{c.value}</Text>
          <View className={c.cls} style={{ height: c.h }} />
          <Text className={c.lcls}>{c.k}</Text>
        </View>
      ))}
    </View>
  );
}
