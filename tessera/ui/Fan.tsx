import { useReducedMotion } from "tessera";

// Bộ thẻ xòe như bản mẫu (@keyframes deck-fan): thẻ càng xa giữa hàng càng nghiêng và lún xuống.
// `k` là thứ tự thẻ, `x` là độ cuộn ngang, `width` là bề ngang hàng. Thẻ rộng 260, cách nhau 16.
export function Fan({ k, x, width, children }: { k: int; x: float; width: float; children: React.ReactNode }) {
  const still = useReducedMotion();
  const raw = (float(k) * 276.0 - x) / (width * 0.5 + 130.0);
  const d = still || width <= 0.0 ? 0.0 : Math.max(-1.0, Math.min(1.0, raw));
  const a = d < 0.0 ? 0.0 - d : d;
  const drop = a < 0.5 ? a * 92.0 : 46.0 + (a - 0.5) * 208.0;
  return (
    <View className="deck-fan" style={{ transform: `translateY(${drop}px) rotate(${30.0 * d}deg) scale(${1.0 - 0.14 * a})` }}>
      {children}
    </View>
  );
}
