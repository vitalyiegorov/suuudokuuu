import { useLingui } from '@lingui/react/macro';
import { AppMetricStrip, AppMetricStripItem, AppMetricStripSeparator, AppMetricStripValueItem } from '@suuudokuuu/ui';

import { useTimerText } from '../../../../@generic/hooks/use-timer-text.hook.ts';
import { useSettings } from '../../../../settings/query/use-settings.query.ts';
import { GameScreenMistakesValue } from '../game-screen-mistakes-value/game-screen-mistakes-value.tsx';
import { GameScreenSelectors } from '../game-screen.selectors.ts';

import { GameScreenMetricsStyles as styles } from './game-screen-metrics.styles.ts';

interface Props {
    readonly elapsedTime: number;
    readonly hasTimer: boolean;
    readonly maxMistakes: number;
    readonly maxMistakesReached: boolean;
    readonly mistakes: number;
    readonly score: number;
}

export const GameScreenMetrics = ({ elapsedTime, hasTimer, maxMistakes, maxMistakesReached, mistakes, score }: Props) => {
    const { t } = useLingui();
    const isCalmMode = useSettings().calmMode;
    const elapsedTimeText = useTimerText(elapsedTime);
    const scoreText = String(score);

    return (
        <AppMetricStrip style={styles.container}>
            <AppMetricStripItem label={t`Mistakes`} labelStyle={styles.label} style={styles.item}>
                <GameScreenMistakesValue maxMistakes={maxMistakes} maxMistakesReached={maxMistakesReached} mistakes={mistakes} />
            </AppMetricStripItem>
            {hasTimer && (
                <>
                    <AppMetricStripSeparator style={styles.separator} />
                    <AppMetricStripValueItem
                        label={t`Time`}
                        labelStyle={styles.label}
                        style={styles.item}
                        testID={GameScreenSelectors.Time}
                        value={elapsedTimeText}
                        valueStyle={styles.value}
                    />
                </>
            )}
            {!isCalmMode && (
                <>
                    <AppMetricStripSeparator style={styles.separator} />
                    <AppMetricStripValueItem
                        label={t`Score`}
                        labelStyle={styles.label}
                        style={styles.item}
                        testID={GameScreenSelectors.Score}
                        value={scoreText}
                        valueStyle={styles.value}
                    />
                </>
            )}
        </AppMetricStrip>
    );
};
