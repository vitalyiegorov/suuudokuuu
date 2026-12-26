import { useLingui } from '@lingui/react/macro';

import { isDefined } from '@rnw-community/shared';

import { PageHead } from '../../../@generic/components/page-head/page-head.tsx';
import { PageHeader } from '../../../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges } from '../../../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../../../@generic/components/page/page.tsx';
import { useResetGame } from '../../../@generic/hooks/use-reset-game.hook.ts';
import { ChallengeResultScreen } from '../../../challenge/components/challenge-result-screen/challenge-result-screen.tsx';
import { ChallengeShareButton } from '../../../challenge/components/challenge-share-button/challenge-share-button.tsx';
import { ChallengeResultEnum } from '../../../challenge/enums/challenge-result.enum.ts';

export const ChallengeWonScreen = () => {
    const { t } = useLingui();

    const gameState = useResetGame();

    if (!isDefined(gameState)) {
        return null;
    }

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHead isNoIndex />
            <PageHeader title={t`Challenge Won!`} />

            <ChallengeResultScreen gameState={gameState} result={ChallengeResultEnum.WON}>
                <ChallengeShareButton gameState={gameState} text={t`Challenge back`} />
            </ChallengeResultScreen>
        </Page>
    );
};
