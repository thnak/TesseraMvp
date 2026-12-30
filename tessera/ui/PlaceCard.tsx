// SPDX-License-Identifier: MIT
import { useService } from "tessera";
import { Scene } from "./Scene";
import { Strip } from "./Strip";

export function PlaceCard({ look, back, front, title, tcls, id, name, verdict, vcls, reason, price, travel, month, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12 }: {
  look: string; back: string; front: string; title: string; tcls: string; id: string; name: string; verdict: string; vcls: string; reason: string; price: string; travel: string; month: int; s1: string; s2: string; s3: string; s4: string; s5: string; s6: string; s7: string; s8: string; s9: string; s10: string; s11: string; s12: string;
}) {
  const voyage = useService<VoyageService>();
  return (
    <View role="button" tabIndex={0} aria-label={name} className="place-card" onClick={() => voyage.open(id)}>
      <Scene cls={look} back={back} front={front} title={title} tcls={tcls} vt={"scene-" + id} />
      <Text className="h3">{name}</Text>
      <Text className={vcls}>{verdict}</Text>
      <Text>{reason}</Text>
      <Strip s1={s1} s2={s2} s3={s3} s4={s4} s5={s5} s6={s6} s7={s7} s8={s8} s9={s9} s10={s10} s11={s11} s12={s12} month={month} />
      <Text className="strong">{price}</Text>
      <Text className="muted">{travel}</Text>
    </View>
  );
}
