import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';

import { BlackText } from '../../../../@generic/components/black-text/black-text.tsx';
import { useTimerText } from '../../../../@generic/hooks/use-timer-text.hook.ts';
import { HomeScreenBestRunMetric } from '../home-screen-best-run-metric/home-screen-best-run-metric.tsx';
import { HomeScreenSelectors } from '../home-screen.selectors.ts';
import { HomeScreenStyles as styles } from '../home-screen.styles.ts';

interface Props {
    readonly bestScore: number;
    readonly bestTime: number;
}

export const HomeScreenBestRun = ({ bestScore, bestTime }: Props) => {
    const { t } = useLingui();
    const bestTimeText = useTimerText(bestTime);

    return (
        <Link asChild href="/scoring">
            <Pressable accessibilityRole="button" style={styles.bestRunLink}>
                <View style={styles.bestRun}>
                    <BlackText style={styles.bestRunLabel}>
                        <Trans>Your best run</Trans>
                    </BlackText>

                    <View style={styles.bestRunMetrics}>
                        <HomeScreenBestRunMetric label={t`Time`} value={bestTimeText} />
                        <HomeScreenBestRunMetric label={t`Score`} testID={HomeScreenSelectors.BestScore} value={String(bestScore)} />
                    </View>
                </View>
            </Pressable>
        </Link>
    );
};
