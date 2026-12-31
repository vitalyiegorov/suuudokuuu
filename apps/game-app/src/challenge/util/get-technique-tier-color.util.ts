import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { ChallengeTechniqueTierEnum } from "../enum/challenge-technique-tier.enum.ts";

import type { ThemeInterface } from "@suuudokuuu/theme";

type TierColorSurface = "default" | "inverted";
type TierColorResolver = (theme: Pick<ThemeInterface, "colors">) => string;

const InvertedAdvancedTierColor = "rgb(128, 138, 255)";

const tierColorResolvers: Record<
  TierColorSurface,
  Record<ChallengeTechniqueTierEnum, TierColorResolver>
> = {
  default: {
    [ChallengeTechniqueTierEnum.Guess]: (theme) => theme.colors.danger,
    [ChallengeTechniqueTierEnum.Advanced]: (theme) => applyColorAlpha(theme.colors.accent, 1),
    [ChallengeTechniqueTierEnum.Clever]: (theme) => theme.colors.text.primary,
    [ChallengeTechniqueTierEnum.Basic]: (theme) => theme.colors.candidate.text,
  },
  inverted: {
    [ChallengeTechniqueTierEnum.Guess]: (theme) => theme.colors.danger,
    [ChallengeTechniqueTierEnum.Advanced]: () => InvertedAdvancedTierColor,
    [ChallengeTechniqueTierEnum.Clever]: (theme) => theme.colors.inkText,
    [ChallengeTechniqueTierEnum.Basic]: (theme) => theme.colors.overlayDark,
  },
};

export const getTechniqueTierColor = (
  tier: ChallengeTechniqueTierEnum,
  theme: Pick<ThemeInterface, "colors">,
  surface: TierColorSurface = "default",
): string => tierColorResolvers[surface][tier](theme);
