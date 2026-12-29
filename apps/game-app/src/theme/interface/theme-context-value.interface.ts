import type { ColorSchemaEnum } from "@suuudokuuu/progress";
import type { ThemeInterface } from "@suuudokuuu/theme";

export interface ThemeContextValueInterface {
  readonly colorScheme: ColorSchemaEnum;
  readonly theme: ThemeInterface;
}
