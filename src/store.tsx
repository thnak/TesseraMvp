// SPDX-License-Identifier: MIT

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Home } from "./data/cost";
import type { Style } from "./data/places";

export type Scheme = "auto" | "light" | "dark" | "high-contrast";
export type Expense = { id: string; label: string; amount: number };
export type Trip = {
  id: string; placeId: string; start: string; days: number; people: number; level: number; home: Home;
  /** Tổng dự tính cho cả nhóm lúc lưu, nghìn đồng. */
  budget: number; expenses: Expense[]; packed: string[];
};
type State = { month: number; budget: number; style: Style | "any"; scheme: Scheme; home: Home; trips: Trip[] };

export const NO_LIMIT = 1_000_000;
const KEY = "voyage";
const initial = (): State => ({ month: (new Date().getMonth() + 1) % 12 + 1, budget: NO_LIMIT, style: "any", scheme: "auto", home: "hanoi", trips: [] });

function load(): State {
  try {
    return { ...initial(), ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return initial();
  }
}

type Store = State & {
  look: "light" | "dark" | "high-contrast";
  set: (patch: Partial<State>) => void;
  editTrip: (id: string, edit: (trip: Trip) => Trip) => void;
  reset: () => void;
};
const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(load);
  const [night, setNight] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(state)), [state]);
  useEffect(() => {
    const query = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setNight(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const look = state.scheme === "auto" ? (night ? "dark" : "light") : state.scheme;
  useEffect(() => void (document.documentElement.className = `theme-${look}`), [look]);

  const set = (patch: Partial<State>) => setState((s) => ({ ...s, ...patch }));
  const editTrip: Store["editTrip"] = (id, edit) => setState((s) => ({ ...s, trips: s.trips.map((t) => (t.id === id ? edit(t) : t)) }));
  return <Context.Provider value={{ ...state, look, set, editTrip, reset: () => setState(initial()) }}>{children}</Context.Provider>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("useStore phải nằm trong StoreProvider");
  return store;
}
