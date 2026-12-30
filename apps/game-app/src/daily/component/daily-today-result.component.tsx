import { useLingui } from "@lingui/react/macro";
import { AppText } from "@suuudokuuu/ui";
import LucideCheck from "lucide-react-native/icons/check";
import { use } from "react";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DailyTodayResultSelectorsEnum } from "../enum/daily-today-result-selectors.enum.ts";
import { DailyTodayResultStyles as styles } from "../style/daily-today-result.style.ts";

import { DailyTodayResultStats } from "./daily-today-result-stats.component.tsx";

import type { DifficultyEnum } from "@suuudokuuu/generator";
import type { DailyResultType } from "@suuudokuuu/progress";

const TickIconSize = 13;
const TickStrokeWidth = 3;

interface Props {
  readonly difficulty: DifficultyEnum | undefined;
  readonly result: DailyResultType | undefined;
}

export const DailyTodayResult = ({ difficulty, result }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  const tickStyles = [styles.tick, { backgroundColor: applyColorAlpha(theme.colors.accent, 1) }];
  const difficultyLabel = t(getDifficultyMessage(difficulty));

  return (
    <View style={styles.root} testID={DailyTodayResultSelectorsEnum.Root}>
      <View style={styles.titleRow}>
        <View style={tickStyles}>
          <LucideCheck
            color={theme.colors.background}
            size={TickIconSize}
            strokeWidth={TickStrokeWidth}
          />
        </View>

        <AppText numberOfLines={1} style={styles.title} variant="label">
          {t`Solved today · ${difficultyLabel}`}
        </AppText>
      </View>

      {isDefined(result) ? <DailyTodayResultStats result={result} /> : null}
    </View>
  );
};
