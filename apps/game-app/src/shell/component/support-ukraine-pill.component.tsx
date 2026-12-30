import { useLingui } from "@lingui/react/macro";
import { AppChip, AppPressable } from "@suuudokuuu/ui";
import { Link } from "expo-router";

import { donationLinkConstant } from "../../@generic/constant/donation-link.constant.ts";
import { UkraineFlagIcon } from "../../chrome/component/ukraine-flag-icon.component.tsx";
import { SupportUkrainePillStyles as styles } from "../style/support-ukraine-pill.style.ts";

export const SupportUkrainePill = () => {
  const { t } = useLingui();

  const flag = <UkraineFlagIcon />;

  return (
    <Link asChild href={donationLinkConstant}>
      <AppPressable
        accessibilityLabel={t`Support Ukraine`}
        accessibilityRole="link"
        style={styles.pressable}
      >
        <AppChip text={t`Support`} trailing={flag} />
      </AppPressable>
    </Link>
  );
};
