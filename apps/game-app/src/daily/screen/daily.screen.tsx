import { useLingui } from '@lingui/react/macro';
import { findDailyDifficulty } from '@suuudokuuu/puzzle-forge';
import { AppButton } from '@suuudokuuu/ui';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { ScreenChromeWashAlphaContext } from '../../chrome/context/screen-chrome-wash-alpha.context.ts';
import { useConfirmRunReplacement } from '../../game/hook/use-confirm-run-replacement.hook.ts';
import { useResumeGame } from '../../game/hook/use-resume-game.hook.ts';
import { DailyCard } from '../component/daily-card.component.tsx';
import { DailyNextPuzzleBar } from '../component/daily-next-puzzle-bar.component.tsx';
import { DailyRecentSolves } from '../component/daily-recent-solves.component.tsx';
import { DailyShareButton } from '../component/daily-share-button.component.tsx';
import { DailyStreakPill } from '../component/daily-streak-pill.component.tsx';
import { DailyTodayResult } from '../component/daily-today-result.component.tsx';
import { DailyTodaySummary } from '../component/daily-today-summary.component.tsx';
import { DailyWeekCard } from '../component/daily-week-card.component.tsx';
import { DailyScreenSelectorsEnum } from '../enum/daily-screen-selectors.enum.ts';
import { useDailyChallenge } from '../hook/use-daily-challenge.hook.ts';
import { useDailyResults } from '../hook/use-daily-results.hook.ts';
import { DailyScreenStyles as styles } from '../style/daily-screen.style.ts';

import type { DailyCompletedDayInterface } from '../interface/daily-completed-day.interface.ts';
import type { DailyResultType } from '@suuudokuuu/progress';

const DailyHistoryLength = 10;

const dailyGetCompletedDays = (
    completedDayNumbers: readonly number[],
    todayDayNumber: number,
    dailyResults: readonly DailyResultType[]
): readonly DailyCompletedDayInterface[] => {
    const previousDayNumbers = completedDayNumbers.filter(dayNumber => dayNumber !== todayDayNumber);

    previousDayNumbers.sort((firstDayNumber, secondDayNumber) => secondDayNumber - firstDayNumber);

    return previousDayNumbers.slice(0, DailyHistoryLength).map(dayNumber => ({
        dayNumber,
        difficulty: findDailyDifficulty(dayNumber),
        result: dailyResults.find(dailyResult => dailyResult.dailyDayNumber === dayNumber)
    }));
};

export const DailyScreen = () => {
    const { t } = useLingui();
    const {
        bestStreak,
        completedDayNumbers,
        difficulty,
        isCreatingGame,
        nowMs,
        startDaily,
        status,
        streak,
        todayDateString,
        todayDayNumber
    } = useDailyChallenge();
    const dailyResults = useDailyResults();
    const resumeGame = useResumeGame();
    const confirmRunReplacement = useConfirmRunReplacement();

    const handleStart = () => confirmRunReplacement(startDaily);

    const isCompleted = status === 'completed';
    const isInProgress = status === 'inProgress';
    const handleActionPress = isInProgress ? resumeGame : handleStart;
    const actionText = isInProgress ? t`Continue` : t`Play today`;
    const todayResult = dailyResults.find(dailyResult => dailyResult.dailyDayNumber === todayDayNumber);
    const recentDays = dailyGetCompletedDays(completedDayNumbers, todayDayNumber, dailyResults);
    const streakPill = <DailyStreakPill isTodaySolved={isCompleted} streak={streak} />;
    const shareButton = isDefined(todayResult) ? <DailyShareButton encodedState={todayResult.encodedState} /> : null;
    const todayContent = isCompleted ? (
        <DailyTodayResult difficulty={difficulty} result={todayResult} />
    ) : (
        <DailyTodaySummary difficulty={difficulty} todayDateString={todayDateString} />
    );
    const action = isCompleted ? (
        <DailyNextPuzzleBar nowMs={nowMs} todayDayNumber={todayDayNumber}>
            {shareButton}
        </DailyNextPuzzleBar>
    ) : (
        <AppButton
            isLoading={isCreatingGame}
            onPress={handleActionPress}
            size="large"
            style={styles.actionButton}
            testID={DailyScreenSelectorsEnum.ActionButton}
            text={actionText}
            variant="primary"
        />
    );

    return (
        <ScreenChromeWashAlphaContext value={1}>
            <CollapsibleChromePage
                contentContainerStyle={styles.scrollContent}
                testID={DailyScreenSelectorsEnum.Root}
                title={t`Daily`}
                trailing={streakPill}
            >
                <DailyCard>
                    {todayContent}

                    <View style={styles.todayAction}>{action}</View>
                </DailyCard>

                <DailyWeekCard bestStreak={bestStreak} completedDayNumbers={completedDayNumbers} todayDayNumber={todayDayNumber} />

                <DailyRecentSolves days={recentDays} />
            </CollapsibleChromePage>
        </ScreenChromeWashAlphaContext>
    );
};
