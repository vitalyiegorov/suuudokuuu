import { useLingui } from '@lingui/react/macro';
import LucideCamera from 'lucide-react-native/icons/camera';
import LucideDoorOpen from 'lucide-react-native/icons/door-open';
import LucidePencil from 'lucide-react-native/icons/pencil';
import LucideShieldCheck from 'lucide-react-native/icons/shield-check';
import { use } from 'react';
import { View } from 'react-native';

import { isDefined, isEmptyArray, isPositiveNumber } from '@rnw-community/shared';

import { ThemeContext } from '../../theme/context/theme.context.ts';
import { ChallengeMaxTechniqueTilesConstant } from '../constant/challenge-max-technique-tiles.constant.ts';
import { ChallengeRunStatsSelectorsEnum } from '../enum/challenge-run-stats-selectors.enum.ts';
import { ChallengeRunStatsStyles as styles } from '../style/challenge-run-stats.style.ts';
import { getChallengeTechniqueSummary } from '../util/get-challenge-technique-summary.util.ts';

import { ChallengeStatTile } from './challenge-stat-tile.component.tsx';
import { ChallengeTechniqueTile } from './challenge-technique-tile.component.tsx';

import type { ChallengeRunSummaryInterface } from '../interface/challenge-run-summary.interface.ts';
import type { ReactNode } from 'react';

const ICON_SIZE = 28;

const TILES_PER_ROW = 3;

interface Props {
    readonly summary: ChallengeRunSummaryInterface;
}

export const ChallengeRunStats = ({ summary }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const { awaySeconds, exitCount, pencilCount, screenshotCount, techniqueEvents } = summary;

    const iconColor = theme.colors.inkText;
    const hasExits = isPositiveNumber(exitCount);
    const hasScreenshots = isPositiveNumber(screenshotCount);

    const cleanRunTile =
        hasExits || hasScreenshots ? null : (
            <ChallengeStatTile key="clean-run" label={t`Stayed in app`} testID={ChallengeRunStatsSelectorsEnum.CleanRunTile}>
                <LucideShieldCheck color={iconColor} size={ICON_SIZE} />
            </ChallengeStatTile>
        );
    const exitsTile = hasExits ? (
        <ChallengeStatTile count={exitCount} key="exits" label={t`${awaySeconds}s away`} testID={ChallengeRunStatsSelectorsEnum.ExitsTile}>
            <LucideDoorOpen color={iconColor} size={ICON_SIZE} />
        </ChallengeStatTile>
    ) : null;
    const screenshotsTile = hasScreenshots ? (
        <ChallengeStatTile
            count={screenshotCount}
            key="screenshots"
            label={t`Screenshots`}
            testID={ChallengeRunStatsSelectorsEnum.ScreenshotsTile}
        >
            <LucideCamera color={iconColor} size={ICON_SIZE} />
        </ChallengeStatTile>
    ) : null;
    const pencilTile = isPositiveNumber(pencilCount) ? (
        <ChallengeStatTile count={pencilCount} key="pencil" label={t`Pencil marks`} testID={ChallengeRunStatsSelectorsEnum.PencilTile}>
            <LucidePencil color={iconColor} size={ICON_SIZE} />
        </ChallengeStatTile>
    ) : null;
    const techniqueTiles = getChallengeTechniqueSummary(techniqueEvents)
        .slice(0, ChallengeMaxTechniqueTilesConstant)
        .map(item => (
            <ChallengeTechniqueTile
                item={item}
                key={item.technique}
                testID={`${ChallengeRunStatsSelectorsEnum.TechniqueTile}.${item.technique}`}
            />
        ));

    const tiles = [cleanRunTile, exitsTile, screenshotsTile, pencilTile, ...techniqueTiles].filter(isDefined);
    if (isEmptyArray(tiles)) {
        return null;
    }

    const rows: ReactNode[][] = [];
    for (let index = 0; index < tiles.length; index += TILES_PER_ROW) {
        rows.push(tiles.slice(index, index + TILES_PER_ROW));
    }

    return (
        <View style={styles.grid} testID={ChallengeRunStatsSelectorsEnum.Root}>
            {rows.map((row, rowIndex) => {
                const spacers = Array.from({ length: TILES_PER_ROW - row.length }, (_unused, spacerIndex) => (
                    <View key={`spacer-${spacerIndex}`} style={styles.spacer} />
                ));

                return (
                    <View key={`run-stats-row-${rowIndex}`} style={styles.row}>
                        {row}
                        {spacers}
                    </View>
                );
            })}
        </View>
    );
};
