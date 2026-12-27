import { useLingui } from '@lingui/react/macro';

import { AppIconButton } from '../../../../@generic/components/app-icon-button/app-icon-button.tsx';
import { ShareIconConstant } from '../../../../@generic/constants/share-icon.constant.ts';
import { useShareGame } from '../../../../game/hooks/use-share-game.hook.ts';
import { GameScreenSelectors } from '../game-screen.selectors.ts';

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
            testID={GameScreenSelectors.ShareButton}
            variant="inverted"
        >
            <ShareIconConstant color={iconColor} />
        </AppIconButton>
    );
};
