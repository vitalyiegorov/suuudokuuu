import type { CustomThemeIdType } from "../type/custom-theme-id.type.ts";

export const isCustomThemeId = (value: string): value is CustomThemeIdType =>
  value.startsWith("custom-");
