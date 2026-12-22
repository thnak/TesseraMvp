// SPDX-License-Identifier: MIT

import { Scene } from "../components/Scene";
import { SeasonLegend, SeasonStrip, Verdict } from "../components/Season";
import { PLACES } from "../data/places";

const ROLES = [
  ["accent", "on-accent", "Việc bấm được"], ["best", "on-best", "Mùa đẹp nhất"], ["best-subtle", "on-best-subtle", "Đi được"],
  ["season-avoid", "surface", "Nên tránh"], ["success", "on-success", "Đã xong"], ["warning", "on-warning", "Cần lưu ý"],
  ["danger", "on-danger", "Lỗi, xóa"], ["surface", "on-surface", "Nền chính"], ["surface-raised", "on-surface", "Khối phụ"], ["surface-sunken", "on-surface", "Nền lùi"],
];
const CHIPS = ["accent", "place-title", "place-sky-top", "place-far", "place-mid", "place-ground", "surface-raised"];

/** Bảng thiết kế cho người làm giao diện, mở bằng #/board. Không có trong menu. */
export function Board() {
  return (
    <main className="page stack">
      <h1 className="hero">Bảng thiết kế Voyage</h1>
      <section><h2>Màu theo ý nghĩa</h2>
        <div className="swatches">{ROLES.map(([bg, fg, name]) => <div key={bg} style={{ background: `var(--${bg})`, color: `var(--${fg})` }}><strong>{name}</strong><span className="small">--{bg}</span></div>)}</div>
      </section>
      <section><h2>Bảng màu từng nơi, ngày và đêm</h2>
        <div className="cards">{PLACES.map((p) => <div key={p.id}>{(["light", "dark"] as const).map((look) => (
          <div key={look} className={`themed board-place place-${p.id}-${look}`}><Scene place={p} size="card" look={look} /><div className="chips">{CHIPS.map((c) => <i key={c} style={{ background: `var(--${c})` }} />)}</div><button className="button primary">Lên chuyến đi này</button></div>
        ))}</div>)}</div>
      </section>
      <section><h2>Chữ</h2>
        <p className="hero">Đi đâu, khi nào?</p><h1>Tên trang, 36</h1><p className="kpi">5.900.000 ₫</p><h2>Tiêu đề khối, 20</h2><p>Nội dung, 16. Đủ dấu tiếng Việt: ừ, ẫ, ộ, ỹ, đ.</p><p className="small muted">Chú thích, 13.</p>
      </section>
      <section><h2>Mùa</h2><SeasonStrip season={PLACES[0].season} month={4} /><SeasonLegend /><div className="row"><Verdict season="best" month={4} /><Verdict season="ok" month={5} /><Verdict season="avoid" month={7} /></div></section>
      <section><h2>Thông báo</h2><p className="note">Thông tin thường.</p><p className="note note-warning">Mưa lớn, đường đèo dễ sạt lở.</p><p className="note note-danger">Ngày đi phải sau hôm nay. Hãy chọn lại ngày.</p></section>
    </main>
  );
}
