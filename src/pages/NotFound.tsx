// SPDX-License-Identifier: MIT

import { useGo } from "../navigation";

export function NotFound() {
  const go = useGo();
  return (
    <main className="page">
      <h1>Không tìm thấy trang này</h1>
      <div className="empty">
        <p>Địa chỉ có thể đã sai, hoặc chuyến đi đã bị xóa.</p>
        <button className="button primary" onClick={() => go("/")}>Về trang Khám phá</button>
      </div>
    </main>
  );
}
