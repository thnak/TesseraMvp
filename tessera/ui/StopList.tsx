// SPDX-License-Identifier: MIT
import { VStopRow } from "./types";
import { useEffect } from "react";
import { useService, useObservable, useMediaQuery } from "tessera";
import { StopItem } from "./StopItem";
import { ModeIcon } from "./gen/ModeIcon";

// Đường đi uốn từ trên xuống (WindingRoad của bản mẫu): mỗi điểm dừng vẽ đoạn đường đi từ nó tới điểm kế.
export function StopList() {
  const voyage = useService<VoyageService>();
  const stops = useObservable(voyage.stops);
  const route = useObservable(voyage.route);
  const narrow = useMediaQuery("(max-width: 900px)");
  useEffect(() => { voyage.road_layout(narrow); }, [narrow]);
  return (
    <View className="road">
      {stops.map((s) => (
        <StopItem key={s.k} on={s.on} isStart={s.isStart} hasStage={s.hasStage} span={s.span} stageTitle={s.stageTitle} stageText={s.stageText} name={s.name} mode={s.mode} meta={s.meta} photo={s.photo} k={s.k} air={s.air} room={s.room} seg={s.seg} />
      ))}
      {route.walkY !== "0px" && (
        <View className="road-traveller" style={{ left: route.walkX, top: route.walkY }}>
          <ModeIcon mode={route.mode} />
        </View>
      )}
    </View>
  );
}
