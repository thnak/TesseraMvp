// SPDX-License-Identifier: MIT
import { VCell } from "./types";
import { useService } from "tessera";
import { Scene } from "./Scene";
import { Strip } from "./Strip";

export function PlaceCard({ look, back, front, title, tcls, id, name, verdict, vcls, reason, price, travel, month, strip }: {
  look: string; back: string; front: string; title: string; tcls: string; id: string; name: string; verdict: string; vcls: string; reason: string; price: string; travel: string; month: int; strip: VCell[];
}) {
  const voyage = useService<VoyageService>();
  return (
    <View role="button" tabIndex={0} aria-label={name} className="place-card" onClick={() => voyage.open(id)}>
      <Scene scroll={0.0} depth={0} cls={look} back={back} front={front} title={title} tcls={tcls} vt={"scene-" + id} />
      <Text className="h3">{name}</Text>
      <Text className={vcls}>{verdict}</Text>
      <Text>{reason}</Text>
      <Strip strip={strip} month={month} />
      <Text className="strong">{price}</Text>
      <Text className="muted">{travel}</Text>
    </View>
  );
}
