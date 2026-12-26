import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/react/macro';
import { use } from 'react';
import { Text, View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { techniqueLabelsConstant } from '../../@generic/constant/technique-labels.constant.ts';
import { formatSeRatingValue } from '../../@generic/util/format-se-rating-value.util.ts';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { HistoryTechniquesSelectorsEnum } from '../enum/history-techniques-selectors.enum.ts';
import { HistoryTechniquesStyles as styles } from '../style/history-techniques.style.ts';
import { historyGetTechniqueUsageList } from '../util/history-get-technique-usage-list.util.ts';

import { HistorySectionTitle } from './history-section-title.component.tsx';
import { HistoryTechniqueTile } from './history-technique-tile.component.tsx';

import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import type { ReactNode } from 'react';

const HistoryTechniqueTilesPerRow = 4;

interface Props {
    readonly techniqueUsageCounts: Partial<Record<SolutionTechniqueEnum, number>>;
}

export const HistoryTechniques = ({ techniqueUsageCounts }: Props) => {
    const { theme } = use(ThemeContext);
    const { _ } = useLingui();
    const usageList = historyGetTechniqueUsageList(techniqueUsageCounts);
    const [bestTechniqueUsage] = usageList;

    if (!isDefined(bestTechniqueUsage)) {
        return null;
    }

    const gridUsageList = [...usageList].sort((first, second) => second.count - first.count || second.seValue - first.seValue);
    const bestTechniqueLabel = _(techniqueLabelsConstant[bestTechniqueUsage.technique]);
    const seValueText = formatSeRatingValue(bestTechniqueUsage.seValue, false);
    const summaryStyles = [styles.summary, { color: theme.colors.text.hint }];
    const summaryNameStyles = [styles.summaryName, { color: theme.colors.text.primary }];

    const rows: ReactNode[][] = [];
    for (let index = 0; index < gridUsageList.length; index += HistoryTechniqueTilesPerRow) {
        const tiles = gridUsageList
            .slice(index, index + HistoryTechniqueTilesPerRow)
            .map(usage => (
                <HistoryTechniqueTile
                    key={usage.technique}
                    testID={`${HistoryTechniquesSelectorsEnum.Tile}.${usage.technique}`}
                    usage={usage}
                />
            ));

        rows.push(tiles);
    }

    return (
        <View style={styles.container} testID={HistoryTechniquesSelectorsEnum.Root}>
            <View style={styles.header}>
                <HistorySectionTitle>
                    <Trans>Your arsenal</Trans>
                </HistorySectionTitle>

                <BlackText numberOfLines={2} style={summaryStyles} testID={HistoryTechniquesSelectorsEnum.BestTechnique}>
                    <Trans>Best technique</Trans>
                    {' · '}
                    <Text style={summaryNameStyles}>{bestTechniqueLabel}</Text>
                    {' · '}
                    <Trans>SE {seValueText}</Trans>
                </BlackText>
            </View>

            <View style={styles.grid}>
                {rows.map((row, rowIndex) => {
                    const spacers = Array.from({ length: HistoryTechniqueTilesPerRow - row.length }, (_unused, spacerIndex) => (
                        <View key={`spacer-${spacerIndex}`} style={styles.spacer} />
                    ));

                    return (
                        <View key={`technique-row-${rowIndex}`} style={styles.row}>
                            {row}
                            {spacers}
                        </View>
                    );
                })}
            </View>
        </View>
    );
};
