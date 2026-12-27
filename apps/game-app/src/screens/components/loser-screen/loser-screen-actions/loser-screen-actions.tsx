import { useLingui } from '@lingui/react/macro';
import LucideRotateCcw from 'lucide-react-native/icons/rotate-ccw';
import { use } from 'react';

import { AppLinkButton } from '../../../../@generic/components/app-link-button/app-link-button.tsx';
import { GameResultHomeButton } from '../../../../@generic/components/game-result-home-button/game-result-home-button.tsx';
import { ScreenActionBar } from '../../../../@generic/components/screen-action-bar/screen-action-bar.tsx';
import { GameContext } from '../../../../game/context/game.context.tsx';
import { LoserScreenSelectors } from '../loser-screen.selectors.ts';

import { LoserScreenActionsStyles as styles } from './loser-screen-actions.styles.ts';

import type { GameSetupInterface } from '../../../../game/interface/game-setup.interface.ts';

interface Props {
    readonly retrySetup: GameSetupInterface;
}

export const LoserScreenActions = ({ retrySetup }: Props) => {
    const { t } = useLingui();
    const { create, isCreatingGame } = use(GameContext);

    const handlePlayAgain = () => create(retrySetup);
    const homeAction = <GameResultHomeButton accessibilityLabel={t`Home`} testID={LoserScreenSelectors.BackHomeButton} />;

    return (
        <ScreenActionBar right={homeAction}>
            <AppLinkButton
                icon={LucideRotateCcw}
                isLoading={isCreatingGame}
                onPress={handlePlayAgain}
                size="large"
                style={styles.primaryButton}
                testID={LoserScreenSelectors.PlayAgainButton}
                text={t`Play again`}
                variant="primary"
            />
        </ScreenActionBar>
    );
};
