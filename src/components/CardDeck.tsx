// SPDX-License-Identifier: MIT

import { useLayoutEffect, useRef } from "react";
import type { Place } from "../data/places";
import { photoOf } from "../data/photos";
import { SightArt } from "./SightArt";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Bộ thẻ bài xòe hình quạt. Cuộn ngang, vuốt hoặc bấm vào thẻ; độ nghiêng của thẻ do vị trí cuộn quyết định (CSS). */
export function CardDeck({ place, days, onDay }: { place: Place; days: number; onDay: (day: number) => void }) {
  const list = useRef<HTMLUListElement>(null);
  const cards = [...place.sights].sort((a, b) => (a.day ?? 99) - (b.day ?? 99));
  const centre = (card: Element | undefined, behavior: ScrollBehavior) => {
    if (!list.current || !(card instanceof HTMLElement)) return;
    list.current.scrollTo({ left: card.offsetLeft + card.offsetWidth / 2 - list.current.clientWidth / 2, behavior: calm() ? "instant" : behavior });
  };
  const step = (by: number) => {
    const el = list.current!, middle = el.scrollLeft + el.clientWidth / 2;
    const all = [...el.children] as HTMLElement[];
    const gap = all.map((c) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - middle));
    centre(all[Math.min(all.length - 1, Math.max(0, gap.indexOf(Math.min(...gap)) + by))], "smooth");
  };
  // Mở ra với thẻ thứ hai ở giữa để bộ bài xòe về cả hai phía.
  useLayoutEffect(() => centre(list.current?.children[1], "instant"), [place.id]);

  return (
    <div className="deck">
      <ul ref={list} tabIndex={0} aria-label="Các điểm không nên bỏ lỡ">
        {cards.map((s) => {
          const day = s.day && s.day <= days ? s.day : undefined;
          const photo = photoOf(s.name);
          return (
            <li key={s.name} onClick={(e) => centre(e.currentTarget, "smooth")}>
              <article>
                <p className="deck-index">{day ? <>Ngày <b>{day}</b></> : "Ngoài lịch"}</p>
                {photo ? <img className="sight-art" src={`photos/${photo.file}.webp`} alt="" /> : <SightArt name={s.name} />}
                <h3>{s.name}</h3>
                <p>{s.text}</p>
                <div className="deck-foot">
                  {day && <button className="link" onClick={(e) => { e.stopPropagation(); onDay(day); }}>Xem trên đường đi</button>}
                  <span className="deck-index deck-turned" aria-hidden>{day ? <>Ngày <b>{day}</b></> : "Ngoài lịch"}</span>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
      <div className="row">
        <button className="button" onClick={() => step(-1)}>Thẻ trước</button>
        <button className="button" onClick={() => step(1)}>Thẻ sau</button>
      </div>
    </div>
  );
}
