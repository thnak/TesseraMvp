// SPDX-License-Identifier: MIT
import { useService, useObservable } from "tessera";
import { NavItem } from "./NavItem";

export function Nav() {
  const voyage = useService<VoyageService>();
  const page = useObservable(voyage.page);
  const trips = useObservable(voyage.trips_label);
  const inTrips = useObservable(voyage.in_trips);
  return (
    <View className="nav" viewTransitionName="nav" role="navigation" aria-label="Chính">
      <View role="button" tabIndex={0} aria-label="Voyage" className="brand" onClick={() => voyage.go("/")}>
        <Text>Voyage</Text>
      </View>
      <NavItem label="Khám phá" on={page === "explore"} onPick={() => voyage.go("/")} />
      <NavItem label={trips} on={inTrips} onPick={() => voyage.go("/trips")} />
      <NavItem label="Cài đặt" on={page === "settings" || page === "about"} onPick={() => voyage.go("/settings")} />
    </View>
  );
}
