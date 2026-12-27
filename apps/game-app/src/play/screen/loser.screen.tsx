import { useLingui } from '@lingui/react/macro';
import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';
import { gameStateToString, getSudokuProgress } from '@suuudokuuu/progress';
import { Redirect } from 'expo-router';

import { HomeHrefConstant } from '../../@generic/constant/home-href.constant.ts';
import { getLevelRatingText } from '../../@generic/util/get-level-rating-text.util.ts';
import { CompletedGameTechniqueSummary } from '../../history/component/completed-game-technique-summary.component.tsx';
import { CompletedGameResultDetails } from '../component/completed-game-result-details.component.tsx';
import { GameResultPage } from '../component/game-result-page.component.tsx';
import { LoserScreenActions } from '../component/loser-screen-actions.component.tsx';
import { LoserScreenResultHero } from '../component/loser-screen-result-hero.component.tsx';
import { LoserScreenSelectorsEnum } from '../enum/loser-screen-selectors.enum.ts';
import { useCompletedGameResult } from '../hook/use-completed-game-result.hook.ts';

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
        <GameResultPage footer={footer} testID={LoserScreenSelectorsEnum.Root}>
            <LoserScreenResultHero detailsText={detailsText} progressPercent={progress.percent} />

            <CompletedGameTechniqueSummary encodedState={gameStateToString(gameState, SharedPayloadKindEnum.Handoff)} />

            <CompletedGameResultDetails
                resultContext="loser"
                mistakes={mistakes}
                mistakesTestID={LoserScreenSelectorsEnum.MistakesValue}
                timeTestID={LoserScreenSelectorsEnum.TimeValue}
                timeText={timeText}
                ukraineSupportTestID={LoserScreenSelectorsEnum.UkraineCta}
            />
        </GameResultPage>
    );
};
