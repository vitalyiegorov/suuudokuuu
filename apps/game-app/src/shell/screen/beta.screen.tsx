import { useLingui } from '@lingui/react/macro';
import { View } from 'react-native';

import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { BetaEmptyStatus } from '../component/beta-empty-status.component.tsx';
import { BetaErrorStatus } from '../component/beta-error-status.component.tsx';
import { BetaInstallActions } from '../component/beta-install-actions.component.tsx';
import { BetaLoadingStatus } from '../component/beta-loading-status.component.tsx';
import { BetaPlatformInstructions } from '../component/beta-platform-instructions.component.tsx';
import { BetaReleaseDetails } from '../component/beta-release-details.component.tsx';
import { BetaScreenSelectorsEnum } from '../enum/beta-screen-selectors.enum.ts';
import { useBetaRelease } from '../hook/use-beta-release.hook.ts';
import { BetaScreenStyles as styles } from '../style/beta-screen.style.ts';

export const BetaScreen = () => {
    const { t } = useLingui();
    const { retry, state } = useBetaRelease();

    return (
        <CollapsibleChromePage
            contentContainerStyle={styles.scrollContent}
            testID={BetaScreenSelectorsEnum.Root}
            title={t`Development builds`}
        >
            {state.status === 'loading' && <BetaLoadingStatus />}
            {state.status === 'empty' && <BetaEmptyStatus />}
            {state.status === 'error' && <BetaErrorStatus onRetry={retry} />}
            {state.status === 'ready' && (
                <View accessibilityLiveRegion="polite" style={styles.readyContent}>
                    <BetaReleaseDetails release={state.release} />
                    <BetaInstallActions />
                    <BetaPlatformInstructions />
                </View>
            )}
        </CollapsibleChromePage>
    );
};
