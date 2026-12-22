// SPDX-License-Identifier: MIT
// Ghép theme gốc với bảng màu 6 điểm đến, kiểm tra tương phản, sinh:
//   assets/theme/voyage.theme.json  15 theme cho Tessera
//   assets/theme/themes.css         lớp .theme-<chế độ> cho cả app, .place-<nơi>-<chế độ> cho một vùng
//   design/out/*.png                tranh hai lớp, sáng và tối, chỉ khi thêm --scenes. App hiện dùng ảnh chụp (build-photos.py).
// Chạy: node design/build.mjs [--scenes]
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
const at = (p) => new URL(p, import.meta.url);
const read = (p) => JSON.parse(readFileSync(at(p), "utf8"));
const out = read("base.theme.json");
const places = read("places.json");
const head = "/* SPDX-License-Identifier: MIT */\n/* Sinh bởi design/build.mjs, không sửa tay. */\n";
let css = "";
const block = (sel, t) => `${sel} {\n${Object.entries(t).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}\n`;
for (const [place, schemes] of Object.entries(places)) for (const [scheme, tokens] of Object.entries(schemes)) {
  const id = `voyage-${place}-${scheme}`;
  const base = `voyage-${scheme}`;
  for (const k of Object.keys(tokens)) if (!(k in out.themes[base])) throw new Error(`${id}: token lạ ${k}`);
  out.themes[id] = { ...out.themes[base], ...tokens };
  out.themeVersions[id] = out.themeVersions[base];
  out.fontPacks[id] = out.fontPacks[base];
  css += block(`.place-${place}-${scheme}`, tokens);
}
const lum = (hex) => [1, 3, 5]
  .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// [chữ hoặc nét, nền, có phải chữ thường không]. Tên địa danh là chữ lớn nên cần 3:1.
const pairs = [
  ["--on-best", "--best", true], ["--on-best-subtle", "--best-subtle", true],
  ...["--surface", "--surface-raised"].flatMap((s) => [["--best-strong", s, false], ["--season-avoid", s, false]]),
  ["--accent", "--map-water", false], ["--accent", "--map-land", false],
  ["--on-surface", "--map-water", true], ["--on-surface", "--map-land", true],
  ["--place-title", "--place-sky-top", false], ["--place-title", "--place-sky-bottom", false],
];
let failed = 0;
for (const [id, t] of Object.entries(out.themes)) for (const [f, b, text] of pairs) {
  const hc = id.endsWith("high-contrast");
  const floor = text ? (hc ? 7 : 4.5) : hc ? 4.5 : 3;
  const r = ratio(t[f], t[b]);
  if (r < floor) { failed++; console.error(`${id}: ${f} trên ${b} = ${r.toFixed(2)}, cần ${floor}`); }
}
writeFileSync(at("../assets/theme/voyage.theme.json"), JSON.stringify(out, null, 2) + "\n");
const roots = ["light", "dark", "high-contrast"].map((s) => block(`.theme-${s}`, out.themes[`voyage-${s}`])).join("");
writeFileSync(at("../assets/theme/themes.css"), head + roots + css);
const scenes = process.argv.includes("--scenes");
if (scenes) mkdirSync(at("out/"), { recursive: true });
if (scenes) for (const place of Object.keys(places)) for (const scheme of ["light", "dark"]) for (const layer of ["back", "front"]) {
  const t = places[place][scheme];
  const svg = readFileSync(at(`scenes/${place}-${layer}.svg`), "utf8").replace(/\{([a-z-]+)\}/g, (_, k) => t[`--place-${k}`]);
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 2400 } }).render().asPng();
  writeFileSync(at(`out/${place}-${scheme}-${layer}.png`), png);
}
console.log(failed ? `${failed} cặp màu không đạt` : `Đạt ${pairs.length * Object.keys(out.themes).length} cặp màu trên ${Object.keys(out.themes).length} theme`);
process.exitCode = failed ? 1 : 0;
