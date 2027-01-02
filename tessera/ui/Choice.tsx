// SPDX-License-Identifier: MIT
export function Choice({ label, note, on, onPick }: { label: string; note: string; on: boolean; onPick: () => void }) {
  return (
    <View role="radio" tabIndex={0} aria-label={label} aria-checked={on} className={note !== "" ? (on ? "choice choice-tall choice-on" : "choice choice-tall") : on ? "choice choice-on" : "choice"} onClick={() => onPick()}>
      <Text>{label}</Text>
      {note !== "" && <Text className="choice-note">{note}</Text>}
    </View>
  );
}
