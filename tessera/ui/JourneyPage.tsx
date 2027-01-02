// SPDX-License-Identifier: MIT
import { VJourney, VDayTab } from "./types";
import { useEffect, useRef, useState } from "react";
import { useService, useObservable, useElementSize, useRef, useMediaQuery, ScrollEvent } from "tessera";
import { Btn } from "./Btn";
import { StopList } from "./StopList";
import { DeckRow } from "./DeckRow";
import { MapHaGiang } from "./gen/MapHaGiang";
import { MapSahara } from "./gen/MapSahara";
import { MapUluru } from "./gen/MapUluru";
import { MapIceland } from "./gen/MapIceland";
import { MapPatagonia } from "./gen/MapPatagonia";
import { MapBanff } from "./gen/MapBanff";

// Đường đi vẽ theo tay cuộn (V-26): service nhận vị trí cuộn, bề cao phần phía trên danh sách
// (đo bằng useElementSize) và bề cao từng điểm dừng (StopItem). Thanh chọn ngày và cột ảnh, bản đồ
// dính bằng position: sticky như bản mẫu; bề cao của chúng nằm trong journey.css.
import { Scene } from "./Scene";

export function JourneyPage() {
  const voyage = useService<VoyageService>();
  const look = useObservable(voyage.place_look);
  const [scroll, setScroll] = useState(0.0);
  const v = useObservable(voyage.journey_view);
  const tabs = useObservable(voyage.day_tabs);
  const route = useObservable(voyage.route);
  const jump = useObservable(voyage.jump);
  const page = useRef(null);
  const head = useRef(null);
  const above = useElementSize(head);
  const narrow = useMediaQuery("(max-width: 900px)");
  const mapBox = useRef(null);
  const mapSize = useElementSize(mapBox);
  useEffect(() => { voyage.map_size(mapSize.width, mapSize.height); }, [mapSize.width, mapSize.height]);
  useEffect(() => {
    if (jump.n > 0) page.scrollTo(0.0, jump.y);
  }, [jump.n]);
  // Trang mới mở ở đầu, lùi lại thì đứng chỗ cũ, như trình duyệt.
  const visit = useObservable(voyage.visit);
  useEffect(() => {
    page.scrollTo(0.0, visit.y);
  }, [visit.n]);
  return (
    <Scroll className={"scroll " + look} ref={page} onScroll={(e: ScrollEvent) => {
      setScroll(e.offsetY < 700.0 ? e.offsetY : 700.0);
      voyage.page_scrolled(e.offsetY);
      // Phía trên danh sách còn thanh chọn ngày (65, hẹp 77) và ở màn hình hẹp là bản đồ (210 + 16).
      voyage.road_scrolled(e.offsetY, e.viewportHeight, e.contentHeight, above.height + (narrow ? 303.0 : 65.0));
    }}>
      <View className="journey-head" ref={head}>
      <Scene cls="scene scene-banner" back={v.back} front={v.front} title={v.bigTitle} tcls={v.tcls} scroll={scroll} depth={2} vt={"scene-" + v.place} />
      <View className="page page-head">
        <Text className="h1">{v.title}</Text>
        <Text className="lead">{v.lead}</Text>
        <Text className="h2">Đừng bỏ lỡ</Text>
        <DeckRow />
        <Text className="h2">Đường đi từng ngày</Text>
      </View>
      </View>
      <View className="page page-tail">
        <View className="tour-section">
        <View className="road-bar">
          <View className="choices">
            {tabs.map((t) => <View key={t.k} role="button" tabIndex={0} aria-label={t.label} aria-current={t.on ? "step" : "false"} className={t.on ? "choice choice-on" : "choice"} onClick={() => voyage.select_stage(t.k)}><Text>{t.label}</Text></View>)}
          </View>
          <Text className="strong">{route.time}</Text>
          <View className="row road-row">
            <Btn label="Chặng trước" kind="plain" disabled={false} onPress={() => voyage.prev_leg()} />
            <Btn label="Chặng sau" kind="plain" disabled={false} onPress={() => voyage.next_leg()} />
          </View>
        </View>
        <View className="tour">
          <StopList />
          <View className="tour-view">
            {v.photo !== "" && (
              <View className="stop-photo">
                <img className="stop-image" src={v.photo} alt="" />
                <Text className="stop-name">{v.photoName}</Text>
                <Text className="small muted">{v.photoCredit}</Text>
              </View>
            )}
            <View className="tour-map" ref={mapBox}>
            {v.place === "ha-giang" && <MapHaGiang leg={v.leg} part={route.part} x={route.x} y={route.y} sheetX={route.sheetX} sheetY={route.sheetY} sheetW={route.sheetW} sheetH={route.sheetH} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            {v.place === "sahara" && <MapSahara leg={v.leg} part={route.part} x={route.x} y={route.y} sheetX={route.sheetX} sheetY={route.sheetY} sheetW={route.sheetW} sheetH={route.sheetH} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            {v.place === "uluru" && <MapUluru leg={v.leg} part={route.part} x={route.x} y={route.y} sheetX={route.sheetX} sheetY={route.sheetY} sheetW={route.sheetW} sheetH={route.sheetH} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            {v.place === "iceland" && <MapIceland leg={v.leg} part={route.part} x={route.x} y={route.y} sheetX={route.sheetX} sheetY={route.sheetY} sheetW={route.sheetW} sheetH={route.sheetH} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            {v.place === "patagonia" && <MapPatagonia leg={v.leg} part={route.part} x={route.x} y={route.y} sheetX={route.sheetX} sheetY={route.sheetY} sheetW={route.sheetW} sheetH={route.sheetH} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            {v.place === "banff" && <MapBanff leg={v.leg} part={route.part} x={route.x} y={route.y} sheetX={route.sheetX} sheetY={route.sheetY} sheetW={route.sheetW} sheetH={route.sheetH} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            </View>
          </View>
        </View>
        </View>
        {v.isShort && <Text className="note note-warning">{v.note}</Text>}
        <Text className="small muted">Giờ, quãng đường và độ cao là số gần đúng. Bản đồ vẽ đường bộ thật khi có dữ liệu, còn chặng bay, đi thuyền và một số đường mòn là nét nối.</Text>
        <View className="row">
          {v.hasTrip && <Btn label="Về chuyến đi" kind="primary" disabled={false} onPress={() => voyage.open_trip(v.tripId)} />}
          {!v.hasTrip && <Btn label="Lên chuyến đi này" kind="primary" disabled={false} onPress={() => voyage.plan(v.place)} />}
          {!v.hasTrip && <Btn label="Xem chi phí và mùa" kind="plain" disabled={false} onPress={() => voyage.open(v.place)} />}
        </View>
      </View>
    </Scroll>
  );
}
