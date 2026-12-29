// SPDX-License-Identifier: MIT
import { VPlaceView, VTextRow, VSightRow } from "./types";
import { useService, useObservable } from "tessera";
import { DestStrip } from "./DestStrip";
import { WeatherChart } from "./WeatherChart";
import { PriceChart } from "./PriceChart";
import { CostTable } from "./CostTable";
import { Stages } from "./Stages";
import { DestMap } from "./DestMap";
import { Btn } from "./Btn";

// TESSERA-GAP V-33: thành phần cháu trong trang mở sau không nhận prop lấy từ observable, nên cảnh viết
// thẳng vào trang thay vì dùng <Scene>.
export function Destination() {
  const voyage = useService<VoyageService>();
  const v = useObservable(voyage.place);
  const fits = useObservable(voyage.fits);
  const sights = useObservable(voyage.sights);
  return (
    <Scroll className="scroll">
      <View className="column">
      <View className="scene scene-wide" aria-hidden={true}>
        {v.back !== "" && <img className="scene-layer" src={v.back} alt="" />}
        <Text className={v.tcls}>{v.title}</Text>
        {v.front !== "" && <img className="scene-layer" src={v.front} alt="" />}
      </View>
      <View className="page two">
        <View className="two-head">
          <Text className="h1">{v.name}</Text>
          <Text className="lead">{v.about}</Text>
        </View>
        <View className="two-main">
          <View className="section">
            <Text className="h2">Nơi này hợp với bạn nếu</Text>
            {fits.map((f) => <Text key={f.k} className="tick">{f.text}</Text>)}
            <Text>{v.notFits}</Text>
          </View>
          <View className="section">
            <Text className="h2">Khi nào nên đi</Text>
            <Text className={v.vcls}>{v.verdict}</Text>
            <Text className="lead">{v.reason}</Text>
            <DestStrip />
            <Text className="h3">{v.weatherTitle}</Text>
            <WeatherChart />
            <Text className="small muted">Số trên và dưới mỗi cột là nhiệt độ ban ngày và ban đêm, hàng cuối là số ngày mưa.</Text>
            <Text className="lead">{v.weatherNote}</Text>
          </View>
          <View className="section">
            <Text className="h2">Hết bao nhiêu</Text>
            <Text>{v.costIntro}</Text>
            <CostTable />
            <Text className="h3">{v.advice}</Text>
            <PriceChart />
            <Text className="small muted">Triệu đồng mỗi người, theo tháng. Màu cột là mùa: vàng đậm đẹp nhất, vàng nhạt đi được, xám nên tránh.</Text>
          </View>
          <View className="section">
            <Text className="h2">{v.planTitle}</Text>
            <Stages />
            <Btn label="Xem hành trình từng ngày" kind="plain" disabled={false} onPress={() => voyage.journey(v.id)} />
          </View>
          <View className="section">
            <Text className="h2">Đừng bỏ lỡ</Text>
            <View className="sights">
              {sights.map((s) => <View key={s.k} className="sight"><Text className="strong">{s.name}</Text><Text>{s.text}</Text></View>)}
            </View>
          </View>
          <View className="section">
            <Text className="h2">Đi bằng cách nào</Text>
            <Text className="lead">{v.travelLine}</Text>
            <DestMap />
          </View>
          <View className="section">
            <Text className="h2">Cần biết trước khi đi</Text>
            <View className="fact"><Text className="fact-name">Thị thực</Text><Text className="fact-text">{v.visa}</Text></View>
            <View className="fact"><Text className="fact-name">Giờ địa phương</Text><Text className="fact-text">{v.time}</Text></View>
            <View className="fact"><Text className="fact-name">Tiền</Text><Text className="fact-text">{v.money}</Text></View>
            <View className="fact"><Text className="fact-name">Ngôn ngữ</Text><Text className="fact-text">{v.language}</Text></View>
            <View className="fact"><Text className="fact-name">Đặt trước</Text><Text className="fact-text">{v.book}</Text></View>
            <View className="fact"><Text className="fact-name">Mang theo</Text><Text className="fact-text">{v.pack}</Text></View>
            <Text className="small muted">Quy định thị thực có thể thay đổi. Hãy hỏi đại sứ quán trước khi mua vé.</Text>
          </View>
        </View>
        <View className="two-side summary">
          <Text>{v.summaryMonth}</Text>
          <Text className="kpi">{v.total}</Text>
          <Text>{v.summaryText}</Text>
          <Btn label="Lên chuyến đi này" kind="primary" disabled={false} onPress={() => voyage.plan(v.id)} />
          <Text className="small muted">Giá ước tính để bạn dự trù. Voyage là bản demo, không bán vé.</Text>
        </View>
      </View>
      </View>
    </Scroll>
  );
}
