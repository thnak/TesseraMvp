// SPDX-License-Identifier: MIT
import { VJourney, VDayTab } from "./types";
import { useService, useObservable } from "tessera";
import { Btn } from "./Btn";
import { StopList } from "./StopList";
import { DeckRow } from "./DeckRow";
import { MapHaGiang } from "./gen/MapHaGiang";
import { MapSahara } from "./gen/MapSahara";
import { MapUluru } from "./gen/MapUluru";
import { MapIceland } from "./gen/MapIceland";
import { MapPatagonia } from "./gen/MapPatagonia";
import { MapBanff } from "./gen/MapBanff";

// TESSERA-GAP V-26: không có sự kiện cuộn hay chiều cao phần tử cho TSX, nên đường đi không vẽ
// theo tay cuộn. Người dùng chọn điểm dừng, ngày hoặc ghim; ảnh và bản đồ đổi theo lựa chọn đó.
// TESSERA-GAP V-33: thành phần cháu trong trang mở sau không nhận prop lấy từ observable, nên cảnh viết
// thẳng vào trang thay vì dùng <Scene>.
export function JourneyPage() {
  const voyage = useService<VoyageService>();
  const v = useObservable(voyage.journey_view);
  const tabs = useObservable(voyage.day_tabs);
  return (
    <Scroll className="scroll">
      <View className="column">
      <View className="scene scene-banner" aria-hidden={true}>
        {v.back !== "" && <img className="scene-layer" src={v.back} alt="" />}
        <Text className={v.tcls}>{v.bigTitle}</Text>
        {v.front !== "" && <img className="scene-layer" src={v.front} alt="" />}
      </View>
      <View className="page">
        <Text className="h1">{v.title}</Text>
        <Text className="lead">{v.lead}</Text>
        <Text className="h2">Đừng bỏ lỡ</Text>
        <DeckRow />
        <Text className="h2">Đường đi từng ngày</Text>
        <View className="road-bar">
          <View className="choices">
            {tabs.map((t) => <View key={t.k} role="button" tabIndex={0} aria-label={t.label} aria-current={t.on ? "step" : "false"} className={t.on ? "choice choice-on" : "choice"} onClick={() => voyage.select_stage(t.k)}><Text>{t.label}</Text></View>)}
          </View>
          <Text className="strong">{v.time}</Text>
          <View className="row">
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
                <Text className="strong">{v.photoName}</Text>
                <Text className="small muted">{v.photoCredit}</Text>
              </View>
            )}
            {v.place === "ha-giang" && <MapHaGiang leg={v.leg} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            {v.place === "sahara" && <MapSahara leg={v.leg} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            {v.place === "uluru" && <MapUluru leg={v.leg} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            {v.place === "iceland" && <MapIceland leg={v.leg} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            {v.place === "patagonia" && <MapPatagonia leg={v.leg} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
            {v.place === "banff" && <MapBanff leg={v.leg} dark={v.dark} photos={v.photos} onStop={(stop: int) => voyage.select_leg(stop)} />}
          </View>
        </View>
        {v.isShort && <Text className="note note-warning">{v.note}</Text>}
        <Text className="small muted">Giờ, quãng đường và độ cao là số gần đúng. Bản đồ vẽ đường bộ thật khi có dữ liệu, còn chặng bay, đi thuyền và một số đường mòn là nét nối.</Text>
        <View className="row">
          {v.hasTrip && <Btn label="Về chuyến đi" kind="primary" disabled={false} onPress={() => voyage.go("/trips")} />}
          {!v.hasTrip && <Btn label="Lên chuyến đi này" kind="primary" disabled={false} onPress={() => voyage.plan(v.place)} />}
          {!v.hasTrip && <Btn label="Xem chi phí và mùa" kind="plain" disabled={false} onPress={() => voyage.open(v.place)} />}
        </View>
      </View>
      </View>
    </Scroll>
  );
}
