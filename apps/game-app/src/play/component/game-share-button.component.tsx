import { useLingui } from '@lingui/react/macro';

import { ShareIconConstant } from '../../@generic/constant/share-icon.constant.ts';
import { AppIconButton } from '../../chrome/component/app-icon-button.component.tsx';
import { useShareGame } from '../../game/hook/use-share-game.hook.ts';
import { GameScreenSelectorsEnum } from '../enum/game-screen-selectors.enum.ts';

interface Props {
    readonly iconColor: string;
}

export const GameShareButton = ({ iconColor }: Props) => {
    const { t } = useLingui();
    const handleShare = useShareGame();

    return (
        <AppIconButton
            accessibilityLabel={t`Share this puzzle`}
            hitSlop={10}
            onPress={handleShare}
            testID={GameScreenSelectorsEnum.ShareButton}
            variant="inverted"
        >
            <ShareIconConstant color={iconColor} />
        </AppIconButton>
    );
};
