import { Trans, useLingui } from "@lingui/react/macro";
import { Link } from "expo-router";
import { Pressable, View } from "react-native";

import { isPositiveNumber } from "@rnw-community/shared";

import { useTimerText } from "../../@generic/hook/use-timer-text.hook.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { useIsGameStarted } from "../../game/hook/use-is-game-started.hook.ts";
import { useDifficultyStats } from "../../history/hook/use-difficulty-stats.hook.ts";
import { HomeScreenSelectorsEnum } from "../enum/home-screen-selectors.enum.ts";
import { HomeScreenStyles as styles } from "../style/home-screen.style.ts";

import { HomeScreenBestRunMetric } from "./home-screen-best-run-metric.component.tsx";

export const HomeScreenBestRun = () => {
  const { i18n, t } = useLingui();
  const isGameStarted = useIsGameStarted();
  const { bestScore, bestTime } = useDifficultyStats().reduce(
    (best, stats) => (stats.bestScore > best.bestScore ? stats : best),
    {
      bestScore: 0,
      bestTime: 0,
    },
  );
  const bestTimeText = useTimerText(bestTime);

  return !isGameStarted && isPositiveNumber(bestScore) ? (
    <Link asChild href="/scoring">
      <Pressable accessibilityRole="button" style={styles.bestRunLink}>
        <View style={styles.bestRun}>
          <BlackText style={styles.bestRunLabel}>
            <Trans>Your best run</Trans>
          </BlackText>

          <View style={styles.bestRunMetrics}>
            <HomeScreenBestRunMetric label={t`Time`} value={bestTimeText} />
            <HomeScreenBestRunMetric
              label={t`Score`}
              testID={HomeScreenSelectorsEnum.BestScore}
              value={new Intl.NumberFormat(i18n.locales).format(bestScore)}
            />
          </View>
        </View>
      </Pressable>
    </Link>
  ) : null;
};
