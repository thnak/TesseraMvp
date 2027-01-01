// SPDX-License-Identifier: MIT
// `vt` ghép cảnh ở trang trước với cảnh ở trang sau khi đổi trang; rỗng khi không ghép.
export function Scene({ cls, back, front, title, tcls, vt }: { cls: string; back: string; front: string; title: string; tcls: string; vt: string }) {
  return (
    <View className={cls} aria-hidden={true} viewTransitionName={vt}>
      {back !== "" && <img className="scene-layer" src={back} alt="" />}
      <Text className={tcls}>{title}</Text>
      {front !== "" && <img className="scene-layer" src={front} alt="" />}
    </View>
  );
}
