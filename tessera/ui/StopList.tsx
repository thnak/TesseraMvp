// SPDX-License-Identifier: MIT
import { VStopRow } from "./types";
import { useService, useObservable } from "tessera";
import { StopItem } from "./StopItem";

export function StopList() {
  const voyage = useService<VoyageService>();
  const stops = useObservable(voyage.stops);
  return (
    <View className="road">
      {stops.map((s) => (
        <StopItem key={s.k} on={s.on} isStart={s.isStart} hasStage={s.hasStage} span={s.span} stageTitle={s.stageTitle} stageText={s.stageText} name={s.name} mode={s.mode} meta={s.meta} photo={s.photo} k={s.k} />
      ))}
    </View>
  );
}
