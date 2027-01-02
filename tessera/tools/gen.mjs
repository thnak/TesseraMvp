// SPDX-License-Identifier: MIT
// Sinh mã cho bản Tessera từ nguồn của bản mẫu React (src/data, src/mapView.ts): dữ liệu C++,
// bản đồ TSX tĩnh, trang ghi công và bảng giá đối chiếu cho kiểm thử. Không sửa file sinh ra.
// Chạy: npm ci ở thư mục gốc, rồi node tools/gen.mjs <thư mục gốc repo> <thư mục tessera>
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const repo = resolve(process.argv[2] ?? "..");
const app = resolve(process.argv[3] ?? ".");
// Rolldown đi kèm Vite của bản mẫu (npm ci ở thư mục gốc) gộp các mô-đun dữ liệu TypeScript
// thành một mô-đun, nên không cần Node có sẵn TypeScript.
const { build } = await import(pathToFileURL(createRequire(join(repo, "package.json")).resolve("rolldown")).href);
const temp = mkdtempSync(join(tmpdir(), "voyage-gen-"));
const modules = ["places", "journeys", "photos", "cost", "land", "routes"].map((m) => "src/data/" + m).concat("src/mapView");
writeFileSync(join(temp, "entry.ts"), modules.map((m) => `export * from ${JSON.stringify(join(repo, m + ".ts"))};`).join("\n"));
await build({ input: join(temp, "entry.ts"), platform: "node", logLevel: "warn", output: { file: join(temp, "data.mjs"), format: "esm" } });
const { PLACES, STYLES, fullName, JOURNEYS, MODE_NAME, PHOTOS, licenseUrl, costOf, HOMES, LEVELS, LAND, ROUTES, SHEETS, mapLegs, project, SHEET_WIDTH } =
  await import(pathToFileURL(join(temp, "data.mjs")).href);



/** Chỉ ghi khi nội dung đổi, để không build lại vô ích. */
function put(path, text) {
  const full = join(app, path);
  mkdirSync(join(full, ".."), { recursive: true });
  if (existsSync(full) && readFileSync(full, "utf8") === text) return;
  writeFileSync(full, text);
}
/** Các điểm của một nét trên tờ: đường thật giữ nguyên, cung (bay, thuyền) lấy 24 đoạn. */
function trackOf(part) {
  if (part.real) return part.points;
  const [c, b] = part.d.split("Q")[1].trim().split(/\s+/).reduce((out, n, i) => (out[i >> 1].push(Number(n)), out), [[], []]);
  return Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    return part.a.map((a, k) => (1 - t) ** 2 * a + 2 * (1 - t) * t * c[k] + t * t * b[k]);
  });
}

/**
 * Một nét đường là một lớp chỉ to bằng khung bao của nó: tờ được phóng tới cả nghìn điểm ảnh, nên lớp
 * phủ cả tờ sẽ tốn một ảnh dựng cỡ tờ cho mỗi chặng.
 */
function wayLayer(cls, part, height, attrs) {
  const points = trackOf(part), pad = 16;
  const xs = points.map((q) => q[0]), ys = points.map((q) => q[1]);
  const x = Math.floor(Math.min(...xs)) - pad, y = Math.floor(Math.min(...ys)) - pad;
  const w = Math.ceil(Math.max(...xs)) + pad - x, h = Math.ceil(Math.max(...ys)) + pad - y;
  const box = `left: "${pc(x, SHEET_WIDTH)}", top: "${pc(y, height)}", width: "${pc(w, SHEET_WIDTH)}", height: "${pc(h, height)}"`;
  return `<View className="${cls}" style={{ ${box} }}><svg className="map-layer" viewBox="${x} ${y} ${w} ${h}"><path d="${part.d}" fill="none" stroke="currentColor" ${attrs} /></svg></View>`;
}

const banner = "// SPDX-License-Identifier: MIT\n// Sinh bởi tessera/tools/gen.mjs, không sửa tay.\n";

for (const dir of ["photos", "maps"]) {
  mkdirSync(join(app, "assets", dir), { recursive: true });
  for (const f of readdirSync(join(repo, "public", dir))) cpSync(join(repo, "public", dir, f), join(app, "assets", dir, f));
}

