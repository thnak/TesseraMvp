// SPDX-License-Identifier: MIT
import { VDeck } from "./types";
import { useService, useObservable, useState, useRef, useElementSize, ScrollEvent } from "tessera";
import { Fan } from "./Fan";

export function DeckRow() {
  const voyage = useService<VoyageService>();
  const deck = useObservable(voyage.deck);
  const strip = useRef<View>(null);
  const size = useElementSize(strip);
  const [x, setX] = useState(0.0);
  // Đệm hai đầu để thẻ đầu và thẻ cuối đứng được giữa hàng.
  const pad = size.width > 260.0 ? (size.width - 260.0) * 0.5 : 0.0;
  return (
    <Scroll ref={strip} axis="x" className="deck" onScroll={(e: ScrollEvent) => setX(e.offsetX)}>
      <View className="deck-row" style={{ paddingLeft: pad, paddingRight: pad }}>
        {deck.map((d) => (
          <Fan key={d.k} k={d.k} x={x} width={size.width}>
          <View className="deck-card">
            {d.photo !== "" && <img className="deck-photo" src={d.photo} alt="" />}
            {/* Điểm chưa có ảnh dùng hình vẽ của bản mẫu; chế độ tương phản cao ẩn mọi ảnh. */}
            {d.photo === "" && d.name === "Trung tâm văn hóa Anangu" && (
              <svg className="deck-photo" viewBox="0 12 260 176" aria-hidden>
                <path d="M30 48a18 18 0 1 0 36 0a18 18 0 1 0 -36 0" fill="var(--place-glow)" />
                <path d="M84 116Q100 74 134 72T214 84 246 116Z" fill="var(--place-title)" />
                <path d="M0 114h260v86h-260z" fill="var(--place-mid)" />
                <path d="M22 134Q60 92 112 116T226 104L240 122Q190 124 158 138T44 146Z" fill="var(--place-near)" />
                <path d="M44 146Q104 152 158 138T232 122V160Q190 158 158 166T44 170Z" fill="var(--place-glow)" />
                <path d="M70 150h5v24h-5zM112 148h5v22h-5zM156 140h5v28h-5zM198 132h5v30h-5zM5 172a13 13 0 1 0 26 0a13 13 0 1 0 -26 0M232 178a14 14 0 1 0 28 0a14 14 0 1 0 -28 0" fill="var(--place-ground)" />
              </svg>
            )}
            {d.photo === "" && d.name !== "Trung tâm văn hóa Anangu" && <View className="deck-photo deck-blank" />}
            <Text className="deck-name">{d.name}</Text>
            <Text>{d.text}</Text>
            <Text className="small muted">{d.dayText}</Text>
            {d.hasDay && <View role="button" tabIndex={0} aria-label={`Xem trên đường đi: ${d.name}`} className="link" onClick={() => voyage.select_day(d.day)}><Text>Xem trên đường đi</Text></View>}
          </View>
          </Fan>
        ))}
      </View>
    </Scroll>
  );
}
