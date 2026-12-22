// SPDX-License-Identifier: MIT

import type { Place } from "../data/places";
import { useStore } from "../store";

type Props = { place: Place; size: "card" | "wide" | "slim" | "banner"; look?: "light" | "dark"; shared?: boolean };

/** Ba lớp: cả bức ảnh, tên địa danh, rồi chính ảnh đó đã bỏ trời. Nhờ vậy tên nằm sau núi. Tên thật luôn được viết lại cạnh cảnh. */
export function Scene({ place, size, look, shared }: Props) {
  const store = useStore();
  const shown = look ?? store.look;
  const layer = (name: string) => shown !== "high-contrast" && <img className={`scene-${name}`} src={`photos/${place.id}-${name}.webp`} alt="" />;
  return (
    <div className={`scene scene-size-${size} place-${place.id}-${shown}`} aria-hidden style={shared ? { viewTransitionName: `scene-${place.id}` } : undefined}>
      {layer("back")}
      <span className={`scene-title scene-title-${place.id}`}>{place.title}</span>
      {layer("front")}
    </div>
  );
}
