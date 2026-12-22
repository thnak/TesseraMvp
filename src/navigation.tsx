// SPDX-License-Identifier: MIT

import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";

let settled: (() => void) | undefined;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Chuyển trang kèm view transition, nhờ đó cảnh trong thẻ phóng lên thành cảnh đầu trang. */
export function useGo() {
  const navigate = useNavigate();
  return (to: string, options?: { replace?: boolean }) => {
    if (!document.startViewTransition || reduced()) return void navigate(to, options);
    document.startViewTransition(() => new Promise<void>((resolve) => {
      settled = resolve;
      setTimeout(resolve, 400);
      navigate(to, options);
    }));
  };
}

/** Đặt một lần trong App: báo khi trang mới đã vẽ, và giữ vị trí cuộn khi quay lại. */
export function RouteSettled() {
  const location = useLocation();
  const type = useNavigationType();
  const positions = useRef(new Map<string, number>());
  // Địa chỉ gõ tay luôn có key "default", nên phải ghép thêm đường dẫn.
  const spot = location.key + location.pathname;
  useLayoutEffect(() => {
    window.scrollTo(0, type === "POP" ? positions.current.get(spot) ?? 0 : 0);
    settled?.();
    settled = undefined;
    const remember = () => positions.current.set(spot, window.scrollY);
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [spot, type]);
  return null;
}
