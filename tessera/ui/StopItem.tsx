// SPDX-License-Identifier: MIT
import { useEffect, useRef } from "react";
import { useService, useObservable, useElementSize } from "tessera";
import { ModeIcon } from "./gen/ModeIcon";

export function StopItem({ on, isStart, hasStage, span, stageTitle, stageText, name, mode, meta, photo, k, air, room, seg }: {
  on: boolean; isStart: boolean; hasStage: boolean; span: string; stageTitle: string; stageText: string; name: string; mode: string; meta: string; photo: string; k: int; air: boolean; room: string; seg: string;
}) {
  const voyage = useService<VoyageService>();
  const route = useObservable(voyage.route);
  const row = useRef(null);
  const size = useElementSize(row);
  useEffect(() => {
    if (size.height > 0.0) voyage.stop_size(k, size.height);
  }, [size.height, k]);
  return (
    <View className={on ? "road-stop road-on" : "road-stop"} ref={row} style={{ minHeight: room }}>
      {seg !== "" && !air && <Path className="road-line road-base" d={seg} viewBox="0 0 200 1200" fill="none" stroke="currentColor" strokeWidth={18} />}
      {seg !== "" && air && <Path className="road-line road-air" d={seg} viewBox="0 0 200 1200" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeDasharray="0.1 10" />}
      {seg !== "" && !air && (route.at > k || (route.at === k && route.u > 0.002)) && <Path className="road-line road-done" d={seg} viewBox="0 0 200 1200" fill="none" stroke="currentColor" strokeWidth={18} pathLength={1} strokeDasharray={1} strokeDashoffset={route.at > k ? 0.0 : 1.0 - route.u} />}
      {seg !== "" && air && (route.at > k || (route.at === k && route.u > 0.002)) && <Path className="road-line road-done" d={seg} viewBox="0 0 200 1200" fill="none" stroke="currentColor" strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={route.at > k ? 0.0 : 1.0 - route.u} />}
      {seg !== "" && !air && <Path className="road-line road-dash" d={seg} viewBox="0 0 200 1200" fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="9 11" />}
      <View className={"road-node" + (k % 2 === 0 ? " road-stop-left" : "") + (k === 0 || k <= route.at ? " road-passed" : "")} />
      <View className="road-body">
        {isStart && <Text className="muted">Xuất phát</Text>}
        {hasStage && <Text className="road-day">{span}</Text>}
        {hasStage && <Text className="road-title">{stageTitle}</Text>}
        {hasStage && <Text>{stageText}</Text>}
        <View role="button" tabIndex={0} aria-label={name} className="road-place" onClick={() => voyage.select_leg(k)}>
          {!isStart && <ModeIcon mode={mode} />}
          <Text className={isStart ? "road-title" : "h4"}>{name}</Text>
        </View>
        {!isStart && <Text className="muted">{meta}</Text>}
        {photo !== "" && <img className="road-photo" src={photo} alt="" />}
      </View>
    </View>
  );
}
