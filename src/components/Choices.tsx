// SPDX-License-Identifier: MIT

type Option<T> = { value: T; name: string; note?: string };
type Props<T> = { label: string; hideLabel?: boolean; options: Option<T>[]; value: T; onChange: (value: T) => void };

/** Nhóm nút chọn một. Dùng radio thật nên phím mũi tên và trình đọc màn hình hoạt động sẵn. */
export function Choices<T extends string | number>({ label, hideLabel, options, value, onChange }: Props<T>) {
  return (
    <fieldset className="choices">
      <legend className={hideLabel ? "hidden" : undefined}>{label}</legend>
      <div className="choices-row">
        {options.map((o) => (
          <label key={o.value} className={o.note ? "choice choice-tall" : "choice"}>
            <input type="radio" name={label} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span>{o.name}</span>
            {o.note && <span className="small">{o.note}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
