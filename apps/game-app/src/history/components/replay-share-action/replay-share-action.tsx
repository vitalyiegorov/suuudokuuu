import { useLingui } from '@lingui/react/macro';
import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';
import LucideSwords from 'lucide-react-native/icons/swords';
import { use } from 'react';

import { AppIconButton } from '../../../@generic/components/app-icon-button/app-icon-button.tsx';
import { ShareIconConstant } from '../../../@generic/constants/share-icon.constant.ts';
import { useShareGameState } from '../../../game/hooks/use-share-game-state/use-share-game-state.hook.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';

import { ReplayShareActionSelectors } from './replay-share-action.selectors.ts';
import { ReplayShareActionStyles as styles } from './replay-share-action.styles.ts';

import type { CurrentRunType } from '@suuudokuuu/progress';

const ShareIconSize = 22;

interface Props {
    readonly gameState: CurrentRunType;
}

export const ReplayShareAction = ({ gameState }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const { isChallengeRun } = gameState;
    const handlePress = useShareGameState(isChallengeRun ? SharedPayloadKindEnum.Challenge : SharedPayloadKindEnum.Puzzle, gameState);
    const accessibilityLabel = isChallengeRun ? t`Challenge` : t`Share puzzle`;
    const ShareIcon = isChallengeRun ? LucideSwords : ShareIconConstant;
    const iconColor = theme.colors.surface.raisedText;

    return (
        <AppIconButton
            accessibilityLabel={accessibilityLabel}
            onPress={handlePress}
            size="compact"
            style={styles.button}
            testID={ReplayShareActionSelectors.Button}
            variant="inverted"
        >
            <ShareIcon color={iconColor} size={ShareIconSize} />
        </AppIconButton>
    );
};
