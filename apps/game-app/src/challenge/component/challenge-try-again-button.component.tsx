import { useLingui } from '@lingui/react/macro';
import LucideRotateCcw from 'lucide-react-native/icons/rotate-ccw';
import { use } from 'react';

import { AppLinkButton } from '../../chrome/component/app-link-button.component.tsx';
import { GameContext } from '../../game/context/game.context.tsx';
import { decodeSharedGameState } from '../../game/util/decode-shared-game-state.util.ts';
import { ChallengeTryAgainButtonSelectorsEnum } from '../enum/challenge-try-again-button-selectors.enum.ts';

import type { CurrentRunType } from '@suuudokuuu/progress';

interface Props {
    readonly gameState: CurrentRunType;
}

export const ChallengeTryAgainButton = ({ gameState }: Props) => {
    const { createFromState, isCreatingGame } = use(GameContext);

    const { t } = useLingui();

    const handleTryAgain = () => {
        createFromState(decodeSharedGameState(gameState.challengeState).gameState);
    };

    return (
        <AppLinkButton
            icon={LucideRotateCcw}
            isLoading={isCreatingGame}
            onPress={handleTryAgain}
            testID={ChallengeTryAgainButtonSelectorsEnum.Root}
            text={t`Try Again`}
        />
    );
};
