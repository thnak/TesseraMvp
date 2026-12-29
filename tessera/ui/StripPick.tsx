// SPDX-License-Identifier: MIT
export function StripPick({ s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, month, onPick }: { s1: string; s2: string; s3: string; s4: string; s5: string; s6: string; s7: string; s8: string; s9: string; s10: string; s11: string; s12: string; month: int; onPick: (month: int) => void }) {
  return (
    <View className="strip">
      <View role="button" tabIndex={0} aria-label="Tháng 1" aria-pressed={month === 1} className="strip-cell strip-tap" onClick={() => onPick(1)}><View className={s1} /><Text className={month === 1 ? "strip-label strip-now" : "strip-label"}>1</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 2" aria-pressed={month === 2} className="strip-cell strip-tap" onClick={() => onPick(2)}><View className={s2} /><Text className={month === 2 ? "strip-label strip-now" : "strip-label"}>2</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 3" aria-pressed={month === 3} className="strip-cell strip-tap" onClick={() => onPick(3)}><View className={s3} /><Text className={month === 3 ? "strip-label strip-now" : "strip-label"}>3</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 4" aria-pressed={month === 4} className="strip-cell strip-tap" onClick={() => onPick(4)}><View className={s4} /><Text className={month === 4 ? "strip-label strip-now" : "strip-label"}>4</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 5" aria-pressed={month === 5} className="strip-cell strip-tap" onClick={() => onPick(5)}><View className={s5} /><Text className={month === 5 ? "strip-label strip-now" : "strip-label"}>5</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 6" aria-pressed={month === 6} className="strip-cell strip-tap" onClick={() => onPick(6)}><View className={s6} /><Text className={month === 6 ? "strip-label strip-now" : "strip-label"}>6</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 7" aria-pressed={month === 7} className="strip-cell strip-tap" onClick={() => onPick(7)}><View className={s7} /><Text className={month === 7 ? "strip-label strip-now" : "strip-label"}>7</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 8" aria-pressed={month === 8} className="strip-cell strip-tap" onClick={() => onPick(8)}><View className={s8} /><Text className={month === 8 ? "strip-label strip-now" : "strip-label"}>8</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 9" aria-pressed={month === 9} className="strip-cell strip-tap" onClick={() => onPick(9)}><View className={s9} /><Text className={month === 9 ? "strip-label strip-now" : "strip-label"}>9</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 10" aria-pressed={month === 10} className="strip-cell strip-tap" onClick={() => onPick(10)}><View className={s10} /><Text className={month === 10 ? "strip-label strip-now" : "strip-label"}>10</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 11" aria-pressed={month === 11} className="strip-cell strip-tap" onClick={() => onPick(11)}><View className={s11} /><Text className={month === 11 ? "strip-label strip-now" : "strip-label"}>11</Text></View>
      <View role="button" tabIndex={0} aria-label="Tháng 12" aria-pressed={month === 12} className="strip-cell strip-tap" onClick={() => onPick(12)}><View className={s12} /><Text className={month === 12 ? "strip-label strip-now" : "strip-label"}>12</Text></View>
    </View>
  );
}
