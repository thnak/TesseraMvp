// SPDX-License-Identifier: MIT
import { VTripRow } from "./types";
import { useService, useObservable } from "tessera";
import { TripRowView } from "./TripRowView";

export function TripList({ past }: { past: boolean }) {
  const voyage = useService<VoyageService>();
  const later = useObservable(voyage.later);
  const gone = useObservable(voyage.past);
  return (
    <View className="trip-list">
      {!past && <View>{later.map((t) => <TripRowView key={t.id} name={t.name} range={t.range} status={t.status} id={t.id} />)}</View>}
      {past && <View>{gone.map((t) => <TripRowView key={t.id} name={t.name} range={t.range} status={t.status} id={t.id} />)}</View>}
    </View>
  );
}
