import { useLingui } from '@lingui/react/macro';
import { useLocalSearchParams } from 'expo-router';

import { isDefined } from '@rnw-community/shared';

import { PageHead } from '../../chrome/component/page-head.component.tsx';
import { PageHeader } from '../../chrome/component/page-header.component.tsx';
import { Page } from '../../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
import { useResetGame } from '../../game/hook/use-reset-game.hook.ts';
import { ChallengeTryAgainButton } from '../component/challenge-try-again-button.component.tsx';
import { ChallengeLossReasonEnum } from '../enum/challenge-loss-reason.enum.ts';
import { ChallengeResultEnum } from '../enum/challenge-result.enum.ts';

import { ChallengeResultScreen } from './challenge-result.screen.tsx';

export const ChallengeLostScreen = () => {
    const { t } = useLingui();
    const { reason } = useLocalSearchParams<{ reason?: string }>();

    const gameState = useResetGame();

    const lossReason = reason === ChallengeLossReasonEnum.Mistakes ? ChallengeLossReasonEnum.Mistakes : ChallengeLossReasonEnum.Time;

    if (!isDefined(gameState)) {
        return null;
    }

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHead isNoIndex />
            <PageHeader title={t`Challenge Lost`} />

            <ChallengeResultScreen gameState={gameState} lossReason={lossReason} result={ChallengeResultEnum.LOST}>
                <ChallengeTryAgainButton gameState={gameState} />
            </ChallengeResultScreen>
        </Page>
    );
};
