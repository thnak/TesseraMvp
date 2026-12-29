// SPDX-License-Identifier: MIT
export function CountStepper({ label, text, atMin, atMax, onStep }: { label: string; text: string; atMin: boolean; atMax: boolean; onStep: (step: int) => void }) {
  return (
    <View className="stepper" role="group" aria-label={label}>
      <Text className="strong stepper-label">{label}</Text>
      <View role="button" tabIndex={0} aria-label={`Bớt, ${label}`} aria-disabled={atMin} className={atMin ? "btn btn-plain btn-off" : "btn btn-plain btn-live"} onClick={() => onStep(-1)}><Text>−</Text></View>
      <Text className="stepper-value">{text}</Text>
      <View role="button" tabIndex={0} aria-label={`Thêm, ${label}`} aria-disabled={atMax} className={atMax ? "btn btn-plain btn-off" : "btn btn-plain btn-live"} onClick={() => onStep(1)}><Text>+</Text></View>
    </View>
  );
}
