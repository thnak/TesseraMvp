// SPDX-License-Identifier: MIT
import { VTripsView } from "./types";
import { useService, useObservable } from "tessera";
import { TripList } from "./TripList";
import { Btn } from "./Btn";

// TESSERA-GAP V-33: thành phần cháu trong trang mở sau không nhận prop lấy từ observable, nên cảnh viết
// thẳng vào trang thay vì dùng <Scene>.
export function Trips() {
  const voyage = useService<VoyageService>();
  const v = useObservable(voyage.trips_view);
  return (
    <Scroll className="scroll">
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
            <View className="trip-next-scene">      <View className={v.look} aria-hidden={true}>
        {v.back !== "" && <img className="scene-layer" src={v.back} alt="" />}
        <Text className={v.tcls}>{v.title}</Text>
        {v.front !== "" && <img className="scene-layer" src={v.front} alt="" />}
      </View></View>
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
