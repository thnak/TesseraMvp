// SPDX-License-Identifier: MIT
// TESSERA-GAP V-35: mẫu danh sách lồng trong mẫu danh sách chưa sinh mã được, nên viết đủ 12 ô.
export function Strip({ s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, month }: { s1: string; s2: string; s3: string; s4: string; s5: string; s6: string; s7: string; s8: string; s9: string; s10: string; s11: string; s12: string; month: int }) {
  return (
    <View className="strip">
      <View className="strip-cell"><View className={s1} /><Text className={month === 1 ? "strip-label strip-now" : "strip-label"}>1</Text></View>
      <View className="strip-cell"><View className={s2} /><Text className={month === 2 ? "strip-label strip-now" : "strip-label"}>2</Text></View>
      <View className="strip-cell"><View className={s3} /><Text className={month === 3 ? "strip-label strip-now" : "strip-label"}>3</Text></View>
      <View className="strip-cell"><View className={s4} /><Text className={month === 4 ? "strip-label strip-now" : "strip-label"}>4</Text></View>
      <View className="strip-cell"><View className={s5} /><Text className={month === 5 ? "strip-label strip-now" : "strip-label"}>5</Text></View>
      <View className="strip-cell"><View className={s6} /><Text className={month === 6 ? "strip-label strip-now" : "strip-label"}>6</Text></View>
      <View className="strip-cell"><View className={s7} /><Text className={month === 7 ? "strip-label strip-now" : "strip-label"}>7</Text></View>
      <View className="strip-cell"><View className={s8} /><Text className={month === 8 ? "strip-label strip-now" : "strip-label"}>8</Text></View>
      <View className="strip-cell"><View className={s9} /><Text className={month === 9 ? "strip-label strip-now" : "strip-label"}>9</Text></View>
      <View className="strip-cell"><View className={s10} /><Text className={month === 10 ? "strip-label strip-now" : "strip-label"}>10</Text></View>
      <View className="strip-cell"><View className={s11} /><Text className={month === 11 ? "strip-label strip-now" : "strip-label"}>11</Text></View>
      <View className="strip-cell"><View className={s12} /><Text className={month === 12 ? "strip-label strip-now" : "strip-label"}>12</Text></View>
    </View>
  );
}
