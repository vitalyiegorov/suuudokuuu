import { useLingui } from '@lingui/react/macro';

import { BlackText } from '../../../chrome/component/black-text.component.tsx';
import { CollapsibleChromePage } from '../../../chrome/component/collapsible-chrome-page.component.tsx';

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
