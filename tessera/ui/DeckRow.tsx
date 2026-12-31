// SPDX-License-Identifier: MIT
import { VDeck } from "./types";
import { useService, useObservable } from "tessera";

// TESSERA-GAP V-27: không có phép nghiêng thẻ theo vị trí cuộn, nên bộ thẻ xếp thành một hàng ngang.
export function DeckRow() {
  const voyage = useService<VoyageService>();
  const deck = useObservable(voyage.deck);
  return (
    <Scroll className="deck">
      <View className="deck-row">
        {deck.map((d) => (
          <View key={d.k} className="deck-card">
            {d.photo !== "" && <img className="deck-photo" src={d.photo} alt="" />}
            {d.photo === "" && <View className="deck-photo deck-blank" />}
            <Text className="deck-name">{d.name}</Text>
            <Text>{d.text}</Text>
            <Text className="small muted">{d.dayText}</Text>
            {d.hasDay && <View role="button" tabIndex={0} aria-label={`Xem trên đường đi: ${d.name}`} className="link" onClick={() => voyage.select_day(d.day)}><Text>Xem trên đường đi</Text></View>}
          </View>
        ))}
      </View>
    </Scroll>
  );
}
