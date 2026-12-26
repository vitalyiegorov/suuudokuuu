import { Trans, useLingui } from '@lingui/react/macro';
import { AppMetricStrip, AppMetricStripSeparator } from '@suuudokuuu/ui';
import LucidePlay from 'lucide-react-native/icons/play';
import { use } from 'react';
import { Text, View } from 'react-native';

import { isNotEmptyString } from '@rnw-community/shared';

import { AppLinkButton } from '../../../@generic/components/app-link-button/app-link-button.tsx';
import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { useTimerText } from '../../../@generic/hooks/use-timer-text.hook.ts';
import { getDifficultyMessage } from '../../../@generic/utils/get-difficulty-message.util.ts';
import { getLevelRatingText } from '../../../@generic/utils/get-level-rating-text.util.ts';
import { getMistakesValueText } from '../../../@generic/utils/get-mistakes-value-text.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { CompletedGameTechniqueSummary } from '../completed-game-technique-summary/completed-game-technique-summary.tsx';
import { HistoryMetric } from '../history-metric/history-metric.tsx';

import { CompletedGameItemSelectors } from './completed-game-item.selectors.ts';
import { CompletedGameItemStyles as styles } from './completed-game-item.styles.ts';

import type { CompletedGameType } from '@suuudokuuu/progress';

interface Props {
    readonly game: CompletedGameType;
}

export const CompletedGameItem = ({ game }: Props) => {
    const { theme } = use(ThemeContext);
    const { i18n, t } = useLingui();

    const containerStyles = [styles.container, { backgroundColor: theme.colors.candidate.fill, borderColor: theme.colors.surface.border }];
    const eyebrowStyles = [styles.eyebrow, { color: theme.colors.text.hint }];
    const difficultyStyles = [styles.difficulty, { color: theme.colors.text.primary }];
    const replayButtonStyles = [styles.replayButton, { backgroundColor: theme.colors.ink }];
    const iconColor = theme.colors.inkText;
    const replayTextStyles = [styles.replayText, { color: iconColor }];
    const completedDateText = new Intl.DateTimeFormat(i18n.locales, { day: 'numeric', month: 'short', year: 'numeric' }).format(
        new Date(game.completedAt)
    );
    const mistakesValue = getMistakesValueText(game.mistakes, game.maxMistakes);
    const elapsedTimeText = useTimerText(game.elapsedTime);
    const isReplayable = isNotEmptyString(game.encodedState);
    const levelText = getLevelRatingText(t(getDifficultyMessage(game.difficulty)), game.rating, game.isRatingCeiling);

    return (
        <View style={containerStyles}>
            <View style={styles.header}>
                <View style={styles.titleGroup}>
                    <BlackText style={eyebrowStyles}>{completedDateText}</BlackText>
                    <BlackText style={difficultyStyles} testID={CompletedGameItemSelectors.DifficultyValue}>
                        {levelText}
                    </BlackText>
                </View>

                {isReplayable ? (
                    <AppLinkButton
                        href={`/history/${game.difficulty}/${game.completedAt}`}
                        style={replayButtonStyles}
                        testID={CompletedGameItemSelectors.ReplayButton}
                    >
                        <LucidePlay color={iconColor} size={18} fill={iconColor} />
                        <Text style={replayTextStyles}>
                            <Trans>Replay</Trans>
                        </Text>
                    </AppLinkButton>
                ) : null}
            </View>

            <AppMetricStrip style={styles.metrics}>
                <HistoryMetric label={t`Mistakes`} value={mistakesValue} />
                <AppMetricStripSeparator />
                <HistoryMetric label={t`Time`} value={elapsedTimeText} />
                <AppMetricStripSeparator />
                <HistoryMetric label={t`Score`} value={String(game.score)} />
            </AppMetricStrip>

            <CompletedGameTechniqueSummary encodedState={game.encodedState} />
        </View>
    );
};
