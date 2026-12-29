// SPDX-License-Identifier: MIT
export function Btn({ label, kind, disabled, onPress }: { label: string; kind?: string; disabled?: boolean; onPress: () => void }) {
  return (
    <View role="button" tabIndex={0} aria-label={label} aria-disabled={disabled} className={`btn btn-${kind} ${disabled ? "btn-off" : "btn-live"}`} onClick={() => !disabled && onPress()}>
      <Text className="btn-text">{label}</Text>
    </View>
  );
}
