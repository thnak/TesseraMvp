// SPDX-License-Identifier: MIT
import { VMapInfo, VCard } from "./types";
import { useService, useObservable } from "tessera";
import { WorldMap } from "./gen/WorldMap";
import { PlaceCard } from "./PlaceCard";

export function ExploreMap() {
  const voyage = useService<VoyageService>();
  const map = useObservable(voyage.map_info);
  const picked = useObservable(voyage.selected_card);
  return (
    <View className="map-split">
      <View className="map-cell">
      <WorldMap showHaGiang={map.showHaGiang} tipHaGiang={map.tipHaGiang} clsHaGiang={map.clsHaGiang} showSahara={map.showSahara} tipSahara={map.tipSahara} clsSahara={map.clsSahara} showUluru={map.showUluru} tipUluru={map.tipUluru} clsUluru={map.clsUluru} showIceland={map.showIceland} tipIceland={map.tipIceland} clsIceland={map.clsIceland} showPatagonia={map.showPatagonia} tipPatagonia={map.tipPatagonia} clsPatagonia={map.clsPatagonia} showBanff={map.showBanff} tipBanff={map.tipBanff} clsBanff={map.clsBanff} selected={map.selected} saigon={map.saigon} zoom={map.zoom}
        onSelect={(index: int) => voyage.map_select(index)} onZoomIn={() => voyage.map_zoom(1)} onZoomOut={() => voyage.map_zoom(-1)} />
      </View>
      <View className="map-side">
        {picked.map((c) => (
          <PlaceCard key={c.k} look={c.look} back={c.back} front={c.front} title={c.title} tcls={c.tcls} name={c.name} verdict={c.verdict} vcls={c.vcls} reason={c.reason} price={c.price} travel={c.travel} month={c.month} strip={c.strip} id={c.id} />
        ))}
      </View>
    </View>
  );
}
