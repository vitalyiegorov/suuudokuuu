import { useLingui } from '@lingui/react/macro';

import { isDefined } from '@rnw-community/shared';

import { useResetGame } from '../../../@generic/hooks/use-reset-game.hook.ts';
import { ChallengeResultScreen } from '../../../challenge/components/challenge-result-screen/challenge-result-screen.tsx';
import { ChallengeShareButton } from '../../../challenge/components/challenge-share-button/challenge-share-button.tsx';
import { ChallengeResultEnum } from '../../../challenge/enums/challenge-result.enum.ts';
import { PageHead } from '../../../chrome/component/page-head.component.tsx';
import { PageHeader } from '../../../chrome/component/page-header.component.tsx';
import { Page } from '../../../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../../../chrome/constant/page-horizontal-safe-area-edges.constant.ts';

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
