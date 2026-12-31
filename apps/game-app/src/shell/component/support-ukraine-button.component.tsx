import { useLingui } from "@lingui/react/macro";
import { AppPressable } from "@suuudokuuu/ui";
import { Link } from "expo-router";

import { donationLinkConstant } from "../../@generic/constant/donation-link.constant.ts";
import { UkraineFlagIcon } from "../../chrome/component/ukraine-flag-icon.component.tsx";
import { SupportUkraineButtonStyles as styles } from "../style/support-ukraine-button.style.ts";

export const SupportUkraineButton = () => {
  const { t } = useLingui();

  return (
    <Link asChild href={donationLinkConstant}>
      <AppPressable
        accessibilityLabel={t`Support Ukraine`}
        accessibilityRole="link"
        style={styles.pressable}
      >
        <UkraineFlagIcon />
      </AppPressable>
    </Link>
  );
};
