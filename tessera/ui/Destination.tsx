// SPDX-License-Identifier: MIT
import { VPlaceView, VTextRow, VSightRow } from "./types";
import { useState, useEffect } from "react";
import { useService, useObservable, useRef, ScrollEvent } from "tessera";
import { StripPick } from "./StripPick";
import { WeatherChart } from "./WeatherChart";
import { PriceChart } from "./PriceChart";
import { CostTable } from "./CostTable";
import { Stages } from "./Stages";
import { DestMap } from "./DestMap";
import { Btn } from "./Btn";
import { Scene } from "./Scene";

export function Destination() {
  const voyage = useService<VoyageService>();
  const look = useObservable(voyage.place_look);
  const [scroll, setScroll] = useState(0.0);
  const v = useObservable(voyage.place);
  const fits = useObservable(voyage.fits);
  const sights = useObservable(voyage.sights);
  // Trang mới mở ở đầu, lùi lại thì đứng chỗ cũ, như trình duyệt.
  const visit = useObservable(voyage.visit);
  const scroller = useRef<View>(null);
  useEffect(() => {
    scroller.scrollTo(0.0, visit.y);
  }, [visit.n]);
  return (
    <Scroll ref={scroller} className={"scroll " + look} onScroll={(e: ScrollEvent) => { setScroll(e.offsetY < 700.0 ? e.offsetY : 700.0); voyage.page_scrolled(e.offsetY); }}>
      <Scene cls="scene scene-wide" back={v.back} front={v.front} title={v.title} tcls={v.tcls} scroll={scroll} depth={1} vt={"scene-" + v.id} />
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
            <StripPick strip={v.strip} month={v.month} onPick={(month: int) => voyage.set_month(month)} />
            <View className="legend small">
              <View className="legend-item"><View className="bar bar-best legend-bar" /><Text>đẹp nhất</Text></View>
              <View className="legend-item"><View className="bar bar-ok legend-bar" /><Text>đi được</Text></View>
              <View className="legend-item"><View className="bar bar-avoid legend-bar" /><Text>nên tránh</Text></View>
            </View>
            <Text className="h3">{v.weatherTitle}</Text>
            <WeatherChart />
            <Text className="small muted">Số trên và dưới mỗi cột là nhiệt độ ban ngày và ban đêm.</Text>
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
    </Scroll>
  );
}
