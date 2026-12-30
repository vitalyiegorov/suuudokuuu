import { Trans, useLingui } from "@lingui/react/macro";
import { AppButton, AppCard, AppText } from "@suuudokuuu/ui";
import { Link } from "expo-router";
import { View } from "react-native";

import { donationLinkConstant } from "../../@generic/constant/donation-link.constant.ts";
import { UkraineSupportCardStyles as styles } from "../style/ukraine-support-card.style.ts";

import { UkraineFlagIcon } from "./ukraine-flag-icon.component.tsx";

interface Props {
  readonly testID: string;
}

export const UkraineSupportCard = ({ testID }: Props) => {
  const { t } = useLingui();

  return (
    <AppCard style={styles.card}>
      <View style={styles.titleRow}>
        <UkraineFlagIcon />

        <AppText style={styles.title} variant="label">
          <Trans>Ukraine keeps fighting</Trans>
        </AppText>
      </View>

      <AppText tone="hint" variant="caption">
        <Trans>The fight for freedom in Ukraine continues. Every $1 makes a difference.</Trans>
      </AppText>

      <Link asChild href={donationLinkConstant}>
        <AppButton
          accessibilityRole="link"
          testID={testID}
          text={t`Help Ukraine win`}
          variant="secondary"
        />
      </Link>
    </AppCard>
  );
};
