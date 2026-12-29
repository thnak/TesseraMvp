// SPDX-License-Identifier: MIT
import { VMapInfo } from "./types";
import { useService, useObservable } from "tessera";
import { WorldMap } from "./gen/WorldMap";

export function DestMap() {
  const voyage = useService<VoyageService>();
  const map = useObservable(voyage.dest_map);
  return (
    <WorldMap showHaGiang={map.showHaGiang} tipHaGiang={map.tipHaGiang} clsHaGiang={map.clsHaGiang} showSahara={map.showSahara} tipSahara={map.tipSahara} clsSahara={map.clsSahara} showUluru={map.showUluru} tipUluru={map.tipUluru} clsUluru={map.clsUluru} showIceland={map.showIceland} tipIceland={map.tipIceland} clsIceland={map.clsIceland} showPatagonia={map.showPatagonia} tipPatagonia={map.tipPatagonia} clsPatagonia={map.clsPatagonia} showBanff={map.showBanff} tipBanff={map.tipBanff} clsBanff={map.clsBanff} selected={map.selected} saigon={map.saigon} zoom={map.zoom}
      onSelect={(index: int) => voyage.map_select(index)} onZoomIn={() => voyage.map_zoom(1)} onZoomOut={() => voyage.map_zoom(-1)} />
  );
}
