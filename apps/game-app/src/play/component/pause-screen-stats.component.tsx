import { useLingui } from '@lingui/react/macro';
import { AppMetricStrip, AppMetricStripSeparator, AppMetricStripValueItem } from '@suuudokuuu/ui';

import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { PauseScreenSelectorsEnum } from '../enum/pause-screen-selectors.enum.ts';
import { PauseScreenStatsStyles as styles } from '../style/pause-screen-stats.style.ts';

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
                testID={PauseScreenSelectorsEnum.MistakesValue}
                value={mistakesText}
                valueStyle={styles.value}
            />
            <AppMetricStripSeparator style={styles.separator} />
            <AppMetricStripValueItem
                label={t`Time`}
                labelStyle={styles.label}
                style={styles.item}
                testID={PauseScreenSelectorsEnum.TimeValue}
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
                        testID={PauseScreenSelectorsEnum.ScoreValue}
                        value={scoreText}
                        valueStyle={styles.value}
                    />
                </>
            )}
        </AppMetricStrip>
    );
};
