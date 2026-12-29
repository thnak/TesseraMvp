// SPDX-License-Identifier: MIT
import { useService } from "tessera";

// TESSERA-GAP V-35: mẫu danh sách lồng trong mẫu danh sách chưa sinh mã được, nên viết đủ 12 ô.
export function YearRow({ id, name, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, month }: { id: string; name: string; s1: string; s2: string; s3: string; s4: string; s5: string; s6: string; s7: string; s8: string; s9: string; s10: string; s11: string; s12: string; month: int }) {
  const voyage = useService<VoyageService>();
  return (
    <View className="cal-row">
      <View role="button" tabIndex={0} aria-label={name} className="cal-name" onClick={() => voyage.open(id)}><Text>{name}</Text></View>
      <View className={month === 1 ? "cal-cell cal-col" : "cal-cell"}><View className={s1} /></View>
      <View className={month === 2 ? "cal-cell cal-col" : "cal-cell"}><View className={s2} /></View>
      <View className={month === 3 ? "cal-cell cal-col" : "cal-cell"}><View className={s3} /></View>
      <View className={month === 4 ? "cal-cell cal-col" : "cal-cell"}><View className={s4} /></View>
      <View className={month === 5 ? "cal-cell cal-col" : "cal-cell"}><View className={s5} /></View>
      <View className={month === 6 ? "cal-cell cal-col" : "cal-cell"}><View className={s6} /></View>
      <View className={month === 7 ? "cal-cell cal-col" : "cal-cell"}><View className={s7} /></View>
      <View className={month === 8 ? "cal-cell cal-col" : "cal-cell"}><View className={s8} /></View>
      <View className={month === 9 ? "cal-cell cal-col" : "cal-cell"}><View className={s9} /></View>
      <View className={month === 10 ? "cal-cell cal-col" : "cal-cell"}><View className={s10} /></View>
      <View className={month === 11 ? "cal-cell cal-col" : "cal-cell"}><View className={s11} /></View>
      <View className={month === 12 ? "cal-cell cal-col" : "cal-cell"}><View className={s12} /></View>
    </View>
  );
}
