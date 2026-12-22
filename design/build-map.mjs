// SPDX-License-Identifier: MIT
// Sinh src/data/land.ts: đường viền đất liền và đảo từ Natural Earth (phạm vi công cộng), không có biên giới.
// Bản đồ mở từ kinh độ -30 đến 330 để đường bay từ Việt Nam sang châu Mỹ đi liền qua Thái Bình Dương.
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
const topo = JSON.parse(readFileSync(new URL("../node_modules/world-atlas/land-110m.json", import.meta.url), "utf8"));
const land = feature(topo, topo.objects.land);
const polygons = land.features.flatMap((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates));
// Vòng cắt qua kinh tuyến 180 được nối liền, nếu không sẽ thành vệt ngang chạy hết bản đồ.
const unwrap = (points) => {
  let last = points[0][0];
  return points.map(([lon, lat]) => {
    while (lon - last > 180) lon -= 360;
    while (lon - last < -180) lon += 360;
    last = lon;
    return [lon, lat];
  });
};
const ring = (points, shift) => "M" + points.map(([lon, lat]) => `${(lon + shift + 30).toFixed(1)} ${(80 - lat).toFixed(1)}`).join("L") + "Z";
const d = polygons.filter((p) => p[0].some(([, lat]) => lat > -58)).map((p) => p.map(unwrap)).flatMap((p) => [-360, 0, 360].filter((s) => p[0].some(([lon]) => lon + s > -30 && lon + s < 330)).map((s) => p.map((r) => ring(r, s)).join(""))).join("");
writeFileSync(new URL("../src/data/land.ts", import.meta.url), `// Sinh bởi design/build-map.mjs từ Natural Earth, không sửa tay.\nexport const LAND = "${d}";\n`);
console.log(`Bản đồ: ${(d.length / 1024).toFixed(0)} KB`);
