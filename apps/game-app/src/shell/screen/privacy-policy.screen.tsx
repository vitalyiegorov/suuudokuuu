import { useLingui } from "@lingui/react/macro";
import { AppText } from "@suuudokuuu/ui";

import { CollapsibleChromePage } from "../../chrome/component/collapsible-chrome-page.component.tsx";
import { privacyPolicyConstant } from "../constant/privacy-policy.constant.ts";
import { PrivacyPolicyScreenSelectorsEnum } from "../enum/privacy-policy-screen-selectors.enum.ts";

export const PrivacyPolicyScreen = () => {
  const { t } = useLingui();

  return (
    <CollapsibleChromePage testID={PrivacyPolicyScreenSelectorsEnum.Root} title={t`Privacy policy`}>
      <AppText>{privacyPolicyConstant}</AppText>
    </CollapsibleChromePage>
  );
};
