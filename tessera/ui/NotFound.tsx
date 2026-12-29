// SPDX-License-Identifier: MIT
import { useService, useObservable } from "tessera";
import { Btn } from "./Btn";

export function NotFound() {
  const voyage = useService<VoyageService>();
  return (
    <View className="page">
      <Text className="h1">Không tìm thấy trang này</Text>
      <Btn label="Về Khám phá" kind="primary" disabled={false} onPress={() => voyage.go("/")} />
    </View>
  );
}
