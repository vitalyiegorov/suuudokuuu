import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useTimerText } from '../../@generic/hook/use-timer-text.hook.ts';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { HomeScreenSelectorsEnum } from '../enum/home-screen-selectors.enum.ts';
import { HomeScreenStyles as styles } from '../style/home-screen.style.ts';

import { HomeScreenBestRunMetric } from './home-screen-best-run-metric.component.tsx';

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
                        <HomeScreenBestRunMetric label={t`Score`} testID={HomeScreenSelectorsEnum.BestScore} value={String(bestScore)} />
                    </View>
                </View>
            </Pressable>
        </Link>
    );
};
