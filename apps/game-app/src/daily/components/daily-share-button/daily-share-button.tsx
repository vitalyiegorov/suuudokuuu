import { useLingui } from '@lingui/react/macro';
import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';
import { use } from 'react';

import { AppLinkButton } from '../../../@generic/components/app-link-button/app-link-button.tsx';
import { ShareIconConstant } from '../../../@generic/constants/share-icon.constant.ts';
import { useShareGameState } from '../../../game/hooks/use-share-game-state/use-share-game-state.hook.ts';
import { decodeSharedGameState } from '../../../game/utils/decode-shared-game-state.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';

import { DailyShareButtonSelectors } from './daily-share-button.selectors.ts';
import { DailyShareButtonStyles as styles } from './daily-share-button.styles.ts';

const ShareIconSize = 18;

interface Props {
    readonly encodedState: string;
}

export const DailyShareButton = ({ encodedState }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);
    const handleShare = useShareGameState(SharedPayloadKindEnum.Puzzle, decodeSharedGameState(encodedState).gameState);

    return (
        <AppLinkButton
            accessibilityLabel={t`Share puzzle`}
            onPress={handleShare}
            style={styles.button}
            testID={DailyShareButtonSelectors.Button}
            variant="primary"
        >
            <ShareIconConstant color={theme.colors.inkText} size={ShareIconSize} />
        </AppLinkButton>
    );
};
