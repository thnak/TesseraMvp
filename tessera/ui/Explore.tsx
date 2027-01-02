// SPDX-License-Identifier: MIT
import { useEffect } from "react";
import { VExploreInfo, VChip, VCalRow } from "./types";
import { useService, useObservable, useRef, ScrollEvent } from "tessera";
import { Choice } from "./Choice";
import { Btn } from "./Btn";
import { Cards } from "./Cards";
import { ExploreMap } from "./ExploreMap";
import { YearRow } from "./YearRow";

export function Explore() {
  const voyage = useService<VoyageService>();
  const v = useObservable(voyage.explore);
  const months = useObservable(voyage.months);
  const budgets = useObservable(voyage.budgets);
  const styles = useObservable(voyage.styles);
  const views = useObservable(voyage.views);
  const calendar = useObservable(voyage.calendar);
  // Trang mới mở ở đầu, lùi lại thì đứng chỗ cũ, như trình duyệt.
  const visit = useObservable(voyage.visit);
  const scroller = useRef<View>(null);
  useEffect(() => {
    scroller.scrollTo(0.0, visit.y);
  }, [visit.n]);
  return (
    <Scroll ref={scroller} className="scroll" onScroll={(e: ScrollEvent) => voyage.page_scrolled(e.offsetY)}>
      <View className="page">
        <Text className="hero">Đi đâu, khi nào, hết bao nhiêu?</Text>
        <Text className="lead">{v.lead}</Text>
        <View className="ask">
          <Text className="strong">Bạn đi tháng mấy?</Text>
          <View className="choices" role="radiogroup" aria-label="Bạn đi tháng mấy?" focusGroup="both">
            {months.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_month(o.k)} />)}
          </View>
          <Text className="strong">Chi tối đa mỗi người</Text>
          <View className="choices" role="radiogroup" aria-label="Chi tối đa mỗi người" focusGroup="both">
            {budgets.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_budget(o.k)} />)}
          </View>
          <Text className="strong">Bạn thích gì?</Text>
          <View className="choices" role="radiogroup" aria-label="Bạn thích gì?" focusGroup="both">
            {styles.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_style(o.k)} />)}
          </View>
        </View>
        <View className="section-head">
          <View className="stack-tight">
            <Text className="h2">{v.heading}</Text>
            <Text role="status">{v.summary}</Text>
          </View>
          <View className="choices" role="radiogroup" aria-label="Cách xem" focusGroup="both">
            {views.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_view(o.k)} />)}
          </View>
        </View>
        {v.empty && (
          <View className="empty">
            <Text>{v.emptyText}</Text>
            <Btn label={v.relax} kind="primary" disabled={false} onPress={() => voyage.relax_budget()} />
          </View>
        )}
        {v.listView && <Cards />}
        {!v.listView && !v.empty && <ExploreMap />}
        <View className="section-head">
          <View className="stack-tight">
            <Text className="h2">Cả năm nên đi đâu</Text>
            <Text>Chưa chốt ngày? Bấm vào một tháng để xem gợi ý cho tháng đó.</Text>
          </View>
          <View className="legend">
            <View className="legend-item"><View className="bar bar-best" /><Text>đẹp nhất</Text></View>
            <View className="legend-item"><View className="bar bar-ok" /><Text>đi được</Text></View>
            <View className="legend-item"><View className="bar bar-avoid" /><Text>nên tránh</Text></View>
          </View>
        </View>
        <View className="calendar">
          <View className="cal-row">
            <View className="cal-name" />
            {months.map((o) => (
              <View key={o.k} role="button" tabIndex={0} aria-label={o.label} aria-pressed={o.on} className={o.on ? "cal-month cal-now" : "cal-month"} onClick={() => voyage.set_month(o.k)}><Text>{o.label}</Text></View>
            ))}
          </View>
          {calendar.map((c) => (
            <YearRow key={c.k} name={c.name} strip={c.strip} month={c.month} id={c.id} />
          ))}
        </View>
      </View>
    </Scroll>
  );
}
