import { useLingui } from '@lingui/react/macro';
import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';
import { gameStateToString, getSudokuProgress } from '@suuudokuuu/progress';
import { Redirect } from 'expo-router';

import { CompletedGameResultDetails } from '../../../@generic/components/completed-game-result-details/completed-game-result-details.tsx';
import { GameResultPage } from '../../../@generic/components/game-result-page/game-result-page.tsx';
import { HomeHrefConstant } from '../../../@generic/constants/home-href.constant.ts';
import { useCompletedGameResult } from '../../../@generic/hooks/use-completed-game-result.hook.ts';
import { getLevelRatingText } from '../../../@generic/utils/get-level-rating-text.util.ts';
import { CompletedGameTechniqueSummary } from '../../../history/components/completed-game-technique-summary/completed-game-technique-summary.tsx';

import { LoserScreenActions } from './loser-screen-actions/loser-screen-actions.tsx';
import { LoserScreenResultHero } from './loser-screen-result-hero/loser-screen-result-hero.tsx';
import { LoserScreenSelectors } from './loser-screen.selectors.ts';

export const LoserScreen = () => {
    const { t } = useLingui();
    const completedGameResult = useCompletedGameResult();

    if (completedGameResult.kind === 'pending') {
        return null;
    }

    if (completedGameResult.kind === 'redirect') {
        return <Redirect href={HomeHrefConstant} />;
    }

    const { gameState, retrySetup, timeText } = completedGameResult;
    const { isRatingCeiling, mistakes, rating } = gameState;

    const progress = getSudokuProgress(gameState);
    const levelText = getLevelRatingText(completedGameResult.difficultyText, rating, isRatingCeiling);
    const detailsText = `${t`Incomplete`} · ${levelText} · ${completedGameResult.mistakesTypeText}`;
    const footer = <LoserScreenActions retrySetup={retrySetup} />;

    return (
        <GameResultPage footer={footer} testID={LoserScreenSelectors.Root}>
            <LoserScreenResultHero detailsText={detailsText} progressPercent={progress.percent} />

            <CompletedGameTechniqueSummary encodedState={gameStateToString(gameState, SharedPayloadKindEnum.Handoff)} />

            <CompletedGameResultDetails
                resultContext="loser"
                mistakes={mistakes}
                mistakesTestID={LoserScreenSelectors.MistakesValue}
                timeTestID={LoserScreenSelectors.TimeValue}
                timeText={timeText}
                ukraineSupportTestID={LoserScreenSelectors.UkraineCta}
            />
        </GameResultPage>
    );
};
