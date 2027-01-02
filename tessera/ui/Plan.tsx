// SPDX-License-Identifier: MIT
import { useEffect } from "react";
import { VPlanView, VChip } from "./types";
import { useService, useObservable, useRef, ScrollEvent } from "tessera";
import { DatePicker } from "tessera-ui/DatePicker";
import { Choice } from "./Choice";
import { CostTable } from "./CostTable";
import { CountStepper } from "./CountStepper";
import { Btn } from "./Btn";
import { Scene } from "./Scene";

export function Plan() {
  const voyage = useService<VoyageService>();
  const look = useObservable(voyage.place_look);
  const v = useObservable(voyage.plan_view);
  const levels = useObservable(voyage.levels);
  const homes = useObservable(voyage.homes);
  // Trang mới mở ở đầu, lùi lại thì đứng chỗ cũ, như trình duyệt.
  const visit = useObservable(voyage.visit);
  const scroller = useRef<View>(null);
  useEffect(() => {
    scroller.scrollTo(0.0, visit.y);
  }, [visit.n]);
  return (
    <Scroll ref={scroller} className={"scroll " + look} onScroll={(e: ScrollEvent) => voyage.page_scrolled(e.offsetY)}>
      <Scene scroll={0.0} depth={0} cls="scene scene-slim" back={v.back} front={v.front} title={v.tname} tcls={v.tcls} vt={v.vt} />
      <View className="page two">
        <View className="two-head">
          <Text className="h1">{v.title}</Text>
          <Text className="lead">{v.lead}</Text>
        </View>
        <View className="two-main">
          <View className="section">
            <Text className="h2">Khi nào và mấy người</Text>
            <View className="field">
            <Text className="strong" aria-hidden={true}>Ngày đi</Text>
            <DatePicker label="Ngày đi" dayFirst={true} weekdays={["CN", "T2", "T3", "T4", "T5", "T6", "T7"]} monthNames={["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"]} controlled={true} value={v.date} today={v.today} onChange={(date: int) => voyage.set_date(date)}
              weekdays={["CN", "T2", "T3", "T4", "T5", "T6", "T7"]}
              monthNames={["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"]} />
            </View>
            {v.valid && (
              <View className={v.noteCls}>
                <Text className={v.vcls}>{v.verdict}</Text>
                <Text>{v.reason}</Text>
              </View>
            )}
            {!v.valid && <Text className="note note-danger" role="alert">{v.invalid}</Text>}
            <CountStepper label="Đi mấy ngày" text={v.daysText} atMin={v.daysMin} atMax={v.daysMax} onStep={(step: int) => voyage.change_days(step)} />
            <Text>{v.suggest}</Text>
            <CountStepper label="Đi mấy người" text={v.peopleText} atMin={v.peopleMin} atMax={v.peopleMax} onStep={(step: int) => voyage.change_people(step)} />
          </View>
          <View className="section">
            <Text className="h2">Chỗ ở</Text>
            <View className="choices" role="radiogroup" aria-label="Chỗ ở" focusGroup="both">
              {levels.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_level(o.k)} />)}
            </View>
          </View>
          <View className="section">
            <Text className="h2">Đi từ đâu</Text>
            <View className="choices" role="radiogroup" aria-label="Đi từ đâu" focusGroup="both">
              {homes.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_home(o.k)} />)}
            </View>
          </View>
          <View className="section">
            <Text className="h2">{v.costTitle}</Text>
            <CostTable />
          </View>
        </View>
        <View className="two-side summary">
          <Text>{v.summary}</Text>
          <Text className="kpi">{v.total}</Text>
          <Text>{v.perPerson}</Text>
          {v.valid && <Text>{v.dates}</Text>}
          {v.hasBefore && <Text>{v.before}</Text>}
          <Btn label={v.save} kind="primary" disabled={!v.valid} onPress={() => voyage.save_trip()} />
          {v.editing && <Btn label="Bỏ thay đổi" kind="plain" disabled={false} onPress={() => voyage.discard_edit()} />}
          <Text className="small muted">Voyage là bản demo. Lưu chuyến đi không mất tiền và không đặt vé.</Text>
        </View>
      </View>
    </Scroll>
  );
}
