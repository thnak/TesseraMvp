// SPDX-License-Identifier: MIT
import { useService } from "tessera";
import { Checkbox } from "tessera-ui/Checkbox";

export function PackRow({ k, name, on }: { k: int; name: string; on: boolean }) {
  const voyage = useService<VoyageService>();
  return (
    <Checkbox label={name} controlled={true} checked={on} onToggle={() => voyage.toggle_pack(k)}>
      <Text>{name}</Text>
    </Checkbox>
  );
}
