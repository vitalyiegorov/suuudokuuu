import { useLingui } from '@lingui/react/macro';
import LucideRotateCcw from 'lucide-react-native/icons/rotate-ccw';
import { use } from 'react';

import { AppLinkButton } from '../../chrome/component/app-link-button.component.tsx';
import { GameResultHomeButton } from '../../chrome/component/game-result-home-button.component.tsx';
import { ScreenActionBar } from '../../chrome/component/screen-action-bar.component.tsx';
import { GameContext } from '../../game/context/game.context.ts';
import { LoserScreenSelectorsEnum } from '../enum/loser-screen-selectors.enum.ts';
import { LoserScreenActionsStyles as styles } from '../style/loser-screen-actions.style.ts';

import type { GameSetupInterface } from '../../game/interface/game-setup.interface.ts';

interface Props {
    readonly retrySetup: GameSetupInterface;
}

export const LoserScreenActions = ({ retrySetup }: Props) => {
    const { t } = useLingui();
    const { create, isCreatingGame } = use(GameContext);

    const handlePlayAgain = () => create(retrySetup);
    const homeAction = <GameResultHomeButton accessibilityLabel={t`Home`} testID={LoserScreenSelectorsEnum.BackHomeButton} />;

    return (
        <ScreenActionBar right={homeAction}>
            <AppLinkButton
                icon={LucideRotateCcw}
                isLoading={isCreatingGame}
                onPress={handlePlayAgain}
                size="large"
                style={styles.primaryButton}
                testID={LoserScreenSelectorsEnum.PlayAgainButton}
                text={t`Play again`}
                variant="primary"
            />
        </ScreenActionBar>
    );
};