// ---- Dữ liệu C++ ----
const s = (v) => JSON.stringify(v ?? "");
const list = (items, f) => "{" + items.map(f).join(", ") + "}";
const strs = (items) => list(items, s);
const nums = (items) => list(items, String);
const season = (p) => s(p.season.map((x) => (x === "best" ? "b" : x === "ok" ? "o" : "a")).join(""));
const photo = (place, name) => {
  const p = PHOTOS.find((x) => x.place === place && (x.sight === name || x.stop === name));
  return p ? p.file : "";
};

const author = (place, name) => PHOTOS.find((x) => x.place === place && (x.sight === name || x.stop === name))?.author;
let data = banner + "#pragma once\n#include \"data_types.hpp\"\n\nnamespace voyage::data {\n\n";
data += "inline const std::vector<Place> kPlaces = {\n";
for (const p of PLACES) {
  data += `  {${s(p.id)}, ${s(p.name)}, ${s(fullName(p))}, ${s(p.country)}, ${s(p.title)}, ${s(p.continent)},\n`;
  data += `   ${strs(p.styles)}, ${season(p)}, ${nums(p.peak)}, ${p.days}, ${s(p.travel)}, ${s(p.about)},\n`;
  data += `   ${strs(p.fits)}, ${s(p.notFits)}, {${s(p.reason.best)}, ${s(p.reason.ok)}, ${s(p.reason.avoid)}},\n`;
  data += `   ${nums(p.high)}, ${nums(p.low)}, ${nums(p.wet)}, ${s(p.weatherNote)},\n`;
  data += `   {${p.cost.transport}, ${p.cost.night}, ${p.cost.food}, ${p.cost.local}}, ${s(p.localNote)},\n`;
  data += `   ${list(p.sights, (x) => `{${s(x.name)}, ${x.day ?? 0}, ${s(x.text)}, ${s(photo(p.id, x.name))}}`)},\n`;
  data += `   ${list(p.plan, (x) => `{${x.from}, ${x.to}, ${s(x.title)}, ${s(x.text)}}`)},\n`;
  data += `   {${[p.facts.visa, p.facts.time, p.facts.money, p.facts.language, p.facts.book].map(s).join(", ")}}, ${strs(p.pack)},\n`;
  const j = JOURNEYS[p.id];
  // Nét của từng chặng trên tờ bản đồ: đường thật giữ nguyên điểm, cung (bay, thuyền) lấy 24 đoạn.
  const tracks = mapLegs(p.id, j.start.name, j.legs).map((part) => {
    const { height } = SHEETS[part.sheet];
    return list(trackOf(part), ([x, y]) => `{${(x / SHEET_WIDTH * 100).toFixed(2)}f, ${(y / height * 100).toFixed(2)}f}`);
  });
  const heights = mapLegs(p.id, j.start.name, j.legs).map((part) => SHEETS[part.sheet].height);
  data += `   {${s(j.start.name)}, ${j.start.alt}}, ${list(j.legs, (l) => `{${l.day}, ${l.at}, ${l.hours}, ${s(l.by)}, {${s(l.to.name)}, ${l.to.alt}}, ${l.km ?? 0}, ${s(photo(p.id, l.to.name))}, ${tracks[j.legs.indexOf(l)]}, ${heights[j.legs.indexOf(l)]}.0f, ${s(author(p.id, l.to.name))}}`)}},\n`;
}
data += "};\n\n";
data += `inline const std::vector<Choice> kStyles = ${list(STYLES, (x) => `{${s(x.id)}, ${s(x.name)}}`)};\n`;
data += `inline const std::vector<Choice> kModes = ${list(Object.entries(MODE_NAME), ([k, v]) => `{${s(k)}, ${s(v)}}`)};\n`;
data += `inline const std::vector<Level> kLevels = ${list(LEVELS, (l) => `{${s(l.name)}, ${s(l.text)}, ${l.rate}}`)};\n`;
data += "\n} // namespace voyage::data\n";
put("gen/voyage_data.hpp", data);

