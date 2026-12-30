import { Trans, useLingui } from "@lingui/react/macro";
import { AppSection, AppText, AppTileGrid } from "@suuudokuuu/ui";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";
import { TechniqueTile } from "../../challenge/component/technique-tile.component.tsx";
import { HistoryTechniquesSelectorsEnum } from "../enum/history-techniques-selectors.enum.ts";
import { HistoryTechniquesStyles as styles } from "../style/history-techniques.style.ts";
import { historyGetTechniqueUsageList } from "../util/history-get-technique-usage-list.util.ts";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

interface Props {
  readonly techniqueUsageCounts: Partial<Record<SolutionTechniqueEnum, number>>;
}

export const HistoryTechniques = ({ techniqueUsageCounts }: Props) => {
  const { i18n, t } = useLingui();
  const usageList = historyGetTechniqueUsageList(techniqueUsageCounts);
  const [bestTechniqueUsage] = usageList;

  if (!isDefined(bestTechniqueUsage)) {
    return null;
  }

  const gridUsageList = [...usageList].sort(
    (first, second) => second.count - first.count || second.seValue - first.seValue,
  );
  const bestTechniqueLabel = i18n._(techniqueLabelsConstant[bestTechniqueUsage.technique]);

  return (
    <AppSection testID={HistoryTechniquesSelectorsEnum.Root} title={t`Your arsenal`}>
      <View style={styles.content}>
        <AppText
          numberOfLines={2}
          testID={HistoryTechniquesSelectorsEnum.BestTechnique}
          tone="hint"
          variant="caption"
        >
          <Trans>Best technique</Trans>
          {" · "}
          <AppText variant="captionStrong">{bestTechniqueLabel}</AppText>
        </AppText>

        <AppTileGrid>
          {gridUsageList.map(({ count, technique }) => (
            <TechniqueTile
              count={count}
              key={technique}
              technique={technique}
              testID={`${HistoryTechniquesSelectorsEnum.Tile}.${technique}`}
            />
          ))}
        </AppTileGrid>
      </View>
    </AppSection>
  );
};
