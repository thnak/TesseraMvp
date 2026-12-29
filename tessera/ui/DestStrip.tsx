// SPDX-License-Identifier: MIT
import { useService, useObservable } from "tessera";
import { VPlaceView } from "./types";

// TESSERA-GAP V-33: đọc observable ngay trong thành phần này, không nhận qua prop.
export function DestStrip() {
  const voyage = useService<VoyageService>();
  const v = useObservable(voyage.place);
  return (
    <View className="strip">
      <View role="button" tabIndex={0} aria-label="Tháng 1" aria-pressed={v.month === 1} className="strip-cell strip-tap" onClick={() => voyage.set_month(1)}><View className={v.s1} /><Text className={v.month === 1 ? "strip-label strip-now" : "strip-label"}>1</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 2" aria-pressed={v.month === 2} className="strip-cell strip-tap" onClick={() => voyage.set_month(2)}><View className={v.s2} /><Text className={v.month === 2 ? "strip-label strip-now" : "strip-label"}>2</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 3" aria-pressed={v.month === 3} className="strip-cell strip-tap" onClick={() => voyage.set_month(3)}><View className={v.s3} /><Text className={v.month === 3 ? "strip-label strip-now" : "strip-label"}>3</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 4" aria-pressed={v.month === 4} className="strip-cell strip-tap" onClick={() => voyage.set_month(4)}><View className={v.s4} /><Text className={v.month === 4 ? "strip-label strip-now" : "strip-label"}>4</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 5" aria-pressed={v.month === 5} className="strip-cell strip-tap" onClick={() => voyage.set_month(5)}><View className={v.s5} /><Text className={v.month === 5 ? "strip-label strip-now" : "strip-label"}>5</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 6" aria-pressed={v.month === 6} className="strip-cell strip-tap" onClick={() => voyage.set_month(6)}><View className={v.s6} /><Text className={v.month === 6 ? "strip-label strip-now" : "strip-label"}>6</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 7" aria-pressed={v.month === 7} className="strip-cell strip-tap" onClick={() => voyage.set_month(7)}><View className={v.s7} /><Text className={v.month === 7 ? "strip-label strip-now" : "strip-label"}>7</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 8" aria-pressed={v.month === 8} className="strip-cell strip-tap" onClick={() => voyage.set_month(8)}><View className={v.s8} /><Text className={v.month === 8 ? "strip-label strip-now" : "strip-label"}>8</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 9" aria-pressed={v.month === 9} className="strip-cell strip-tap" onClick={() => voyage.set_month(9)}><View className={v.s9} /><Text className={v.month === 9 ? "strip-label strip-now" : "strip-label"}>9</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 10" aria-pressed={v.month === 10} className="strip-cell strip-tap" onClick={() => voyage.set_month(10)}><View className={v.s10} /><Text className={v.month === 10 ? "strip-label strip-now" : "strip-label"}>10</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 11" aria-pressed={v.month === 11} className="strip-cell strip-tap" onClick={() => voyage.set_month(11)}><View className={v.s11} /><Text className={v.month === 11 ? "strip-label strip-now" : "strip-label"}>11</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 12" aria-pressed={v.month === 12} className="strip-cell strip-tap" onClick={() => voyage.set_month(12)}><View className={v.s12} /><Text className={v.month === 12 ? "strip-label strip-now" : "strip-label"}>12</Text></View>
    </View>
  );
}
