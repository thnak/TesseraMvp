# SPDX-License-Identifier: MIT
# Cắt ảnh trong design/photos thành ảnh dùng trong app (public/photos).
#   Banner: <nơi>-back.webp là cả ảnh, <nơi>-front.webp là ảnh đã bỏ trời, để tên địa danh nằm giữa hai lớp.
#   Thẻ bài: <điểm>.webp. Điểm dừng trong hành trình: <điểm>-big.webp và -pin.webp
# Nguồn và giấy phép của từng ảnh nằm ở src/data/photos.ts. Cần: pip install pillow numpy scipy
# Chạy: python design/build-photos.py
import re
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, OUT = Path(__file__).parent / "photos", Path(__file__).parent.parent / "public" / "photos"
W, H = 1920, 1080


def light(a):
    return a @ np.array([0.299, 0.587, 0.114])


# Với mỗi nơi: số hàng thêm phía trên (âm là cắt bớt), cắt trái, và điều kiện một điểm ảnh là trời.
# Khoảng thêm được chọn để đỉnh núi của cả sáu ảnh nằm gần cùng một độ cao.
PLACES = {
    "ha-giang": (130, 0, lambda r, g, b, l: (b > r + 25) & (l > 95)),
    "sahara": (250, 0, lambda r, g, b, l: r - b < 45),
    "uluru": (-350, 0, lambda r, g, b, l: (r - b < 40) & (l > 120)),
    "iceland": (-80, 0, lambda r, g, b, l: (l > 186) | ((b > r + 30) & (b > g + 12) & (l > 120))),
    "patagonia": (125, 0, lambda r, g, b, l: (r - b < 12) & (l > 112)),
    "banff": (265, 170, lambda r, g, b, l: (b > r + 4) & (l > 150)),
}


def extend(a, rows):
    if rows <= 0:
        return a[-rows:]
    # Lấy màu trời ở mép trên, làm mượt theo chiều ngang, rồi hòa dần vào ảnh thật để không thấy đường nối hay sọc.
    top = nd.gaussian_filter1d(np.median(a[:40], axis=0), 260, axis=0, mode="nearest")
    blend = 150
    grain = nd.gaussian_filter(np.random.default_rng(1).normal(0, 4, (rows + blend, a.shape[1])), 0.8)[..., None]
    out = np.concatenate([np.repeat(top[None], rows, 0), a])
    fade = (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, blend)))[:, None, None]
    # Chỉ hòa ở chỗ gần màu trời, để không làm nhòe đỉnh núi nằm sát mép trên.
    near = np.clip(1.6 - np.abs(a[:blend] - top[None]).max(-1, keepdims=True) / 60, 0, 1)
    out[rows : rows + blend] += (top[None] - a[:blend]) * (1 - fade) * near
    out[: rows + blend] += grain * np.concatenate([np.ones((rows, 1, 1)), 1 - fade])
    return out


def sky_of(a, rule):
    soft = nd.gaussian_filter(a, (1.2, 1.2, 0))
    mask = rule(soft[..., 0], soft[..., 1], soft[..., 2], light(soft))
    # Chỉ giữ khoảng rộng, để khe tuyết sáng trên núi không bị nối liền với trời.
    core = nd.binary_erosion(mask, iterations=11, border_value=1)
    mask &= nd.binary_dilation(core, iterations=14)
    label, _ = nd.label(mask)
    mask = np.isin(label, np.unique(label[0][label[0] > 0]))
    # Mây hoặc chim lọt giữa trời vẫn là trời.
    land, n = nd.label(~mask)
    size = nd.sum(~mask, land, range(1, n + 1))
    for i, s in enumerate(size, 1):
        if s < 9000:
            mask[land == i] = True
    return mask


OUT.mkdir(parents=True, exist_ok=True)
for name, (rows, left, rule) in PLACES.items():
    a = np.asarray(Image.open(SRC / f"{name}.jpg").convert("RGB")).astype(float)[:, left:]
    a = extend(a, rows)[: round(a.shape[1] * H / W)]
    im = Image.fromarray(a.clip(0, 255).astype("uint8")).resize((W, H), Image.LANCZOS)
    im.save(OUT / f"{name}-back.webp", quality=82, method=6)
    sky = sky_of(np.asarray(im).astype(float), rule)
    alpha = nd.gaussian_filter(nd.binary_erosion(~sky, border_value=1).astype(float), 0.9)
    front = np.dstack([np.asarray(im), (alpha * 255).astype("uint8")])
    Image.fromarray(front, "RGBA").save(OUT / f"{name}-front.webp", quality=82, method=6)
    print(name, f"{sky.mean():.0%}")

CROP = {"vong-tron-vang": 0.45, "cot-co-lung-cu": 0.3}
# Ảnh nào thuộc điểm dừng hay thẻ bài thì đọc từ danh sách nguồn, để chỉ sinh đúng cỡ cần dùng.
USED = {}
for line in (SRC.parent.parent / "src" / "data" / "photos.ts").read_text("utf8").splitlines():
    if m := re.search(r'file: "([^"]+)"', line):
        USED[m[1]] = ("sight:" in line, "stop:" in line)


def crop(im, ratio, size, name, suffix=""):
    w, h = im.size
    cw, ch = min(w, h * ratio), min(h, w / ratio)
    x, y = (w - cw) / 2, (h - ch) * CROP.get(name, 0.5)
    im.resize(size, Image.LANCZOS, (x, y, x + cw, y + ch)).save(OUT / f"{name}{suffix}.webp", quality=80, method=6)


for f in sorted(SRC.glob("*.jpg")):
    if f.stem in PLACES:
        continue
    im = Image.open(f).convert("RGB")
    sight, stop = USED[f.stem]
    if sight:
        crop(im, 1.3, (640, 492), f.stem)
    if stop:
        crop(im, 1.6, (1280, 800), f.stem, "-big")
        crop(im, 1, (160, 160), f.stem, "-pin")
