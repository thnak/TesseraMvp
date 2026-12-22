# SPDX-License-Identifier: MIT
# Dựng nền địa hình cho bản đồ hành trình: public/maps/<tờ>-light.webp và -dark.webp, tô bằng bảng màu của từng nơi.
# Độ cao: Terrain Tiles (Mapzen, Joerd) trên AWS Open Data. Ô ảnh tải về được giữ ở design/out/terrain để lần sau không tải lại.
# Cần: pip install pillow numpy scipy. Chạy: python design/build-relief.py
import json, math, time, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = Path(__file__).parent
CACHE, OUT = HERE / "out" / "terrain", HERE.parent / "public" / "maps"
URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{}/{}/{}.png"
SHEETS = json.loads((HERE / "maps.json").read_text("utf8"))
COLORS = json.loads((HERE / "places.json").read_text("utf8"))
BASE = json.loads((HERE / "base.theme.json").read_text("utf8"))["themes"]
WIDTH = 2000


def tile(z, x, y):
    f = CACHE / f"{z}-{x}-{y}.png"
    if not f.exists():
        f.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(URL.format(z, x, y), headers={"User-Agent": "VoyageDemo/0.1 (offline demo app)"})
        f.write_bytes(urllib.request.urlopen(req, timeout=60).read())
        time.sleep(0.05)
    r, g, b = np.moveaxis(np.asarray(Image.open(f).convert("RGB")).astype(float), -1, 0)
    return r * 256 + g + b / 256 - 32768


def merc(lon, lat, z):
    n = 256 * 2**z
    return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n


rgb = lambda h: np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], float)
OUT.mkdir(parents=True, exist_ok=True)
for name, s in SHEETS.items():
    west, south, east, north = s["box"]
    z = s["zoom"]
    x0, y0 = merc(west, north, z)
    x1, y1 = merc(east, south, z)
    tx, ty = range(int(x0 // 256), int(x1 // 256) + 1), range(int(y0 // 256), int(y1 // 256) + 1)
    h = np.block([[tile(z, x, y) for x in tx] for y in ty])
    h = h[int(y0) - ty[0] * 256 : int(y1) - ty[0] * 256, int(x0) - tx[0] * 256 : int(x1) - tx[0] * 256]
    k = WIDTH / h.shape[1]
    h = nd.zoom(h, k, order=1)
    metres = 156543 * math.cos(math.radians((south + north) / 2)) / 2**z / k
    land = nd.gaussian_filter(h, 0.8)
    sea = nd.gaussian_filter((h <= 0.5).astype(float), 0.8) if s.get("sea") else np.zeros_like(h)
    gy, gx = np.gradient(np.maximum(land, 0) / metres * s["relief"])
    # Nắng chiếu từ tây bắc.
    shade = (0.7 - (-gx * -0.5 + -gy * -0.5) * -1 * 1.0) / np.sqrt(1 + gx**2 + gy**2)
    shade = np.clip(shade / 0.7, 0.45, 1.5)[..., None]
    lo, hi = np.percentile(land[h > 0.5], [2, 99.5])
    t = np.clip((land - lo) / (hi - lo), 0, 1)[..., None]
    for look in ("light", "dark"):
        c = BASE[f"voyage-{look}"] | COLORS[s["place"]][look]
        base = rgb(c["--map-land"]) * 0.7 + rgb(c["--place-far"]) * 0.3
        high, water = rgb(c["--place-far"]) * 0.7 + rgb(c["--place-mid"]) * 0.3, rgb(c["--map-water"])
        img = (base * (1 - t * 0.75) + high * t * 0.75) * (shade if look == "light" else 0.45 + shade * 0.55)
        img = img * (1 - sea[..., None]) + water * sea[..., None]
        Image.fromarray(img.clip(0, 255).astype("uint8")).save(OUT / f"{name}-{look}.webp", quality=72, method=6)
    print(name, h.shape, f"{lo:.0f}..{hi:.0f} m", len(tx) * len(ty), "tiles")
