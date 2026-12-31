// SPDX-License-Identifier: MIT
import { VSettingsView, VChip } from "./types";
import { useService, useObservable } from "tessera";
import { AlertDialog } from "tessera-ui/AlertDialog";
import { Choice } from "./Choice";
import { Btn } from "./Btn";

export function Settings() {
  const voyage = useService<VoyageService>();
  const v = useObservable(voyage.settings);
  const schemes = useObservable(voyage.schemes);
  const homes = useObservable(voyage.homes);
  return (
    <Scroll className="scroll">
      <View className="page">
        <Text className="h1">Cài đặt</Text>
        <View className="section">
          <Text className="h2">Giao diện</Text>
          <View className="choices">
            {schemes.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_scheme(o.k)} />)}
          </View>
          <Text>Bản tối chuyển cảnh của từng nơi sang ban đêm.</Text>
        </View>
        <View className="section">
          <Text className="h2">Bạn thường xuất phát từ</Text>
          <View className="choices">
            {homes.map((o) => <Choice key={o.k} label={o.label} note={o.note} on={o.on} onPick={() => voyage.set_default_home(o.k)} />)}
          </View>
          <Text>Dùng để tính tiền đi lại và vẽ đường bay.</Text>
        </View>
        <View className="section">
          <Text className="h2">Dữ liệu trên máy này</Text>
          <Text className="lead">{v.data}</Text>
          <Btn label="Xóa hết và làm lại từ đầu" kind="plain" disabled={false} onPress={() => voyage.ask_reset()} />
        </View>
        <View className="section">
          <Text className="h2">Về Voyage</Text>
          <Btn label="Số liệu lấy từ đâu và giấy phép" kind="plain" disabled={false} onPress={() => voyage.go("/about")} />
        </View>
      </View>
      <AlertDialog open={v.confirm} title="Xóa hết dữ liệu?" description="Mọi chuyến đi và lựa chọn của bạn sẽ mất. Không lấy lại được." variant="danger" acknowledgeLabel="Xóa hết" cancelLabel="Giữ lại" onAcknowledge={() => voyage.reset_all()} onCancel={() => voyage.cancel_reset()}>
        <View />
      </AlertDialog>
    </Scroll>
  );
}
