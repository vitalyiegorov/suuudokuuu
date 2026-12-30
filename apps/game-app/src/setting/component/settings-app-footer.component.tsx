import { useLingui } from "@lingui/react/macro";
import { AppDivider, AppPressable, AppRow, AppSection, AppText } from "@suuudokuuu/ui";
import Constants from "expo-constants";
import { Link } from "expo-router";
import { View } from "react-native";

import { donationLinkConstant } from "../../@generic/constant/donation-link.constant.ts";
import { getBrand } from "../../@generic/util/get-brand.util.ts";
import { DisclosureChevron } from "../../chrome/component/disclosure-chevron.component.tsx";
import { UkraineFlagIcon } from "../../chrome/component/ukraine-flag-icon.component.tsx";
import { SettingsAppFooterSelectorsEnum } from "../enum/settings-app-footer-selectors.enum.ts";
import { SettingsAppFooterStyles as styles } from "../style/settings-app-footer.style.ts";

export const SettingsAppFooter = () => {
  const { t } = useLingui();

  const { appName } = getBrand();
  const version = Constants.expoConfig?.version ?? t`Unknown`;
  const versionLabel = t`${appName} · v${version}`;
  const supportUkraineText = t`Support Ukraine`;
  const flag = <UkraineFlagIcon />;
  const chevron = <DisclosureChevron />;

  return (
    <View style={styles.container}>
      <AppSection>
        <Link asChild href={donationLinkConstant}>
          <AppPressable
            accessibilityLabel={supportUkraineText}
            accessibilityRole="link"
            focusRing="inside"
            testID={SettingsAppFooterSelectorsEnum.SupportUkraineLink}
          >
            <AppRow title={supportUkraineText} trailing={flag} />
          </AppPressable>
        </Link>
        <AppDivider />
        <Link asChild href="https://github.com/vitalyiegorov/suuudokuuu/issues/new">
          <AppPressable
            accessibilityRole="link"
            focusRing="inside"
            testID={SettingsAppFooterSelectorsEnum.ReportBugLink}
          >
            <AppRow title={t`Report a bug`} trailing={chevron} />
          </AppPressable>
        </Link>
        <AppDivider />
        <Link asChild href="/privacy-policy">
          <AppPressable
            accessibilityRole="link"
            focusRing="inside"
            testID={SettingsAppFooterSelectorsEnum.PrivacyPolicyLink}
          >
            <AppRow title={t`Privacy policy`} trailing={chevron} />
          </AppPressable>
        </Link>
      </AppSection>

      <AppText numberOfLines={1} style={styles.version} tone="hint" variant="caption">
        {versionLabel}
      </AppText>
    </View>
  );
};
