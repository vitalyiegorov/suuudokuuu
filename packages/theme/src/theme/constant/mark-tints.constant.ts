import type { MarkColorsInterface } from "../interface/mark-colors.interface.ts";

export const MarkTintsConstant: Record<"light" | "dark" | "deep", MarkColorsInterface> = {
  light: { blue: "#8fb0f8", yellow: "#fcf2a3", purple: "#ecc2ee", orange: "#fdb47e" },
  dark: { blue: "#002b73", yellow: "#4e3804", purple: "#411445", orange: "#4a0f03" },
  deep: { blue: "#072166", yellow: "#3d2b00", purple: "#32143b", orange: "#380d04" },
};
