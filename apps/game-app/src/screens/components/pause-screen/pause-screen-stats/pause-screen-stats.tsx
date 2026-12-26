import { useLingui } from '@lingui/react/macro';
import { AppMetricStrip, AppMetricStripSeparator, AppMetricStripValueItem } from '@suuudokuuu/ui';

import { useSettings } from '../../../../settings/query/use-settings.query.ts';
import { PauseScreenSelectors } from '../pause-screen.selectors.ts';

import { PauseScreenStatsStyles as styles } from './pause-screen-stats.styles.ts';

interface Props {
    readonly timeText: string;
    readonly scoreText: string;
    readonly mistakesText: string;
}

export const PauseScreenStats = ({ timeText, scoreText, mistakesText }: Props) => {
    const { t } = useLingui();
    const isCalmMode = useSettings().calmMode;

    return (
        <AppMetricStrip style={styles.strip}>
            <AppMetricStripValueItem
                label={t`Mistakes`}
                labelStyle={styles.label}
                style={styles.item}
                testID={PauseScreenSelectors.MistakesValue}
                value={mistakesText}
                valueStyle={styles.value}
            />
            <AppMetricStripSeparator style={styles.separator} />
            <AppMetricStripValueItem
                label={t`Time`}
                labelStyle={styles.label}
                style={styles.item}
                testID={PauseScreenSelectors.TimeValue}
                value={timeText}
                valueStyle={styles.value}
            />
            {!isCalmMode && (
                <>
                    <AppMetricStripSeparator style={styles.separator} />
                    <AppMetricStripValueItem
                        label={t`Score`}
                        labelStyle={styles.label}
                        style={styles.item}
                        testID={PauseScreenSelectors.ScoreValue}
                        value={scoreText}
                        valueStyle={styles.value}
                    />
                </>
            )}
        </AppMetricStrip>
    );
};
