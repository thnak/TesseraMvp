// SPDX-License-Identifier: MIT

import { type CSSProperties, type ReactNode, type Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import type { Leg } from "../data/journeys";
import { bend, clockAt, nodeX, roomFor, sideOf } from "../road";
import { ModeIcon } from "./ModeIcon";

export type Spot = { leg: number; hours: number };
export type RoadHandle = { goTo: (stop: number) => void };
type Stop = { key: string; body: ReactNode; numeral?: string };
type Props = { legs: Leg[]; stops: Stop[]; onSpot: (spot: Spot) => void; ref: Ref<RoadHandle> };

/** Người đi luôn ở khoảng 60% chiều cao cửa sổ. Gần cuối trang thì hạ dần xuống đáy, để chặng cuối cùng luôn đi hết được. */
const eyeLine = () => {
  const left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
  return window.innerHeight * Math.max(0.6, 1 - left / window.innerHeight);
};
const kind = (l: Leg) => (l.by === "plane" ? "air" : l.by === "boat" ? "water" : "land");

/** Đường đi uốn từ trên xuống. Cuộn tới đâu, đường vẽ tới đó. stops[0] là nơi xuất phát, stops[i + 1] là đích của legs[i]. */
export function WindingRoad({ legs, stops, onSpot, ref }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const traveller = useRef<HTMLDivElement>(null);
  const [road, setRoad] = useState<{ width: number; height: number; ys: number[]; paths: string[] }>();
  const [leg, setLeg] = useState(0);
  const report = useRef(onSpot);
  report.current = onSpot;

  // Chiều cao từng đoạn phụ thuộc vào chữ, nên đo các điểm dừng rồi mới vẽ đường qua chúng.
  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => {
      const area = el.getBoundingClientRect();
      const nodes = [...el.querySelectorAll(".road-node")].map((n) => {
        const r = n.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2 - area.left), y: Math.round(r.top + r.height / 2 - area.top) };
      });
      setRoad({ width: area.width, height: area.height, ys: nodes.map((n) => n.y), paths: nodes.slice(1).map((n, i) => bend(nodes[i], n)) });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [legs]);

  useEffect(() => {
    if (!road) return;
    const el = box.current!, ys = road.ys;
    const done = [...el.querySelectorAll<SVGPathElement>(".road-done")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown: number | undefined, frame = 0, facing = 1, lastX = 0;

    const draw = () => {
      frame = 0;
      const target = Math.min(ys.at(-1)!, Math.max(ys[0], eyeLine() - el.getBoundingClientRect().top));
      // Trễ nhẹ để bánh lăn chuột từng nấc vẫn thành chuyển động liền.
      shown = shown === undefined || calm || Math.abs(target - shown) < 0.5 ? target : shown + (target - shown) * 0.2;
      const y = shown;
      const at = Math.max(0, ys.findIndex((v, i) => i > 0 && y <= v) - 1);
      const path = done[at], length = path.getTotalLength();
      let low = 0, high = length;
      for (let i = 0; i < 14; i++) { const mid = (low + high) / 2; if (path.getPointAtLength(mid).y < y) low = mid; else high = mid; }
      const u = high / length, point = path.getPointAtLength(high);
      done.forEach((p, i) => {
        const part = calm || i < at ? 1 : i > at ? 0 : u;
        p.style.strokeDashoffset = String(1 - part);
        p.style.visibility = part > 0.002 ? "visible" : "hidden";
      });
      if (Math.abs(point.x - lastX) > 1) { facing = point.x < lastX ? -1 : 1; lastX = point.x; }
      traveller.current!.style.transform = `translate(${point.x}px, ${point.y}px)`;
      traveller.current!.style.setProperty("--facing", String(facing));
      setLeg(at);
      report.current({ leg: at, hours: clockAt(legs, at, u) });
      if (shown !== target) ask();
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    draw();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [road, legs]);

  useImperativeHandle(ref, () => ({
    goTo: (stop) => {
      const node = box.current!.querySelectorAll(".road-node")[stop].getBoundingClientRect();
      const y = node.top + node.height / 2 + window.scrollY, view = window.innerHeight, page = document.documentElement.scrollHeight;
      // Giải ngược eyeLine: vế sau dành cho đoạn gần cuối trang. Trừ 4 để dừng ngay trước điểm, không lấn sang chặng sau.
      window.scrollTo({ top: Math.min(y - view * 0.6, (y + page) / 2 - view) - 4, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    },
  }), []);

  return (
    <div className="road" ref={box}>
      {road && (
        <svg width={road.width} height={road.height} aria-hidden>
          {road.paths.map((d, i) => <path key={i} className={`road-base road-${kind(legs[i])}`} d={d} />)}
          {road.paths.map((d, i) => <path key={i} className={`road-done road-${kind(legs[i])}`} d={d} pathLength={1} />)}
          {road.paths.map((d, i) => kind(legs[i]) === "land" && <path key={i} className="road-dash" d={d} />)}
        </svg>
      )}
      <ol>
        {stops.map((s, i) => (
          <li key={s.key} className={`road-stop road-${sideOf(i)}`} style={{ "--x": `${nodeX(i) * 100}%`, "--room": `${roomFor(legs[i])}px` } as CSSProperties}>
            <span className={i <= leg ? "road-node road-passed" : "road-node"} aria-hidden />
            {s.numeral && <span className={s.numeral.length > 2 ? "road-numeral road-numeral-wide" : "road-numeral"} aria-hidden>{s.numeral}</span>}
            <div className="road-body">{s.body}</div>
          </li>
        ))}
      </ol>
      <div className="road-traveller" ref={traveller} aria-hidden>
        <svg width="28" height="28" viewBox="0 0 24 24"><ModeIcon mode={legs[leg].by} /></svg>
      </div>
    </div>
  );
}
