// SPDX-License-Identifier: MIT
import { VDeck } from "./types";
import { useService, useObservable } from "tessera";
import { DeckCard } from "./DeckCard";

// TESSERA-GAP V-27: không có phép nghiêng thẻ theo vị trí cuộn, nên bộ thẻ xếp thành một hàng ngang.
export function DeckRow() {
  const voyage = useService<VoyageService>();
  const deck = useObservable(voyage.deck);
  return (
    <Scroll className="deck">
      <View className="deck-row">
        {deck.map((d) => (
          <DeckCard key={d.k} name={d.name} text={d.text} photo={d.photo} dayText={d.dayText} hasDay={d.hasDay} day={d.day} />
        ))}
      </View>
    </Scroll>
  );
}
