// SPDX-License-Identifier: MIT

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { baseCost, HOMES, short } from "../data/cost";
import { LAND } from "../data/land";
import type { Place } from "../data/places";
import { SEASON_NAME } from "./Season";
import { useStore } from "../store";

const W = 360, H = 138;
const RAD = Math.PI / 180;
type Point = [number, number];

/** Cung tròn lớn giữa hai điểm, kinh độ được nối liền để không đứt ở kinh tuyến 180. */
function arc([lon1, lat1]: Point, [lon2, lat2]: Point): Point[] {
  const v = (lon: number, lat: number) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  const a = v(lon1, lat1), b = v(lon2, lat2);
  const angle = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  if (angle < 1e-6) return [[lon1, lat1]];
  let last = lon1;
  return Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    const p = a.map((x, k) => (Math.sin((1 - t) * angle) * x + Math.sin(t * angle) * b[k]) / Math.sin(angle));
    let lon = Math.atan2(p[1], p[0]) / RAD;
    while (lon - last > 180) lon -= 360;
    while (lon - last < -180) lon += 360;
    last = lon;
    return [lon, Math.asin(p[2]) / RAD];
  });
}
const xy = ([lon, lat]: Point): Point => [lon + 30, 80 - lat];
const pathOf = (home: Point, route: Point[]) =>
  "M" + [home, ...route].slice(0, -1).flatMap((from, i) => arc(from, route[i])).map((p) => xy(p).map((n) => n.toFixed(1)).join(" ")).join("L");

type Props = { places: Place[]; selected?: string; onSelect?: (id: string) => void };

export function WorldMap({ places, selected, onSelect }: Props) {
  const { month, home } = useStore();
  const [view, setView] = useState({ x: 0, y: 0, zoom: 1 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [grow, setGrow] = useState(1);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setGrow(Math.min(2, Math.max(0.7, 800 / entry.contentRect.width))));
    watch.observe(svg.current!);
    return () => watch.disconnect();
  }, []);
  // Chữ và chấm giữ cỡ đọc được khi phóng to hoặc khi bản đồ hẹp lại.
  const w = W / view.zoom, h = H / view.zoom, unit = grow / view.zoom;
  const clamp = (x: number, y: number, zoom: number) => ({ zoom, x: Math.min(Math.max(x, 0), W - W / zoom), y: Math.min(Math.max(y, 0), H - H / zoom) });
  const zoomTo = (zoom: number) => setView((v) => {
    const active = places.find((p) => p.id === selected);
    const [cx, cy] = active && zoom > v.zoom ? xy(active.route.at(-1)!) : [v.x + W / v.zoom / 2, v.y + H / v.zoom / 2];
    return clamp(cx - W / zoom / 2, cy - H / zoom / 2, zoom);
  });
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!drag.current) return;
    const scale = w / e.currentTarget.clientWidth;
    const dx = (drag.current.x - e.clientX) * scale, dy = (drag.current.y - e.clientY) * scale;
    drag.current = { x: e.clientX, y: e.clientY };
    setView((v) => clamp(v.x + dx, v.y + dy, v.zoom));
  };
  const start = xy(HOMES[home].at);

  return (
    <div className="map">
      <svg
        ref={svg}
        viewBox={`${view.x} ${view.y} ${w} ${h}`} className={view.zoom > 1 ? "map-drag" : undefined}
        role="group" aria-label={`Bản đồ đường bay từ ${HOMES[home].name}`}
        onPointerDown={(e) => { if (view.zoom > 1) drag.current = { x: e.clientX, y: e.clientY }; }}
        onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)}
      >
        <path className="map-land" d={LAND} />
        {[{ at: [112, 16.5] as Point, name: "Hoàng Sa (Việt Nam)" }, { at: [114, 9.5] as Point, name: "Trường Sa (Việt Nam)" }].map((i) => {
          const [x, y] = xy(i.at);
          return <g key={i.name} className="map-island"><circle cx={x} cy={y} r={0.5} />{view.zoom > 2 && <text x={x + 1.2} y={y + 0.6} fontSize={5.4 * unit}>{i.name}</text>}</g>;
        })}
        {places.map((p) => (
          <path key={p.id} className={p.id === selected ? "map-route map-route-on" : "map-route"} d={pathOf(HOMES[home].at, p.route)} pathLength={1} strokeWidth={(p.id === selected ? 1.1 : 0.5) * unit} />
        ))}
        <circle className="map-home" cx={start[0]} cy={start[1]} r={2 * unit} />
        <text className="map-text" x={start[0] + 3.5 * unit} y={start[1] + 5.5 * unit} fontSize={5 * unit}>{HOMES[home].name}</text>
        {places.map((p) => {
          const [x, y] = xy(p.route.at(-1)!);
          const left = x > 250;
          const season = p.season[month - 1];
          const label = `${p.name}, tháng ${month} ${SEASON_NAME[season]}, khoảng ${short(baseCost(p, month, home))}`;
          return (
            <g
              key={p.id} className={`map-pin map-pin-${season}${p.id === selected ? " map-pin-on" : ""}`}
              role={onSelect && "button"} tabIndex={onSelect && 0} aria-label={label} aria-pressed={onSelect && p.id === selected}
              onClick={() => onSelect?.(p.id)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect?.(p.id); } }}
            >
              <circle className="map-hit" cx={x} cy={y} r={8 * unit} />
              <circle className="map-dot" cx={x} cy={y} r={(p.id === selected ? 3.4 : 2.6) * unit} strokeWidth={0.7 * unit} />
              <text className="map-text" x={x + (left ? -5 : 5) * unit} y={y - (p.id === "ha-giang" ? 4 : -1.7) * unit} textAnchor={left ? "end" : "start"} fontSize={5.4 * unit}>{p.name}</text>
            </g>
          );
        })}
      </svg>
      <div className="map-tools">
        <button className="button" aria-label="Phóng to" disabled={view.zoom >= 6} onClick={() => zoomTo(Math.min(6, view.zoom * 1.6))}>+</button>
        <button className="button" aria-label="Thu nhỏ" disabled={view.zoom <= 1} onClick={() => zoomTo(Math.max(1, view.zoom / 1.6))}>−</button>
      </div>
    </div>
  );
}
