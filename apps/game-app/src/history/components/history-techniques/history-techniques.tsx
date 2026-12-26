import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/react/macro';
import { use } from 'react';
import { Text, View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { techniqueLabelsConstant } from '../../../@generic/constants/technique-labels.constant.ts';
import { formatSeRatingValue } from '../../../@generic/utils/format-se-rating-value.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { historyGetTechniqueUsageList } from '../../utils/history-get-technique-usage.util.ts';
import { HistorySectionTitle } from '../history-section-title/history-section-title.tsx';
import { HistoryTechniqueTile } from '../history-technique-tile/history-technique-tile.tsx';

import { HistoryTechniquesSelectors } from './history-techniques.selectors.ts';
import { HistoryTechniquesStyles as styles } from './history-techniques.styles.ts';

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
                    testID={`${HistoryTechniquesSelectors.Tile}.${usage.technique}`}
                    usage={usage}
                />
            ));

        rows.push(tiles);
    }

    return (
        <View style={styles.container} testID={HistoryTechniquesSelectors.Root}>
            <View style={styles.header}>
                <HistorySectionTitle>
                    <Trans>Your arsenal</Trans>
                </HistorySectionTitle>

                <BlackText numberOfLines={2} style={summaryStyles} testID={HistoryTechniquesSelectors.BestTechnique}>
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
