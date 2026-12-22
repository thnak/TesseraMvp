// SPDX-License-Identifier: MIT

import type { Mode } from "../data/journeys";

const PATHS: Record<Mode, string> = {
  walk: "M13 4.5a1.5 1.5 0 1 0 .01 0M12 9l-1 6 3 2 1 4M11 15l-3 6M8 13l1-3 3-1 2 3h3",
  motorbike: "M6 20a3 3 0 1 0-.01 0M18 20a3 3 0 1 0-.01 0M6 17l4-5h5l3 5M10 12H6M13 7h2l1 5",
  car: "M3 17v-4l3-1 2-5h8l2 5 3 1v4zM8 12h8M7.5 19a2 2 0 1 0-.01 0M16.5 19a2 2 0 1 0-.01 0",
  bus: "M4 17V6h16v11zM4 12h16M12 6v6M8 19.5a1.5 1.5 0 1 0-.01 0M16 19.5a1.5 1.5 0 1 0-.01 0",
  train: "M6 17V5h12v12zM6 11h12M8 17l-2 4M16 17l2 4M9.5 14h.01M14.5 14h.01",
  plane: "M9.500 12.500L3 9l1.500-1.500L12 9l5-5q3-1.500 2.800 1L15 11l1.500 7.500L15 20l-3.500-6.500L8 17v3l-1.500 1-1.500-3-3-1.500L3 15h3z",
  boat: "M3 15h18l-3 5H6zM12 15V4l6 8h-6",
  camel: "M5 21v-7q0-3 2-4 1-5 3.500-5T14 10q2 2 3.500 0L19 5q2-2 3 .500M14 13v8M8.500 14v7M11 14v7M5 14h9",
  cable: "M3 7l18-4M12 5v5M6 10h12v9H6zM6 14h12",
};

/** Biểu tượng 24 × 24, vẽ bằng nét. Dùng bên trong một thẻ svg. */
export const ModeIcon = ({ mode }: { mode: Mode }) => <path className="mode-icon" d={PATHS[mode]} />;
