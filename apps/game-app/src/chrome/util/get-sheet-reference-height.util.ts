import { IsPadConstant } from "../../@generic/constant/is-pad.constant.ts";

const PadSheetHeight = 620;

export const getSheetReferenceHeight = (windowHeight: number): number =>
  IsPadConstant ? Math.min(PadSheetHeight, windowHeight) : windowHeight;
