import { useLingui } from '@lingui/react/macro';
import { SharedPayloadKindEnum } from '@suuudokuuu/encoder';
import { use } from 'react';

import { ShareIconConstant } from '../../@generic/constant/share-icon.constant.ts';
import { AppLinkButton } from '../../chrome/component/app-link-button.component.tsx';
import { useShareGameState } from '../../game/hook/use-share-game-state.hook.ts';
import { decodeSharedGameState } from '../../game/util/decode-shared-game-state.util.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DailyShareButtonSelectorsEnum } from '../enum/daily-share-button-selectors.enum.ts';
import { DailyShareButtonStyles as styles } from '../style/daily-share-button.style.ts';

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
            testID={DailyShareButtonSelectorsEnum.Button}
            variant="primary"
        >
            <ShareIconConstant color={theme.colors.inkText} size={ShareIconSize} />
        </AppLinkButton>
    );
};
