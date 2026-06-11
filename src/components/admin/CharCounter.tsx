// Small "12/50" style counter shown in the corner of an input. Purely display —
// the parent owns the value and the maxLength on the field enforces the limit.
export const CharCounter = ({
  value,
  max,
}: {
  value: number;
  max: number;
}) => (
  <span className="pointer-events-none text-xs tabular-nums text-neutral-400">
    {value}/{max}
  </span>
);
