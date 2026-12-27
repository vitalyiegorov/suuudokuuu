import { useLingui } from '@lingui/react/macro';
import { View } from 'react-native';

import { CollapsibleChromePage } from '../../../@generic/components/collapsible-chrome-page/collapsible-chrome-page.tsx';

import { BetaScreenSelectors } from './beta-screen.selectors.ts';
import { BetaScreenStyles as styles } from './beta-screen.styles.ts';
import { BetaEmptyStatus } from './components/beta-empty-status/beta-empty-status.tsx';
import { BetaErrorStatus } from './components/beta-error-status/beta-error-status.tsx';
import { BetaInstallActions } from './components/beta-install-actions/beta-install-actions.tsx';
import { BetaLoadingStatus } from './components/beta-loading-status/beta-loading-status.tsx';
import { BetaPlatformInstructions } from './components/beta-platform-instructions/beta-platform-instructions.tsx';
import { BetaReleaseDetails } from './components/beta-release-details/beta-release-details.tsx';
import { useBetaRelease } from './hooks/use-beta-release.hook.ts';

export const BetaScreen = () => {
    const { t } = useLingui();
    const { retry, state } = useBetaRelease();

    return (
        <CollapsibleChromePage contentContainerStyle={styles.scrollContent} testID={BetaScreenSelectors.Root} title={t`Development builds`}>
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
