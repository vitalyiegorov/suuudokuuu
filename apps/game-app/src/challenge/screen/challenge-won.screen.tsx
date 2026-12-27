import { useLingui } from '@lingui/react/macro';

import { isDefined } from '@rnw-community/shared';

import { PageHead } from '../../chrome/component/page-head.component.tsx';
import { PageHeader } from '../../chrome/component/page-header.component.tsx';
import { Page } from '../../chrome/component/page.component.tsx';
import { PageHorizontalSafeAreaEdges } from '../../chrome/constant/page-horizontal-safe-area-edges.constant.ts';
import { useResetGame } from '../../game/hook/use-reset-game.hook.ts';
import { ChallengeShareButton } from '../component/challenge-share-button.component.tsx';
import { ChallengeResultEnum } from '../enum/challenge-result.enum.ts';

import { ChallengeResultScreen } from './challenge-result.screen.tsx';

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
