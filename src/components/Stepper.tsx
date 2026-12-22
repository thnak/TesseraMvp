// SPDX-License-Identifier: MIT

type Props = { label: string; value: number; unit: string; min: number; max: number; onChange: (value: number) => void };

export function Stepper({ label, value, unit, min, max, onChange }: Props) {
  return (
    <div className="field" role="group" aria-label={label}>
      <span className="field-label">{label}</span>
      <div className="stepper">
        <button className="button" aria-label={`Bớt một ${unit}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output>{value} {unit}</output>
        <button className="button" aria-label={`Thêm một ${unit}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}