// ---- Giá đối chiếu lấy từ cost.ts ----
let cases = banner + "#pragma once\n\nstruct CostCase { const char* place; int month, days, level; bool saigon; int total; };\ninline constexpr CostCase kCostCases[] = {\n";
for (const p of PLACES) for (let month = 1; month <= 12; month++) for (const [level, home, extra] of [[0, "hanoi", 0], [1, "saigon", 2], [2, "hanoi", -1]]) {
  const days = p.days + extra;
  cases += `  {${s(p.id)}, ${month}, ${days}, ${level}, ${home === "saigon"}, ${costOf(p, { month, days, level, home }).total}},\n`;
}
put("gen/cost_cases.hpp", cases + "};\n");

// ---- Biểu tượng phương tiện ----
const iconSource = readFileSync(join(repo, "src/components/ModeIcon.tsx"), "utf8");
const icons = [...iconSource.matchAll(/^  (\w+): "([^"]+)",?$/gm)].map((m) => [m[1], m[2]]);
// TESSERA-GAP V-37: SVG chỉ nhận một phần: không var() trong fill/stroke, không className hay nét đứt
// trên <path>, không có phần tử con động. Mỗi lớp màu là một <svg> riêng dùng currentColor.
let modeTsx = banner + "export function ModeIcon({ mode }: { mode: string }) {\n  return (\n    <View className=\"mode-icon\">\n";
for (const [mode, d] of icons)
  modeTsx += `      {mode === "${mode}" && <svg viewBox="0 0 24 24" width={22} height={22}><path d="${d}" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" /></svg>}\n`;
put("ui/gen/ModeIcon.tsx", modeTsx + "    </View>\n  );\n}\n");

