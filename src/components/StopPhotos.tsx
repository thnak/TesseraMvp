// SPDX-License-Identifier: MIT

import { photoAt } from "../data/photos";
import type { Leg } from "../data/journeys";

/** Ảnh lớn trượt dọc theo chặng đang đi. Chặng không có ảnh thì giữ ảnh của chặng trước. */
export function StopPhotos({ place, legs, leg }: { place: string; legs: Leg[]; leg: number }) {
  const slides = legs.flatMap((l, i) => { const photo = photoAt(place, l.to.name); return photo ? [{ i, photo }] : []; });
  const now = Math.max(0, slides.filter((s) => s.i <= leg).length - 1);
  return (
    <div className="stop-photos">
      {slides.map(({ i, photo }, k) => (
        <figure key={i} className={k < now ? "slide-past" : k > now ? "slide-next" : undefined} aria-hidden={k !== now}>
          {/* Chỉ tải ảnh gần chặng đang xem. */}
          {Math.abs(k - now) < 3 && <img src={`photos/${photo.file}-big.webp`} alt="" decoding="async" />}
          <figcaption><strong>{legs[i].to.name}</strong><span>Ảnh: {photo.author}</span></figcaption>
        </figure>
      ))}
      <div className="slide-dots" aria-hidden>{slides.map(({ i }, k) => <i key={i} className={k === now ? "slide-dot-now" : undefined} />)}</div>
    </div>
  );
}
