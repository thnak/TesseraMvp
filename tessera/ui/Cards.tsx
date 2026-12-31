// SPDX-License-Identifier: MIT
import { VCard } from "./types";
import { useService, useObservable } from "tessera";
import { PlaceCard } from "./PlaceCard";

export function Cards() {
  const voyage = useService<VoyageService>();
  const cards = useObservable(voyage.cards);
  return (
    <View className="cards">
      {cards.map((c) => (
        <PlaceCard key={c.k} look={c.look} back={c.back} front={c.front} title={c.title} tcls={c.tcls} name={c.name} verdict={c.verdict} vcls={c.vcls} reason={c.reason} price={c.price} travel={c.travel} month={c.month} strip={c.strip} id={c.id} />
      ))}
    </View>
  );
}
