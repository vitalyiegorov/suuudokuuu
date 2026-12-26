import { useLingui } from '@lingui/react/macro';

import { emptyFn } from '@rnw-community/shared';

import { GameResultHomeButton } from '../../chrome/component/game-result-home-button.component.tsx';
import { runCurrentRunCommand } from '../../game/util/run-current-run-command.util.ts';
import { ChallengeResultFooterSelectors } from '../enum/challenge-result-footer-selectors.enum.ts';

export const ChallengeResultHomeButton = () => {
    const { t } = useLingui();

    const handleGoHome = () => void runCurrentRunCommand(currentRunService => currentRunService.reset).catch(emptyFn);

    return <GameResultHomeButton accessibilityLabel={t`Home`} onPress={handleGoHome} testID={ChallengeResultFooterSelectors.HomeButton} />;
};
