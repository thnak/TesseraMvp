// SPDX-License-Identifier: MIT
import { VWeather } from "./types";
import { useService, useObservable } from "tessera";

export function WeatherChart() {
  const voyage = useService<VoyageService>();
  const cols = useObservable(voyage.weather);
  return (
    <View className="weather">
      <View className="weather-heads">
        <Text>Tháng</Text>
        <Text className="weather-head-temp">Ngày, đêm</Text>
        <Text className="weather-wet">Ngày mưa</Text>
      </View>
      {cols.map((w) => (
        <View key={w.k} className={w.cls}>
          <Text className={w.lcls}>{w.k}</Text>
          <View className="weather-plot">
            <View className="weather-gap" style={{ height: w.top }} />
            <Text>{w.hi}</Text>
            <View className="weather-bar" style={{ height: w.h }} />
            <Text>{w.lo}</Text>
          </View>
          <Text className="weather-wet">{w.wet}</Text>
        </View>
      ))}
    </View>
  );
}
