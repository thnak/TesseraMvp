// SPDX-License-Identifier: MIT

import { useRef } from "react";
import { Link } from "react-router-dom";
import { Choices } from "../components/Choices";
import { HOMES, type Home } from "../data/cost";
import { useStore } from "../store";

export function Settings() {
  const { scheme, home, trips, set, reset } = useStore();
  const confirm = useRef<HTMLDialogElement>(null);
  return (
    <main className="page stack">
      <h1>Cài đặt</h1>
      <section>
        <Choices label="Giao diện" value={scheme} onChange={(s) => set({ scheme: s })} options={[{ value: "auto", name: "Theo máy" }, { value: "light", name: "Sáng" }, { value: "dark", name: "Tối" }, { value: "high-contrast", name: "Tương phản cao" }]} />
        <p>Bản tối chuyển cảnh của từng nơi sang ban đêm.</p>
      </section>
      <section>
        <Choices label="Bạn thường xuất phát từ" value={home} onChange={(h) => set({ home: h })} options={(Object.keys(HOMES) as Home[]).map((h) => ({ value: h, name: HOMES[h].name }))} />
        <p>Dùng để tính tiền đi lại và vẽ đường bay.</p>
      </section>
      <section>
        <h2>Dữ liệu trên máy này</h2>
        <p className="lead">{trips.length === 0 ? "Bạn chưa lưu chuyến nào." : `Đang lưu ${trips.length} chuyến đi.`} Mọi thứ chỉ nằm trên máy của bạn, không gửi đi đâu.</p>
        <div><button className="button" onClick={() => confirm.current?.showModal()}>Xóa hết và làm lại từ đầu</button></div>
      </section>
      <section>
        <h2>Về Voyage</h2>
        <p><Link to="/about">Số liệu lấy từ đâu và giấy phép</Link></p>
      </section>
      <dialog ref={confirm} aria-labelledby="reset-title">
        <h2 id="reset-title">Xóa hết dữ liệu?</h2>
        <p>Mọi chuyến đi và lựa chọn của bạn sẽ mất. Không lấy lại được.</p>
        <form method="dialog" className="row"><button className="button">Giữ lại</button><button type="button" className="button destructive" onClick={() => { reset(); confirm.current?.close(); }}>Xóa hết</button></form>
      </dialog>
    </main>
  );
}
