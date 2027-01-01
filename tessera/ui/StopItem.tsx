// SPDX-License-Identifier: MIT
import { useEffect, useRef } from "react";
import { useService, useElementSize } from "tessera";
import { ModeIcon } from "./gen/ModeIcon";

export function StopItem({ on, isStart, hasStage, span, stageTitle, stageText, name, mode, meta, photo, k }: {
  on: boolean; isStart: boolean; hasStage: boolean; span: string; stageTitle: string; stageText: string; name: string; mode: string; meta: string; photo: string; k: int;
}) {
  const voyage = useService<VoyageService>();
  const row = useRef(null);
  const size = useElementSize(row);
  useEffect(() => {
    if (size.height > 0.0) voyage.stop_size(k, size.height);
  }, [size.height, k]);
  return (
    <View className={on ? "road-stop road-on" : "road-stop"} ref={row}>
      {isStart && <Text className="muted">Xuất phát</Text>}
      {hasStage && <Text className="road-day">{span}</Text>}
      {hasStage && <Text className="road-title">{stageTitle}</Text>}
      {hasStage && <Text>{stageText}</Text>}
      <View role="button" tabIndex={0} aria-label={name} className="road-place" onClick={() => voyage.select_leg(k)}>
        <ModeIcon mode={mode} />
        <Text className={isStart ? "road-title" : "h4"}>{name}</Text>
      </View>
      {!isStart && <Text className="muted">{meta}</Text>}
      {photo !== "" && <img className="road-photo" src={photo} alt="" />}
    </View>
  );
}
