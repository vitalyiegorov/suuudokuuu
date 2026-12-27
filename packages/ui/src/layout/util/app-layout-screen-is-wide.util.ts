import { Breakpoints } from "@suuudokuuu/theme";

import type { AppLayoutInterface } from "../interface/app-layout.interface.ts";

export const appLayoutScreenIsWide = ({
  width,
  height,
}: Pick<AppLayoutInterface, "width" | "height">): boolean =>
  width >= Breakpoints.md && width / height > 1;
