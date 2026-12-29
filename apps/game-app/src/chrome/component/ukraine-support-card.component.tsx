import { Trans, useLingui } from "@lingui/react/macro";
import { MaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppSurfaceCard } from "@suuudokuuu/ui";
import { use } from "react";
import { Text, View } from "react-native";

import { donationLinkConstant } from "../../@generic/constant/donation-link.constant.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { UkraineSupportCardStyles as styles } from "../style/ukraine-support-card.style.ts";

import { AppLinkButton } from "./app-link-button.component.tsx";
import { BlackText } from "./black-text.component.tsx";
import { UkraineFlagIcon } from "./ukraine-flag-icon.component.tsx";

interface Props {
  readonly testID: string;
}

export const UkraineSupportCard = ({ testID }: Props) => {
  const { theme } = use(ThemeContext);
  const { t } = useLingui();
  const titleStyles = [styles.title, { color: theme.colors.text.primary }];
  const descriptionStyles = [styles.description, { color: theme.colors.text.primary }];

  return (
    <AppSurfaceCard>
      <View style={styles.titleRow}>
        <View style={styles.flag}>
          <UkraineFlagIcon />
        </View>

        <BlackText
          adjustsFontSizeToFit
          minimumFontScale={0.68}
          numberOfLines={1}
          style={titleStyles}
        >
          <Trans>Ukraine keeps fighting</Trans>
        </BlackText>
      </View>

      <Text maxFontSizeMultiplier={MaxFontSizeMultiplierConstant} style={descriptionStyles}>
        <Trans>The fight for freedom in Ukraine continues. Every $1 makes a difference.</Trans>
      </Text>

      <AppLinkButton
        accessibilityRole="link"
        href={donationLinkConstant}
        size="regular"
        style={styles.button}
        testID={testID}
        text={t`Help Ukraine win`}
        textStyle={styles.buttonText}
        variant="inverted"
      />
    </AppSurfaceCard>
  );
};
