import { ColorSchemaEnum } from "@suuudokuuu/progress";
import { createContext } from "react";

import { BWTheme } from "../constant/bw-theme.constant.ts";

import type { ThemeContextValueInterface } from "../interface/theme-context-value.interface.ts";

export const ThemeContext = createContext<ThemeContextValueInterface>({
  colorScheme: ColorSchemaEnum.Light,
  theme: BWTheme[ColorSchemaEnum.Light],
});
