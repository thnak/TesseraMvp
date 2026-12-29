// SPDX-License-Identifier: MIT
import { useService } from "tessera";

export function TripRowView({ id, name, range, status }: { id: int; name: string; range: string; status: string }) {
  const voyage = useService<VoyageService>();
  return (
    <View role="button" tabIndex={0} aria-label={name} className="trip-row" onClick={() => voyage.open_trip(id)}>
      <Text className="strong trip-col">{name}</Text>
      <Text className="trip-col">{range}</Text>
      <Text className="muted">{status}</Text>
    </View>
  );
}
