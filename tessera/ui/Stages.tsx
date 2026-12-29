// SPDX-License-Identifier: MIT
import { VStageRow } from "./types";
import { useService, useObservable } from "tessera";

export function Stages() {
  const voyage = useService<VoyageService>();
  const rows = useObservable(voyage.stages);
  return (
    <View className="timeline">
      {rows.map((s) => (
        <View key={s.k} className={s.now ? "timeline-row timeline-now" : "timeline-row"}>
          <Text className="timeline-day">{s.day}</Text>
          <View className="timeline-text"><Text className="h3">{s.title}</Text><Text>{s.text}</Text></View>
        </View>
      ))}
    </View>
  );
}