// ---- Bản đồ thế giới (cùng phép chiếu với WorldMap.tsx của bản mẫu) ----
const W = 360, H = 138, RAD = Math.PI / 180;
function arc([lon1, lat1], [lon2, lat2]) {
  const v = (lon, lat) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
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
const xy = ([lon, lat]) => [lon + 30, 80 - lat];
const pathOf = (home, route) => "M" + [home, ...route].slice(0, -1).flatMap((from, i) => arc(from, route[i])).map((p) => xy(p).map((n) => n.toFixed(1)).join(" ")).join("L");
const pc = (v, of) => ((v / of) * 100).toFixed(2) + "%";
const camel = (id) => id.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
const layer = (d, attrs) => `<svg className="map-layer" viewBox="0 0 ${W} ${H}"><path d="${d}" ${attrs} /></svg>`;

const props = PLACES.map((p) => `show${camel(p.id)}: boolean; tip${camel(p.id)}: string; cls${camel(p.id)}: string;`).join("\n  ");
let world = banner + `import { useState } from "react";

export function WorldMap({
  ${PLACES.map((p) => `show${camel(p.id)}, tip${camel(p.id)}, cls${camel(p.id)}`).join(",\n  ")},
  selected, saigon, zoom, onSelect, onZoomIn, onZoomOut,
}: {
  ${props}
  selected: string; saigon: boolean; zoom: int;
  onSelect: (index: int) => void; onZoomIn: () => void; onZoomOut: () => void;
}) {
  // Vị trí kéo tính theo % của khung bản đồ, giới hạn để mép bản đồ không lọt vào trong khung.
  const [panX, setPanX] = useState(0.0);
  const [panY, setPanY] = useState(0.0);
  const [dragging, setDragging] = useState(false);
  const [lastX, setLastX] = useState(0.0);
  const [lastY, setLastY] = useState(0.0);
  const [turned, setTurned] = useState(0.0);
  const scale = zoom === 4 ? 3.4 : zoom === 3 ? 2.4 : zoom === 2 ? 1.6 : 1.0;
  const limit = (scale - 1.0) * 50.0;
  const x = Math.min(limit, Math.max(-limit, panX));
  const y = Math.min(limit, Math.max(-limit, panY));
  return (
    <View className="map"
      onPointerDown={(e: PointerEvent) => { setDragging(true); setLastX(e.x); setLastY(e.y); }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onPointerMove={(e: PointerEvent) => {
        if (dragging && e.width > 0) {
          setPanX(Math.min(limit, Math.max(-limit, x + (e.x - lastX) * 100.0 / e.width)));
          setPanY(Math.min(limit, Math.max(-limit, y + (e.y - lastY) * ${W * 100}.0 / (e.width * ${H}.0))));
          setLastX(e.x);
          setLastY(e.y);
        }
      }}
      onWheel={(e: WheelEvent) => {
        e.preventDefault();
        const total = turned + e.deltaY;
        if (total <= -1.0) { onZoomIn(); setTurned(0.0); }
        else if (total >= 1.0) { onZoomOut(); setTurned(0.0); }
        else { setTurned(total); }
      }}>
      <View className="map-stage" style={{ transform: \`translate(\${x}%, \${y}%) scale(\${scale})\` }}>
        <View className="map-land-layer">${layer(LAND, 'fill="currentColor"')}</View>
`;
for (const [home, h] of Object.entries(HOMES)) {
  const cond = home === "saigon" ? "saigon" : "!saigon";
  for (const p of PLACES) {
    const d = pathOf(h.at, p.route);
    const c = camel(p.id);
    world += `        {${cond} && show${c} && selected !== "${p.id}" && <View className="map-route-layer">${layer(d, 'fill="none" stroke="currentColor" strokeWidth={0.5}')}</View>}\n`;
    world += `        {${cond} && selected === "${p.id}" && <View className="map-route-on-layer">${layer(d, 'fill="none" stroke="currentColor" strokeWidth={1.1}')}</View>}\n`;
  }
  const [x, y] = xy(h.at);
  world += `        {${cond} && <View className="map-home" style={{ left: "${pc(x, W)}", top: "${pc(y, H)}" }}><View className="map-home-dot" /><Text className="map-text">${h.name}</Text></View>}\n`;
}
for (const [name, at] of [["Hoàng Sa (Việt Nam)", [112, 16.5]], ["Trường Sa (Việt Nam)", [114, 9.5]]]) {
  const [x, y] = xy(at);
  world += `        <View className="map-island" style={{ left: "${pc(x, W)}", top: "${pc(y, H)}" }}><View className="map-island-dot" /><Text className="map-island-text">${name}</Text></View>\n`;
}
PLACES.forEach((p, i) => {
  const [x, y] = xy(p.route.at(-1));
  const c = camel(p.id);
  const left = x > 250;
  world += `        {show${c} && (
          <View role="button" tabIndex={0} aria-label={tip${c}} className={\`map-pin ${left ? "map-pin-left" : "map-pin-right"} map-pin-${p.id} \${cls${c}}\`} style={{ left: "${pc(x, W)}", top: "${pc(y, H)}" }} onClick={() => onSelect(${i})}>
            <View className="map-dot" />
            <Text className="map-text">${p.name}</Text>
          </View>
        )}\n`;
});
world += `      </View>
      <View className="map-tools">
        <View role="button" tabIndex={0} aria-label="Phóng to" aria-disabled={!(zoom < 4)} className={zoom < 4 ? "map-tool" : "map-tool map-tool-off"} onClick={() => onZoomIn()}><Text>+</Text></View>
        <View role="button" tabIndex={0} aria-label="Thu nhỏ" aria-disabled={!(zoom > 1)} className={zoom > 1 ? "map-tool" : "map-tool map-tool-off"} onClick={() => onZoomOut()}><Text>−</Text></View>
      </View>
      <Text className="map-credit">Đất liền: Natural Earth</Text>
    </View>
  );
}
`;
put("ui/gen/WorldMap.tsx", world);

// ---- Bản đồ hành trình ----
let css = "/* Sinh bởi tessera/tools/gen.mjs, không sửa tay. */\n";
for (const [name, sheet] of Object.entries(SHEETS)) css += `.sheet-${name} { aspect-ratio: ${SHEET_WIDTH} / ${sheet.height}; }\n`;
for (const p of PLACES) {
  const legs = JOURNEYS[p.id].legs, parts = mapLegs(p.id, JOURNEYS[p.id].start.name, legs);
  const sheets = [...new Set(parts.map((x) => x.sheet))];
  const name = "Map" + camel(p.id);
  let tsx = banner + 'import { ModeIcon } from "./ModeIcon";\n\n' + `export function ${name}({ leg, part, x, y, sheetX, sheetY, sheetW, sheetH, dark, photos, onStop }: { leg: int; part: float; x: string; y: string; sheetX: string; sheetY: string; sheetW: string; sheetH: string; dark: boolean; photos: boolean; onStop: (stop: int) => void }) {
  return (
    <View className="journey-map">\n`;
  for (const sheet of sheets) {
    const { height } = SHEETS[sheet];
    const view = `viewBox="0 0 ${SHEET_WIDTH} ${height}"`;
    const indexes = parts.map((x, i) => [x, i]).filter(([x]) => x.sheet === sheet);
    const cond = indexes.map(([, i]) => `leg === ${i}`).join(" || ");
    tsx += `      {(${cond}) && (
        <View className="sheet sheet-${sheet}" style={{ left: sheetX, top: sheetY, width: sheetW, height: sheetH }}>
          {photos && !dark && <img className="sheet-image" src="assets/maps/${sheet}-light.webp" alt="" />}
          {photos && dark && <img className="sheet-image" src="assets/maps/${sheet}-dark.webp" alt="" />}\n`;
    for (const [x] of indexes)
      tsx += `          ${wayLayer("map-way-layer", x, height, x.real ? "strokeWidth={6}" : 'strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round"')}\n`;
    for (const [x, i] of indexes)
      tsx += `          {leg >= ${i} && ${wayLayer("map-done-layer", x, height, `strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={leg > ${i} ? 0.0 : 1.0 - part}`)}}\n`;
    const names = [...new Set(indexes.flatMap(([x]) => [x.from, x.to]))];
    for (const stop of names) {
      const [px, py] = project(sheet, ROUTES[p.id].at[stop]);
      if (px < 0 || px > SHEET_WIDTH || py < 0 || py > height) continue;
      const visit = legs.findIndex((l) => l.to.name === stop) + 1;
      const file = photo(p.id, stop);
      tsx += `          <View role="button" tabIndex={0} aria-label="Tới ${stop}" className="pin" style={{ left: "${pc(px, SHEET_WIDTH)}", top: "${pc(py, height)}" }} onClick={() => onStop(${visit})}>
            ${file ? `{photos && <img className="pin-photo" src="assets/photos/${file}-pin.webp" alt="" />}\n            {!photos && <View className="pin-dot" />}` : `<View className="pin-dot" />`}
          </View>\n`;
    }
    for (const [x, i] of indexes) {
      tsx += `          {leg === ${i} && (
            <View className="traveller" style={{ left: x, top: y }}>
              <View className="traveller-badge"><ModeIcon mode="${legs[i].by}" /></View>
              <Text className="traveller-name">${x.to}</Text>
            </View>
          )}\n`;
    }
    tsx += "        </View>\n      )}\n";
  }
  tsx += `      <Text className="map-credit">Đường đi © những người đóng góp cho OpenStreetMap (ODbL). Địa hình: Terrain Tiles của Mapzen.</Text>
    </View>
  );
}
`;
  put(`ui/gen/${name}.tsx`, tsx);
}
put("ui/gen/maps.css", css);

// ---- Ghi công ảnh ----
let credits = banner + "export function Credits() {\n  return (\n    <View className=\"credits\">\n";
const q = (v) => "{" + JSON.stringify(v) + "}";
for (const p of PLACES) {
  credits += `      <View className="credit-group">\n        <Text className="h3">${p.name}</Text>\n`;
  for (const c of PHOTOS.filter((x) => x.place === p.id))
    credits += `        <View className="credit"><Text className="credit-what">${q(c.sight ?? c.stop ?? "Ảnh lớn đầu trang")}</Text><View className="credit-info"><a className="link" href=${q(c.source)}>${q(c.title)}</a><View className="credit-by"><Text>${q(c.author + ",")}</Text><a className="link" href=${q(licenseUrl(c))}>${q(c.license)}</a></View></View></View>\n`;
  credits += "      </View>\n";
}
put("ui/gen/Credits.tsx", credits + "    </View>\n  );\n}\n");
