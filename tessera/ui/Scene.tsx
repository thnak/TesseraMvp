// SPDX-License-Identifier: MIT
import { useReducedMotion } from "tessera";

// `vt` ghép cảnh ở trang trước với cảnh ở trang sau khi đổi trang; rỗng khi không ghép.
// `depth` chọn kiểu trôi khi cuộn của bản mẫu: 0 đứng yên, 1 ảnh đầu trang điểm đến, 2 ảnh đầu hành trình.
export function Scene({ cls, back, front, title, tcls, vt, scroll, depth }: { cls: string; back: string; front: string; title: string; tcls: string; vt: string; scroll: float; depth: int }) {
  const still = useReducedMotion();
  const p = still || back === "" || depth === 0 ? 0.0 : Math.min(1.0, scroll / (depth === 2 ? 700.0 : 440.0));
  const backY = p * (depth === 2 ? 120.0 : 28.0);
  const titleY = p * (depth === 2 ? 230.0 : 70.0);
  const titleScale = depth === 2 ? 1.0 - 0.1 * p : 1.0;
  const frontScale = depth === 2 ? 1.0 + 0.14 * p : 1.0;
  return (
    <View className={cls} aria-hidden={true} viewTransitionName={vt}>
      {back !== "" && <img className="scene-layer" src={back} alt="" style={{ transform: `translateY(${backY}px)` }} />}
      <Text className={tcls} style={{ transform: `translateY(${titleY}px) scale(${titleScale})` }}>{title}</Text>
      {front !== "" && <img className="scene-layer scene-front" src={front} alt="" style={{ transform: `scale(${frontScale})` }} />}
    </View>
  );
}
