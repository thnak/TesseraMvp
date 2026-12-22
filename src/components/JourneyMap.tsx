// SPDX-License-Identifier: MIT

import { type Ref, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { Leg } from "../data/journeys";
import { photoAt } from "../data/photos";
import type { Place } from "../data/places";
import { ROUTES, SHEETS } from "../data/routes";
import { type Camera, frame, mapLegs, project, SHEET_WIDTH } from "../mapView";
import { useStore } from "../store";
import { ModeIcon } from "./ModeIcon";

export type MapHandle = { move: (leg: number, u: number) => void };
type Props = { place: Place; start: string; legs: Leg[]; onStop: (stop: number) => void; ref: Ref<MapHandle> };

/**
 * Bản đồ địa hình có ghim ảnh. Vị trí người đi và khung nhìn do nơi gọi đưa vào qua move(), theo tay cuộn,
 * nên được ghi thẳng vào DOM thay vì vẽ lại React mỗi khung hình.
 */
export function JourneyMap({ place, start, legs, onStop, ref }: Props) {
  const { look } = useStore();
  const box = useRef<HTMLDivElement>(null);
  const traveller = useRef<HTMLDivElement>(null);
  const [leg, setLeg] = useState(0);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const spot = useRef({ leg: 0, u: 0 });
  const wake = useRef(() => {});
  const cameras = useRef<Record<string, Camera>>({});
  const parts = useMemo(() => mapLegs(place.id, start, legs), [place.id, start, legs]);
  const sheet = parts[leg].sheet;

  // Một nơi có thể ghé nhiều lần. Ghim dẫn tới lần ghé gần chặng đang đi nhất.
  const pins = useMemo(() => {
    const names = [...new Set(parts.filter((p) => p.sheet === sheet).flatMap((p) => [p.from, p.to]))];
    return names.map((name) => ({ name, at: project(sheet, ROUTES[place.id].at[name]), photo: photoAt(place.id, name) }));
  }, [parts, sheet, place.id]);

  // Ghim đang tới luôn hiện ảnh. Ghim khác chỉ hiện ảnh khi còn chỗ, nếu không thì thu thành chấm.
  const open = useMemo(() => {
    const shown = new Set<string>();
    if (!size.width) return shown;
    const cam = frame(parts[leg], size.width, size.height, parts[leg].b);
    const kept: { x: number; y: number; r: number }[] = [];
    const rank = (n: string) => (n === parts[leg].to ? 0 : n === parts[leg].from ? 1 : 2);
    for (const p of [...pins].sort((a, b) => rank(a.name) - rank(b.name))) {
      if (!p.photo) continue;
      const x = p.at[0] * cam.k, y = p.at[1] * cam.k, r = p.name === parts[leg].to ? 48 : 30;
      if (kept.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + r)) continue;
      kept.push({ x, y, r });
      shown.add(p.name);
    }
    return shown;
  }, [pins, parts, leg, size]);

  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setSize({ width: e.contentRect.width, height: e.contentRect.height }));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!size.width) return;
    const el = box.current!, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layer = el.querySelector<HTMLElement>(`[data-sheet="${sheet}"]`)!;
    const marks = [...el.querySelectorAll<HTMLElement>(".pin")];
    const done = [...layer.querySelectorAll<SVGPathElement>(".map-done")];
    let cam: Camera | undefined = cameras.current[sheet], frameId = 0;
    const draw = () => {
      frameId = 0;
      const { leg: at, u } = spot.current, part = parts[at];
      if (part.sheet !== sheet) return;
      let here = part.a;
      for (const p of done) {
        const i = Number(p.dataset.leg), length = p.getTotalLength(), go = i < at ? 1 : i > at ? 0 : u;
        p.style.strokeDasharray = `${length * go} ${length + 1}`;
        p.style.visibility = go > 0 ? "visible" : "hidden";
        if (i === at) { const q = p.getPointAtLength(length * go); here = [q.x, q.y]; }
      }
      const goal = frame(part, size.width, size.height, here);
      // k đổi theo tỉ lệ, nên trộn theo logarit để phóng to thu nhỏ đều tay.
      const step = calm || !cam ? 1 : 0.09;
      cam = cam ? { x: cam.x + (goal.x - cam.x) * step, y: cam.y + (goal.y - cam.y) * step, k: cam.k * (goal.k / cam.k) ** step } : goal;
      cameras.current[sheet] = cam;
      const { x, y, k } = cam;
      const spotOf = (px: number, py: number) => [size.width / 2 + (px - x) * k, size.height / 2 + (py - y) * k];
      const put = (px: number, py: number) => `translate(${spotOf(px, py).map((v) => `${v}px`).join(", ")})`;
      layer.style.transform = `${put(0, 0)} scale(${k})`;
      layer.style.setProperty("--thin", String(1 / k));
      marks.forEach((m, i) => {
        const [left, top] = spotOf(...pins[i].at);
        m.style.transform = `translate(${left}px, ${top}px)`;
        // Ghim ngoài khung thì ẩn hẳn, để phím Tab không dừng ở chỗ không nhìn thấy.
        m.style.visibility = left > -30 && left < size.width + 30 && top > -10 && top < size.height + 60 ? "visible" : "hidden";
      });
      traveller.current!.style.transform = put(...here);
      if (Math.hypot(goal.x - cam.x, goal.y - cam.y) * k > 0.5 || Math.abs(goal.k / k - 1) > 0.002) ask();
    };
    const ask = () => { frameId ||= requestAnimationFrame(draw); };
    wake.current = ask;
    draw();
    return () => cancelAnimationFrame(frameId);
  }, [sheet, parts, pins, size]);

  useImperativeHandle(ref, () => ({ move: (at, u) => { spot.current = { leg: at, u }; setLeg(at); wake.current(); } }), []);

  const visit = (name: string) => {
    const times = legs.flatMap((l, i) => (l.to.name === name ? [i + 1] : []));
    if (name === start) times.push(0);
    onStop(times.reduce((a, b) => (Math.abs(b - 1 - leg) < Math.abs(a - 1 - leg) ? b : a)));
  };

  return (
    <div className="journey-map" ref={box}>
      {[...new Set(parts.map((p) => p.sheet))].map((s) => (
        <div key={s} data-sheet={s} className={s === sheet ? "sheet sheet-now" : "sheet"} style={{ width: SHEET_WIDTH, height: SHEETS[s].height }} aria-hidden>
          {look !== "high-contrast" && <img src={`maps/${s}-${look}.webp`} alt="" />}
          <svg viewBox={`0 0 ${SHEET_WIDTH} ${SHEETS[s].height}`}>
            {parts.map((p, i) => p.sheet === s && <path key={i} className={p.real ? "map-way" : "map-way map-air"} d={p.d} />)}
            {parts.map((p, i) => p.sheet === s && <path key={i} data-leg={i} className="map-done" d={p.d} />)}
          </svg>
        </div>
      ))}
      {pins.map((p) => {
        const now = p.name === parts[leg].to;
        return (
          <button key={p.name} className={`pin${open.has(p.name) ? " pin-photo" : ""}${now ? " pin-now" : ""}`} aria-label={`Tới ${p.name}`} title={p.name} onClick={() => visit(p.name)}>
            {open.has(p.name) && p.photo && look !== "high-contrast" ? <img src={`photos/${p.photo.file}-pin.webp`} alt="" /> : <i />}
            {now && <span>{p.name}</span>}
          </button>
        );
      })}
      <div className="map-traveller" ref={traveller} aria-hidden><svg width="20" height="20" viewBox="0 0 24 24"><ModeIcon mode={legs[leg].by} /></svg></div>
      <small className="map-credit">Đường đi © OpenStreetMap</small>
    </div>
  );
}
