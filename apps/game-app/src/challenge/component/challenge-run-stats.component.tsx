import { useLingui } from "@lingui/react/macro";
import { AppTile, AppTileGrid } from "@suuudokuuu/ui";
import LucideCamera from "lucide-react-native/icons/camera";
import LucideDoorOpen from "lucide-react-native/icons/door-open";
import LucidePencil from "lucide-react-native/icons/pencil";
import LucideShieldCheck from "lucide-react-native/icons/shield-check";
import { use } from "react";

import { isPositiveNumber } from "@rnw-community/shared";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { ChallengeMaxTechniqueTilesConstant } from "../constant/challenge-max-technique-tiles.constant.ts";
import { ChallengeRunStatsSelectorsEnum } from "../enum/challenge-run-stats-selectors.enum.ts";
import { getChallengeTechniqueSummary } from "../util/get-challenge-technique-summary.util.ts";

import { TechniqueTile } from "./technique-tile.component.tsx";

import type { ChallengeRunSummaryInterface } from "../interface/challenge-run-summary.interface.ts";

const IconSize = 28;

interface Props {
  readonly summary: ChallengeRunSummaryInterface;
}

export const ChallengeRunStats = ({ summary }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  const { awaySeconds, exitCount, pencilCount, screenshotCount, techniqueEvents } = summary;

  const iconColor = theme.colors.text.primary;
  const hasExits = isPositiveNumber(exitCount);
  const hasScreenshots = isPositiveNumber(screenshotCount);

  const cleanRunTile =
    hasExits || hasScreenshots ? null : (
      <AppTile label={t`Stayed in app`} testID={ChallengeRunStatsSelectorsEnum.CleanRunTile}>
        <LucideShieldCheck color={iconColor} size={IconSize} />
      </AppTile>
    );
  const exitsTile = hasExits ? (
    <AppTile
      count={exitCount}
      label={t`${awaySeconds}s away`}
      testID={ChallengeRunStatsSelectorsEnum.ExitsTile}
    >
      <LucideDoorOpen color={iconColor} size={IconSize} />
    </AppTile>
  ) : null;
  const screenshotsTile = hasScreenshots ? (
    <AppTile
      count={screenshotCount}
      label={t`Screenshots`}
      testID={ChallengeRunStatsSelectorsEnum.ScreenshotsTile}
    >
      <LucideCamera color={iconColor} size={IconSize} />
    </AppTile>
  ) : null;
  const pencilTile = isPositiveNumber(pencilCount) ? (
    <AppTile
      count={pencilCount}
      label={t`Pencil marks`}
      testID={ChallengeRunStatsSelectorsEnum.PencilTile}
    >
      <LucidePencil color={iconColor} size={IconSize} />
    </AppTile>
  ) : null;
  const techniqueTiles = getChallengeTechniqueSummary(techniqueEvents)
    .slice(0, ChallengeMaxTechniqueTilesConstant)
    .map((item) => (
      <TechniqueTile
        count={item.count}
        key={item.technique}
        technique={item.technique}
        testID={`${ChallengeRunStatsSelectorsEnum.TechniqueTile}.${item.technique}`}
      />
    ));

  return (
    <AppTileGrid testID={ChallengeRunStatsSelectorsEnum.Root}>
      {cleanRunTile}
      {exitsTile}
      {screenshotsTile}
      {pencilTile}
      {techniqueTiles}
    </AppTileGrid>
  );
};
