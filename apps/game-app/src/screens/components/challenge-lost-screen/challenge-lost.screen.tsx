import { useLingui } from '@lingui/react/macro';
import { useLocalSearchParams } from 'expo-router';

import { isDefined } from '@rnw-community/shared';

import { PageHead } from '../../../@generic/components/page-head/page-head.tsx';
import { PageHeader } from '../../../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges } from '../../../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../../../@generic/components/page/page.tsx';
import { useResetGame } from '../../../@generic/hooks/use-reset-game.hook.ts';
import { ChallengeResultScreen } from '../../../challenge/components/challenge-result-screen/challenge-result-screen.tsx';
import { ChallengeTryAgainButton } from '../../../challenge/components/challenge-try-again-button/challenge-try-again-button.tsx';
import { ChallengeLossReason } from '../../../challenge/enums/challenge-loss-reason.enum.ts';
import { ChallengeResultEnum } from '../../../challenge/enums/challenge-result.enum.ts';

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
