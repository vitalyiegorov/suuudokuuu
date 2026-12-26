import { useLingui } from '@lingui/react/macro';
import LucideRotateCcw from 'lucide-react-native/icons/rotate-ccw';
import { use } from 'react';

import { isNotEmptyString } from '@rnw-community/shared';

import { PlayAgainButton } from '../../../../@generic/components/play-again-button/play-again-button.tsx';
import { ChallengeShareButton } from '../../../../challenge/components/challenge-share-button/challenge-share-button.tsx';
import { isChallengeRecording } from '../../../../challenge/utils/is-challenge-recording.util.ts';
import { GameResultHomeButton } from '../../../../chrome/component/game-result-home-button.component.tsx';
import { GlassIconButton } from '../../../../chrome/component/glass-icon-button.component.tsx';
import { ScreenActionBar } from '../../../../chrome/component/screen-action-bar.component.tsx';
import { PuzzleShareButton } from '../../../../game/components/puzzle-share-button/puzzle-share-button.tsx';
import { GameContext } from '../../../../game/context/game.context.tsx';
import { ThemeContext } from '../../../../theme/context/theme.context.ts';
import { WinnerScreenSelectors } from '../winner-screen.selectors.ts';

import { WinnerScreenActionsStyles as styles } from './winner-screen-actions.styles.ts';

import type { GameSetupInterface } from '../../../../game/interface/game-setup.interface.ts';
import type { CurrentRunType } from '@suuudokuuu/progress';

interface Props {
    readonly gameState: CurrentRunType;
    readonly retrySetup: GameSetupInterface;
}

export const WinnerScreenActions = ({ gameState, retrySetup }: Props) => {
    const { t } = useLingui();
    const { create, isCreatingGame } = use(GameContext);
    const { theme } = use(ThemeContext);

    const hasRival = isNotEmptyString(gameState.challengeState);
    const isChallengeShareable = isChallengeRecording(gameState);
    const isPuzzleShareable = !gameState.isChallengeRun && !hasRival;
    const handlePlayAgain = () => create(retrySetup);
    const homeAction = <GameResultHomeButton accessibilityLabel={t`Home`} testID={WinnerScreenSelectors.HomeButton} />;

    if (isChallengeShareable || isPuzzleShareable) {
        const playAgainAction = (
            <GlassIconButton
                accessibilityLabel={t`Play again`}
                isLoading={isCreatingGame}
                onPress={handlePlayAgain}
                testID={WinnerScreenSelectors.PlayAgainButton}
            >
                <LucideRotateCcw color={theme.colors.surface.raisedText} />
            </GlassIconButton>
        );
        const shareAction = isChallengeShareable ? (
            <ChallengeShareButton gameState={gameState} text={t`Challenge`} />
        ) : (
            <PuzzleShareButton gameState={gameState} text={t`Share puzzle`} />
        );

        return (
            <ScreenActionBar left={playAgainAction} right={homeAction}>
                {shareAction}
            </ScreenActionBar>
        );
    }

    return (
        <ScreenActionBar right={homeAction}>
            <PlayAgainButton isLoading={isCreatingGame} onPress={handlePlayAgain} style={styles.button} />
        </ScreenActionBar>
    );
};
