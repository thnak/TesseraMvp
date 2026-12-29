// SPDX-License-Identifier: MIT
export function NavItem({ label, on, onPick }: { label: string; on: boolean; onPick: () => void }) {
  return (
    <View role="button" tabIndex={0} aria-label={label} aria-current={on ? "page" : "false"} className={on ? "nav-link nav-on" : "nav-link"} onClick={() => onPick()}>
      <Text>{label}</Text>
    </View>
  );
}
