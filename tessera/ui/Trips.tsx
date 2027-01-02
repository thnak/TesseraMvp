// SPDX-License-Identifier: MIT
import { useEffect } from "react";
import { VTripsView } from "./types";
import { useService, useObservable, useRef, ScrollEvent } from "tessera";
import { TripList } from "./TripList";
import { Btn } from "./Btn";
import { Scene } from "./Scene";

export function Trips() {
  const voyage = useService<VoyageService>();
  const v = useObservable(voyage.trips_view);
  // Trang mới mở ở đầu, lùi lại thì đứng chỗ cũ, như trình duyệt.
  const visit = useObservable(voyage.visit);
  const scroller = useRef<View>(null);
  useEffect(() => {
    scroller.scrollTo(0.0, visit.y);
  }, [visit.n]);
  return (
    <Scroll ref={scroller} className="scroll" onScroll={(e: ScrollEvent) => voyage.page_scrolled(e.offsetY)}>
      <View className="page">
        <Text className="h1">Chuyến đi của tôi</Text>
        {v.empty && (
          <View className="empty">
            <Text>Bạn chưa lưu chuyến nào. Hãy chọn một nơi để bắt đầu.</Text>
            <Btn label="Tìm nơi phù hợp" kind="primary" disabled={false} onPress={() => voyage.go("/")} />
          </View>
        )}
        {v.hasNext && <Text className="h2">Chuyến gần nhất</Text>}
        {v.hasNext && (
          <View role="button" tabIndex={0} aria-label={v.name} className="trip-next" onClick={() => voyage.open_trip(v.nextId)}>
            <View className="trip-next-scene"><Scene scroll={0.0} depth={0} cls={v.look} back={v.back} front={v.front} title={v.title} tcls={v.tcls} vt={v.vt} /></View>
            <View className="trip-next-text">
              <Text className="kpi">{v.status}</Text>
              <Text className="strong">{v.name}</Text>
              <Text>{v.line}</Text>
              <Text>{v.budget}</Text>
            </View>
          </View>
        )}
        {v.hasLater && <Text className="h2">Sau đó</Text>}
        {v.hasLater && <TripList past={false} />}
        {v.hasPast && <Text className="h2">Đã đi</Text>}
        {v.hasPast && <TripList past={true} />}
      </View>
    </Scroll>
  );
}
