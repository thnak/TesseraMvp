// SPDX-License-Identifier: MIT
import { useService } from "tessera";

// TESSERA-GAP V-36: trong mẫu danh sách, <img src> không nhận trường của bản ghi, nên thẻ là một thành
// phần riêng nhận prop vô hướng.
export function DeckCard({ name, text, photo, dayText, hasDay, day }: { name: string; text: string; photo: string; dayText: string; hasDay: boolean; day: int }) {
  const voyage = useService<VoyageService>();
  return (
    <View className="deck-card">
      {photo !== "" && <img className="deck-photo" src={photo} alt="" />}
      {photo === "" && <View className="deck-photo deck-blank" />}
      <Text className="deck-name">{name}</Text>
      <Text>{text}</Text>
      <Text className="small muted">{dayText}</Text>
      {hasDay && <View role="button" tabIndex={0} aria-label={`Xem trên đường đi: ${name}`} className="link" onClick={() => voyage.select_day(day)}><Text>Xem trên đường đi</Text></View>}
    </View>
  );
}
