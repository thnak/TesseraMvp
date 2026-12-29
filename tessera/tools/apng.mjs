// SPDX-License-Identifier: MIT
// Ghép chuỗi khung PNG của `voyage --record` thành một APNG, không nén lại: khung trùng nhau liền
// kề được gộp bằng thời gian hiển thị dài hơn.
//   node tools/apng.mjs <thư mục khung> <ra.png> [fps]
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { crc32 } from "node:zlib";

const [dir, out, fpsText = "8"] = process.argv.slice(2);
const fps = Number(fpsText);

function chunks(png) {
  const list = [];
  for (let at = 8; at < png.length; ) {
    const length = png.readUInt32BE(at);
    list.push({ type: png.toString("latin1", at + 4, at + 8), data: png.subarray(at + 8, at + 8 + length) });
    at += 12 + length;
  }
  return list;
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const head = Buffer.alloc(4);
  head.writeUInt32BE(data.length);
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(body));
  return Buffer.concat([head, body, tail]);
}

const frames = [];
for (const name of readdirSync(dir).filter((f) => f.endsWith(".png")).sort()) {
  const bytes = readFileSync(join(dir, name));
  const last = frames.at(-1);
  if (last && last.bytes.equals(bytes)) last.count += 1;
  else frames.push({ bytes, count: 1 });
}
if (!frames.length) throw new Error("không có khung nào");

const header = chunks(frames[0].bytes).find((c) => c.type === "IHDR").data;
const control = Buffer.alloc(8);
control.writeUInt32BE(frames.length, 0); // num_plays = 0: lặp mãi
const parts = [frames[0].bytes.subarray(0, 8), chunk("IHDR", header), chunk("acTL", control)];
let sequence = 0;
frames.forEach((frame, index) => {
  const fc = Buffer.alloc(26);
  fc.writeUInt32BE(sequence++, 0);
  header.copy(fc, 4, 0, 8); // rộng, cao
  fc.writeUInt16BE(frame.count, 20);
  fc.writeUInt16BE(fps, 22);
  parts.push(chunk("fcTL", fc));
  for (const c of chunks(frame.bytes).filter((c) => c.type === "IDAT")) {
    if (index === 0) {
      parts.push(chunk("IDAT", c.data));
    } else {
      const number = Buffer.alloc(4);
      number.writeUInt32BE(sequence++);
      parts.push(chunk("fdAT", Buffer.concat([number, c.data])));
    }
  }
});
parts.push(chunk("IEND", Buffer.alloc(0)));
writeFileSync(out, Buffer.concat(parts));
console.log(`${frames.length} khung khác nhau -> ${out}`);
