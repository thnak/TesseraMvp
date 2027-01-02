// SPDX-License-Identifier: MIT
import { useEffect } from "react";
import { VDeck } from "./types";
import { useService, useObservable, useState, useRef, useElementSize, useReducedMotion, ScrollEvent, PointerEvent, ClickEvent } from "tessera";
import { Fan } from "./Fan";
import { Btn } from "./Btn";

export function DeckRow() {
  const voyage = useService<VoyageService>();
  const deck = useObservable(voyage.deck);
  const journey = useObservable(voyage.journey_view);
  const still = useReducedMotion();
  const strip = useRef<View>(null);
  const size = useElementSize(strip);
  const [x, setX] = useState(0.0);
  // Giữ chuột trên thẻ rồi kéo để cuộn hàng; cảm ứng và bút đã được engine cuộn và hít sẵn.
  const [held, setHeld] = useState(false);
  const [fromX, setFromX] = useState(0.0);
  const [fromScroll, setFromScroll] = useState(0.0);
  const [travel, setTravel] = useState(0.0);
  const [shown, setShown] = useState("");
  // Khoảng cách giữa hai thẻ: 272 trừ phần đè 34, hoặc cách 12 khi giảm chuyển động.
  const pitch = still ? 284.0 : 238.0;
  // Mở ra với thẻ thứ hai ở giữa để bộ bài xòe về cả hai phía.
  useEffect(() => {
    if (size.width > 0.0 && shown !== journey.place) {
      strip.scrollTo(pitch, 0.0);
      setShown(journey.place);
    }
  }, [size.width, journey.place, shown, still]);
  // Cuộn trượt chỉ bật sau lần căn đầu và tắt trong lúc kéo.
  const dragging = held && travel >= 6.0;
  // Thẻ đang gần giữa hàng nhất.
  const near = float(toInt(x / pitch + 0.5));
  return (
    <View className="deck-box">
      <Scroll
        ref={strip}
        axis="x"
        className={shown !== "" && !dragging ? "deck deck-glide" : "deck"}
        aria-label="Các điểm không nên bỏ lỡ"
        onScroll={(e: ScrollEvent) => setX(e.offsetX)}
        onPointerDown={(e: PointerEvent) => { setHeld(e.pointerType === "mouse" && e.button === 0); setFromX(e.x); setFromScroll(x); setTravel(0.0); }}
        onPointerUp={() => {
          if (dragging) {
            strip.scrollTo(near * pitch, 0.0);
          }
          setHeld(false);
        }}
        onPointerCancel={() => setHeld(false)}
        onPointerMove={(e: PointerEvent) => {
          if (held) {
            strip.scrollTo(fromScroll + fromX - e.x, 0.0);
            setTravel(Math.max(travel, Math.max(e.x - fromX, fromX - e.x)));
          }
        }}
      >
        <View className="deck-row">
          <View className="deck-end" />
          {deck.map((d) => (
            <View key={d.k} className={d.k === 0 ? "deck-slot deck-first" : "deck-slot"} style={{ zIndex: 100 - toInt((float(d.k) * pitch < x ? x - float(d.k) * pitch : float(d.k) * pitch - x) / 50.0) }} onClick={() => { if (travel < 6.0) strip.scrollTo(float(d.k) * pitch, 0.0); }}>
            <Fan k={d.k} x={x} width={size.width}>
              <View className="deck-card">
                {d.hasDay && <View className="deck-index"><Text>Ngày</Text><Text className="deck-day">{`${d.day}`}</Text></View>}
                {!d.hasDay && <View className="deck-index"><Text>Ngoài lịch</Text></View>}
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
                <Text className="deck-text">{d.text}</Text>
                <View className="deck-foot">
                  {d.hasDay && <View role="button" tabIndex={0} aria-label={`Xem trên đường đi: ${d.name}`} className="link" onClick={(e: ClickEvent) => { e.stopPropagation(); if (e.pointerType !== "mouse" || travel < 6.0) voyage.select_day(d.day); }}><Text>Xem trên đường đi</Text></View>}
                  {d.hasDay && <View className="deck-index deck-turned" aria-hidden><Text>Ngày</Text><Text className="deck-day">{`${d.day}`}</Text></View>}
                  {!d.hasDay && <View className="deck-index deck-turned" aria-hidden><Text>Ngoài lịch</Text></View>}
                </View>
              </View>
            </Fan>
            </View>
          ))}
          <View className="deck-end" />
        </View>
      </Scroll>
      <View className="row">
        <Btn label="Thẻ trước" kind="plain" disabled={false} onPress={() => strip.scrollTo((near - 1.0) * pitch, 0.0)} />
        <Btn label="Thẻ sau" kind="plain" disabled={false} onPress={() => strip.scrollTo((near + 1.0) * pitch, 0.0)} />
      </View>
    </View>
  );
}
