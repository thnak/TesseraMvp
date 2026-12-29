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
        <PlaceCard key={c.k} look={c.look} back={c.back} front={c.front} title={c.title} tcls={c.tcls} name={c.name} verdict={c.verdict} vcls={c.vcls} reason={c.reason} price={c.price} travel={c.travel} month={c.month} s1={c.s1} s2={c.s2} s3={c.s3} s4={c.s4} s5={c.s5} s6={c.s6} s7={c.s7} s8={c.s8} s9={c.s9} s10={c.s10} s11={c.s11} s12={c.s12} id={c.id} />
      ))}
    </View>
  );
}
