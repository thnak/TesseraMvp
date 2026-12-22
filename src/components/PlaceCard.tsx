// SPDX-License-Identifier: MIT

import { baseCost, short } from "../data/cost";
import { fullName, type Place } from "../data/places";
import { useGo } from "../navigation";
import { useStore } from "../store";
import { Scene } from "./Scene";
import { SeasonStrip, Verdict } from "./Season";

export function PlaceCard({ place }: { place: Place }) {
  const { month, home } = useStore();
  const go = useGo();
  const season = place.season[month - 1];
  const href = `#/destinations/${place.id}`;
  return (
    <a className="card" href={href} onClick={(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); go(href.slice(1)); }}>
      <Scene place={place} size="card" shared />
      <h3>{fullName(place)}</h3>
      <Verdict season={season} month={month} />
      <p>{place.reason[season]}</p>
      <SeasonStrip season={place.season} month={month} />
      <p><strong>Khoảng {short(baseCost(place, month, home))}</strong> mỗi người, {place.days} ngày</p>
      <p className="muted sentence">{place.travel}</p>
    </a>
  );
}
