import { useLingui } from '@lingui/react/macro';
import { getSudokuProgress } from '@suuudokuuu/progress';
import { Redirect } from 'expo-router';
import { use } from 'react';
import { View } from 'react-native';

import { emptyFn, isNotEmptyString } from '@rnw-community/shared';

import { useTimerText } from '../../@generic/hook/use-timer-text.hook.ts';
import { Alert } from '../../@generic/util/alert.util.ts';
import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';
import { getLevelRatingText } from '../../@generic/util/get-level-rating-text.util.ts';
import { getMistakesTypeText } from '../../@generic/util/get-mistakes-type-text.util.ts';
import { getMistakesValueText } from '../../@generic/util/get-mistakes-value-text.util.ts';
import { ChromeScrollPage } from '../../chrome/component/chrome-scroll-page.component.tsx';
import { UkraineSupportCard } from '../../chrome/component/ukraine-support-card.component.tsx';
import { GameContext } from '../../game/context/game.context.ts';
import { useCurrentRun } from '../../game/hook/use-current-run.hook.ts';
import { useResumeGame } from '../../game/hook/use-resume-game.hook.ts';
import { useShareGame } from '../../game/hook/use-share-game.hook.ts';
import { runCurrentRunCommand } from '../../game/util/run-current-run-command.util.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { PauseScreenActions } from '../component/pause-screen-actions.component.tsx';
import { PauseScreenHeader } from '../component/pause-screen-header.component.tsx';
import { PauseScreenProgressCard } from '../component/pause-screen-progress-card.component.tsx';
import { PauseScreenStats } from '../component/pause-screen-stats.component.tsx';
import { PauseScreenSelectorsEnum } from '../enum/pause-screen-selectors.enum.ts';
import { PauseScreenStyles as styles } from '../style/pause-screen.style.ts';

export const PauseScreen = () => {
    const { engine } = use(GameContext);
    const { theme } = use(ThemeContext);
    const { t } = useLingui();
    const currentRun = useCurrentRun();
    const { challengeState, difficulty, elapsedTime, isRatingCeiling, maxMistakes, mistakes, rating, score } = currentRun;

    const handleResume = useResumeGame();
    const handleShare = useShareGame();
    const handleConfirmedQuit = () => {
        engine.stopStepScript();
        void runCurrentRunCommand(currentRunService => currentRunService.reset).catch(emptyFn);
    };
    const handleQuit = () => {
        Alert(t`Stop current run?`, t`All progress will be lost`, [
            { text: t`Cancel`, style: 'cancel' },
            { text: t`OK`, onPress: handleConfirmedQuit }
        ]);
    };

    const { filledCells, percent, totalCells } = getSudokuProgress(currentRun);
    const difficultyText = t(getDifficultyMessage(difficulty));
    const levelRatingText = getLevelRatingText(difficultyText, rating, isRatingCeiling);
    const mistakesTypeText = t(getMistakesTypeText(maxMistakes));

    const detailsText = `${levelRatingText} · ${mistakesTypeText}`;
    const progressMeta = t`${filledCells}/${totalCells} filled`;
    const timeText = useTimerText(elapsedTime);
    const scoreText = String(score);
    const mistakesText = getMistakesValueText(mistakes, maxMistakes);
    const containerStyles = [styles.container, { backgroundColor: theme.colors.background }];

    if (isNotEmptyString(challengeState)) {
        return <Redirect href="/game" />;
    }
    const footer = <PauseScreenActions onQuit={handleQuit} onResume={handleResume} onShare={handleShare} />;

    return (
        <View style={containerStyles} testID={PauseScreenSelectorsEnum.Root}>
            <ChromeScrollPage footer={footer}>
                <View style={styles.content}>
                    <View style={styles.summaryColumn}>
                        <PauseScreenHeader detailsText={detailsText} testID={PauseScreenSelectorsEnum.DetailsValue} />

                        <PauseScreenProgressCard
                            label={t`Your progress`}
                            meta={progressMeta}
                            progressPercent={percent}
                            sudoku={engine.Sudoku}
                        />

                        <PauseScreenStats mistakesText={mistakesText} scoreText={scoreText} timeText={timeText} />
                    </View>

                    <View style={styles.asideColumn}>
                        <UkraineSupportCard testID={PauseScreenSelectorsEnum.UkraineCta} />
                    </View>
                </View>
            </ChromeScrollPage>
        </View>
    );
};
