import { useLingui } from '@lingui/react/macro';
import { AppButton } from '@suuudokuuu/ui';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { CollapsibleChromePage } from '../../../@generic/components/collapsible-chrome-page/collapsible-chrome-page.tsx';
import { ScreenChromeWashAlphaContext } from '../../../@generic/components/screen-chrome-theme-provider/context/screen-chrome-wash-alpha.context.ts';
import { DailyCard } from '../../../daily/components/daily-card/daily-card.tsx';
import { DailyNextPuzzleBar } from '../../../daily/components/daily-next-puzzle-bar/daily-next-puzzle-bar.tsx';
import { DailyRecentSolves } from '../../../daily/components/daily-recent-solves/daily-recent-solves.tsx';
import { DailyShareButton } from '../../../daily/components/daily-share-button/daily-share-button.tsx';
import { DailyStreakPill } from '../../../daily/components/daily-streak-pill/daily-streak-pill.tsx';
import { DailyTodayResult } from '../../../daily/components/daily-today-result/daily-today-result.tsx';
import { DailyTodaySummary } from '../../../daily/components/daily-today-summary/daily-today-summary.tsx';
import { DailyWeekCard } from '../../../daily/components/daily-week-card/daily-week-card.tsx';
import { useDailyChallenge } from '../../../daily/hooks/use-daily-challenge.hook.ts';
import { useDailyResults } from '../../../daily/query/use-daily-results.query.ts';
import { dailyGetCompletedDays } from '../../../daily/utils/daily-get-completed-days.util.ts';
import { useConfirmRunReplacement } from '../../../game/hooks/use-confirm-run-replacement.hook.ts';
import { useResumeGame } from '../../../game/hooks/use-resume-game.hook.ts';

import { DailyScreenSelectors } from './daily-screen.selectors.ts';
import { DailyScreenStyles as styles } from './daily-screen.styles.ts';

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
            testID={DailyScreenSelectors.ActionButton}
            text={actionText}
            variant="primary"
        />
    );

    return (
        <ScreenChromeWashAlphaContext value={1}>
            <CollapsibleChromePage
                contentContainerStyle={styles.scrollContent}
                testID={DailyScreenSelectors.Root}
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
