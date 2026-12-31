// SPDX-License-Identifier: MIT
import { VExploreInfo, VChip, VCalRow } from "./types";
import { useService, useObservable } from "tessera";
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
  return (
    <Scroll className="scroll">
      <View className="page">
        <Text className="hero">Đi đâu, khi nào, hết bao nhiêu?</Text>
        <Text className="lead">{v.lead}</Text>
        <View className="ask">
          <Text className="strong">Bạn đi tháng mấy?</Text>
          <View className="choices">
            {months.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_month(o.k)} />)}
          </View>
          <Text className="strong">Chi tối đa mỗi người</Text>
          <View className="choices">
            {budgets.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_budget(o.k)} />)}
          </View>
          <Text className="strong">Bạn thích gì?</Text>
          <View className="choices">
            {styles.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_style(o.k)} />)}
          </View>
        </View>
        <View className="section-head">
          <View className="stack-tight">
            <Text className="h2">{v.heading}</Text>
            <Text role="status">{v.summary}</Text>
          </View>
          <View className="choices">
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
            <YearRow key={c.k} name={c.name} s1={c.s1} s2={c.s2} s3={c.s3} s4={c.s4} s5={c.s5} s6={c.s6} s7={c.s7} s8={c.s8} s9={c.s9} s10={c.s10} s11={c.s11} s12={c.s12} month={c.month} id={c.id} />
          ))}
        </View>
      </View>
    </Scroll>
  );
}
