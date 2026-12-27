import { getPositionBit } from "./get-position-bit.util.ts";

export const hasMaskPosition = (mask: number, position: number): boolean =>
  (mask & getPositionBit(position)) !== 0;
