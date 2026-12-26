import { useLingui } from '@lingui/react/macro';

import { BlackText } from '../../../@generic/components/black-text/black-text';
import { CollapsibleChromePage } from '../../../@generic/components/collapsible-chrome-page/collapsible-chrome-page';

import { PrivacyPolicyScreenSelectors } from './privacy-policy-screen.selectors';
import { privacyPolicyConstant } from './privacy-policy.constant';

export const PrivacyPolicyScreen = () => {
    const { t } = useLingui();

    return (
        <CollapsibleChromePage testID={PrivacyPolicyScreenSelectors.Root} title={t`Privacy policy`}>
            <BlackText>{privacyPolicyConstant}</BlackText>
        </CollapsibleChromePage>
    );
};
