// oxlint-disable-next-line no-bitwise -- converts a zero-based position in a unit into its single-bit mask representation
export const getPositionBit = (position: number): number => 1 << position;
