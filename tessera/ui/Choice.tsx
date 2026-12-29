// SPDX-License-Identifier: MIT
import { useService } from "tessera";

// TESSERA-GAP V-30: callback của thành phần con trong .map không được đọc trường của bản ghi (lỗi sinh mã),
// nên thành phần con nhận khóa vô hướng và tự gọi service.
export function Choice({ label, note, on, group, k }: { label: string; note: string; on: boolean; group: string; k: int }) {
  const voyage = useService<VoyageService>();
  return (
    <View role="radio" tabIndex={0} aria-label={label} aria-checked={on} className={on ? "choice choice-on" : "choice"} onClick={() => {
      if (group === "month") voyage.set_month(k);
      if (group === "budget") voyage.set_budget(k);
      if (group === "style") voyage.set_style(k);
      if (group === "view") voyage.set_view(k);
      if (group === "level") voyage.set_level(k);
      if (group === "home") voyage.set_home(k);
      if (group === "default-home") voyage.set_default_home(k);
      if (group === "scheme") voyage.set_scheme(k);
    }}>
      <Text>{label}</Text>
      {note !== "" && <Text className="choice-note">{note}</Text>}
    </View>
  );
}
