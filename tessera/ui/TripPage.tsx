// SPDX-License-Identifier: MIT
import { useEffect } from "react";
import { VTripView, VExpense, VPack } from "./types";
import { useService, useObservable, useRef, ScrollEvent } from "tessera";
import { Select } from "tessera-ui/Select";
import { TextField } from "tessera-ui/TextField";
import { PackRow } from "./PackRow";
import { AlertDialog } from "tessera-ui/AlertDialog";
import { Stages } from "./Stages";
import { Btn } from "./Btn";
import { Scene } from "./Scene";

export function TripPage() {
  const voyage = useService<VoyageService>();
  const look = useObservable(voyage.place_look);
  const v = useObservable(voyage.trip_view);
  const expenses = useObservable(voyage.expenses);
  const packs = useObservable(voyage.packs);
  const amount = useObservable(voyage.amount);
  // Trang mới mở ở đầu, lùi lại thì đứng chỗ cũ, như trình duyệt.
  const visit = useObservable(voyage.visit);
  const scroller = useRef<View>(null);
  useEffect(() => {
    scroller.scrollTo(0.0, visit.y);
  }, [visit.n]);
  return (
    <Scroll ref={scroller} className={"scroll " + look} onScroll={(e: ScrollEvent) => voyage.page_scrolled(e.offsetY)}>
      <View className="column">
      <Scene scroll={0.0} depth={0} cls="scene scene-slim" back={v.back} front={v.front} title={v.title} tcls={v.tcls} vt={v.vt} />
      <View className="page two">
        <View className="two-head">
          <Text className="kpi">{v.status}</Text>
          <Text className="h1">{v.name}</Text>
          <Text>{v.meta}</Text>
          <View className="row">
            <Btn label="Xem hành trình từng ngày" kind="plain" disabled={false} onPress={() => voyage.trip_journey()} />
            <Btn label="Sửa chuyến đi" kind="plain" disabled={false} onPress={() => voyage.edit_trip()} />
          </View>
        </View>
        <View className="two-main">
          <View className="section">
            <Text className="h2">Lịch từng ngày</Text>
            <Stages />
            {v.hasFree && <View className="timeline-row"><Text className="timeline-day">{v.freeTitle}</Text><View className="timeline-text"><Text className="h3">Ngày tự do</Text><Text>{v.freeText}</Text></View></View>}
            {v.isShort && <Text className="note note-warning">{v.shortText}</Text>}
          </View>
          <View className="section">
            <Text className="h2">Đồ mang theo</Text>
            <Text>{v.packedText}</Text>
            {packs.map((p) => <PackRow key={p.k} k={p.k} name={p.name} on={p.on} />)}
          </View>
          <View className="section">
            <Text className="h2">Cần làm trước</Text>
            <View className="fact"><Text className="fact-name">Thị thực</Text><Text className="fact-text">{v.visa}</Text></View>
            <View className="fact"><Text className="fact-name">Đặt trước</Text><Text className="fact-text">{v.book}</Text></View>
            <View className="fact"><Text className="fact-name">Tiền</Text><Text className="fact-text">{v.money}</Text></View>
          </View>
        </View>
        <View className="two-side summary">
          <Text className="h2">Tiền của chuyến đi</Text>
          <Text>{v.leftLabel}</Text>
          <Text className={v.over ? "kpi over" : "kpi"}>{v.leftValue}</Text>
          <View className="meter" role="progressbar" aria-label="Đã chi so với dự tính"><View className="meter-fill" style={{ width: `${v.pct}%` }} /></View>
          <Text>{v.spent}</Text>
          {expenses.map((e) => (
            <View key={e.id} className="expense">
              <Text className="expense-label">{e.label}</Text>
              <Text>{e.amount}</Text>
              <View role="button" tabIndex={0} aria-label={e.aria} className="link" onClick={() => voyage.remove_expense(e.id)}><Text>Xóa</Text></View>
            </View>
          ))}
          <View className="field field-wide">
            <Text className="strong" aria-hidden={true}>Chi cho việc gì</Text>
            <Select label="Chi cho việc gì" controlled={true} value={v.kind} options={["Vé và đi lại", "Chỗ ở", "Ăn uống", "Tham quan", "Khác"]} onChange={(kind: int) => voyage.set_kind(kind)} />
          </View>
          <TextField label="Số tiền (₫)" placeholder="350.000" controlled={true} value={amount} onChange={(text: string) => voyage.set_amount(text)} onSubmit={() => voyage.add_expense()} />
          {v.hasError && <Text className="note note-danger" role="alert">{v.error}</Text>}
          <Btn label="Thêm khoản chi" kind="primary" disabled={false} onPress={() => voyage.add_expense()} />
          <View role="button" tabIndex={0} aria-label="Xóa chuyến đi" className="link danger" onClick={() => voyage.ask_delete()}><Text>Xóa chuyến đi</Text></View>
        </View>
      </View>
      <AlertDialog open={v.confirm} title={v.deleteTitle} description="Lịch, khoản chi và danh sách đồ của chuyến này sẽ mất. Không lấy lại được." variant="danger" acknowledgeLabel="Xóa chuyến đi" cancelLabel="Giữ lại" onAcknowledge={() => voyage.delete_trip()} onCancel={() => voyage.cancel_delete()}>
        <View />
      </AlertDialog>
      </View>
    </Scroll>
  );
}
