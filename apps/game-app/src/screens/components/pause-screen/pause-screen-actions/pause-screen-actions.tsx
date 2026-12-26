import { useLingui } from '@lingui/react/macro';
import LucidePlay from 'lucide-react-native/icons/play';
import { use } from 'react';
import { type PressableProps } from 'react-native';

import { AppLinkButton } from '../../../../@generic/components/app-link-button/app-link-button.tsx';
import { ExitIcon } from '../../../../@generic/components/exit-icon/exit-icon.tsx';
import { GlassIconButton } from '../../../../@generic/components/glass-icon-button/glass-icon-button.tsx';
import { ScreenActionBar } from '../../../../@generic/components/screen-action-bar/screen-action-bar.tsx';
import { ShareIconConstant } from '../../../../@generic/constants/share-icon.constant.ts';
import { ThemeContext } from '../../../../theme/context/theme.context.tsx';
import { PauseScreenSelectors } from '../pause-screen.selectors.ts';

interface Props {
    readonly onQuit: NonNullable<PressableProps['onPress']>;
    readonly onResume: NonNullable<PressableProps['onPress']>;
    readonly onShare: NonNullable<PressableProps['onPress']>;
}

export const PauseScreenActions = ({ onQuit, onResume, onShare }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const shareButton = (
        <GlassIconButton accessibilityLabel={t`Share puzzle`} onPress={onShare} testID={PauseScreenSelectors.ShareButton}>
            <ShareIconConstant color={theme.colors.surface.raisedText} />
        </GlassIconButton>
    );
    const quitButton = (
        <GlassIconButton accessibilityLabel={t`Quit`} onPress={onQuit} testID={PauseScreenSelectors.QuitButton}>
            <ExitIcon color={theme.colors.danger} />
        </GlassIconButton>
    );

    return (
        <ScreenActionBar left={shareButton} right={quitButton}>
            <AppLinkButton icon={LucidePlay} onPress={onResume} testID={PauseScreenSelectors.ResumeButton} text={t`Continue`} />
        </ScreenActionBar>
    );
};
