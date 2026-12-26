import { useLingui } from '@lingui/react/macro';
import { useLocalSearchParams } from 'expo-router';

import { isDefined } from '@rnw-community/shared';

import { useResetGame } from '../../../@generic/hooks/use-reset-game.hook.ts';
import { ChallengeResultScreen } from '../../../challenge/components/challenge-result-screen/challenge-result-screen.tsx';
import { ChallengeTryAgainButton } from '../../../challenge/components/challenge-try-again-button/challenge-try-again-button.tsx';
import { ChallengeLossReason } from '../../../challenge/enums/challenge-loss-reason.enum.ts';
import { ChallengeResultEnum } from '../../../challenge/enums/challenge-result.enum.ts';
import { PageHead } from '../../../chrome/component/page-head.component.tsx';
import { PageHeader } from '../../../chrome/component/page-header.component.tsx';
import { Page } from '../../../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../../../chrome/constant/page-horizontal-safe-area-edges.constant.ts';

export const ChallengeLostScreen = () => {
    const { t } = useLingui();
    const { reason } = useLocalSearchParams<{ reason?: string }>();

    const gameState = useResetGame();

    const lossReason = reason === ChallengeLossReason.Mistakes ? ChallengeLossReason.Mistakes : ChallengeLossReason.Time;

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
