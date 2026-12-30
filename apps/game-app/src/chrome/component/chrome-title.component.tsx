import {
  CompactMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";
import { AppText, SystemFontContext } from "@suuudokuuu/ui";
import { use } from "react";

import { getBrand } from "../../@generic/util/get-brand.util.ts";

interface Props {
  readonly title: string;
  readonly variant: "label" | "title";
}

export const ChromeTitle = ({ title, variant }: Props) => {
  const isWordmark = title === getBrand().appName;
  const hasSystemFont = use(SystemFontContext) && !isWordmark;

  return (
    <SystemFontContext value={hasSystemFont}>
      <AppText
        accessibilityRole="header"
        adjustsFontSizeToFit
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        minimumFontScale={MetricMinimumFontScaleConstant}
        numberOfLines={1}
        variant={variant}
      >
        {title}
      </AppText>
    </SystemFontContext>
  );
};
