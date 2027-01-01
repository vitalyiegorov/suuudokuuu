import { useLingui } from "@lingui/react/macro";
import {
  AppMetricStrip,
  AppMetricStripValueItem,
  AppPressable,
  AppRow,
  useAppLayout,
} from "@suuudokuuu/ui";
import { Link } from "expo-router";

import { isPositiveNumber } from "@rnw-community/shared";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { DisclosureChevron } from "../../chrome/component/disclosure-chevron.component.tsx";
import { useIsGameStarted } from "../../game/hook/use-is-game-started.hook.ts";
import { useDifficultyStats } from "../../history/hook/use-difficulty-stats.hook.ts";
import { HomeScreenSelectorsEnum } from "../enum/home-screen-selectors.enum.ts";
import { HomeScreenStyles as styles } from "../style/home-screen.style.ts";

export const HomeScreenBestRun = () => {
  const { i18n, t } = useLingui();
  const { width } = useAppLayout();
  const isGameStarted = useIsGameStarted();
  const { bestScore, bestTime } = useDifficultyStats().reduce(
    (best, stats) => (stats.bestScore > best.bestScore ? stats : best),
    {
      bestScore: 0,
      bestTime: 0,
    },
  );
  const bestTimeText = useTimerText(bestTime);

  const metrics = (
    <>
      <AppMetricStrip style={styles.bestRunMetrics(width)}>
        <AppMetricStripValueItem label={t`Time`} size="md" value={bestTimeText} />
        <AppMetricStripValueItem
          label={t`Score`}
          size="md"
          testID={HomeScreenSelectorsEnum.BestScore}
          value={new Intl.NumberFormat(i18n.locales).format(bestScore)}
        />
      </AppMetricStrip>
      <DisclosureChevron />
    </>
  );

  return !isGameStarted && isPositiveNumber(bestScore) ? (
    <Link asChild href="/scoring">
      <AppPressable accessibilityRole="button">
        <AppRow style={styles.bestRun} title={t`Your best run`} trailing={metrics} />
      </AppPressable>
    </Link>
  ) : null;
};
