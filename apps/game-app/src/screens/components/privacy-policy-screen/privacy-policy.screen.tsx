import { useLingui } from '@lingui/react/macro';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { CollapsibleChromePage } from '../../../@generic/components/collapsible-chrome-page/collapsible-chrome-page.tsx';

import { PrivacyPolicyScreenSelectors } from './privacy-policy-screen.selectors.ts';
import { privacyPolicyConstant } from './privacy-policy.constant.ts';

export const PrivacyPolicyScreen = () => {
    const { t } = useLingui();

    return (
        <CollapsibleChromePage testID={PrivacyPolicyScreenSelectors.Root} title={t`Privacy policy`}>
            <BlackText>{privacyPolicyConstant}</BlackText>
        </CollapsibleChromePage>
    );
};
