// SPDX-License-Identifier: MIT

import type { Season } from "../data/places";

export const SEASON_NAME: Record<Season, string> = { best: "đẹp nhất", ok: "đi được", avoid: "nên tránh" };

export function Verdict({ season, month }: { season: Season; month: number }) {
  return <span className={`verdict verdict-${season}`}>Tháng {month}: {SEASON_NAME[season]}</span>;
}

type StripProps = { season: Season[]; month: number; onPick?: (month: number) => void };

/** Dải 12 tháng: cột cao là đẹp nhất, cột vừa là đi được, cột thấp là nên tránh. */
export function SeasonStrip({ season, month, onPick }: StripProps) {
  const cell = (s: Season, i: number) => (
    <>
      <span className={`strip-bar strip-${s}`} />
      <span className={i + 1 === month ? "strip-label strip-now" : "strip-label"}>{i + 1}</span>
    </>
  );
  if (onPick) {
    return (
      <div className="strip strip-pick">
        {season.map((s, i) => (
          <button key={i} aria-label={`Tháng ${i + 1}, ${SEASON_NAME[s]}`} aria-pressed={i + 1 === month} onClick={() => onPick(i + 1)}>{cell(s, i)}</button>
        ))}
      </div>
    );
  }
  return (
    <div className="strip" role="img" aria-label={season.map((s, i) => `Tháng ${i + 1} ${SEASON_NAME[s]}`).join(", ")}>
      {season.map((s, i) => <div key={i}>{cell(s, i)}</div>)}
    </div>
  );
}

export function SeasonLegend() {
  return (
    <p className="legend small">
      {(["best", "ok", "avoid"] as const).map((s) => <span key={s}><i className={`strip-bar strip-${s}`} />{SEASON_NAME[s]}</span>)}
    </p>
  );
}
