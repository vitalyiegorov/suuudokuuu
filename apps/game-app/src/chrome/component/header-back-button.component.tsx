import { useLingui } from "@lingui/react/macro";
import { AppIconButton } from "@suuudokuuu/ui";
import { type Href, useRouter } from "expo-router";
import ChevronLeft from "lucide-react-native/icons/chevron-left";
import ChevronRight from "lucide-react-native/icons/chevron-right";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { i18nIsRightToLeftLocale } from "../../@generic/util/i18n-is-right-to-left-locale.util.ts";
import { HeaderBackButtonSelectorsEnum } from "../enum/header-back-button-selectors.enum.ts";

import type { StyleProp, ViewStyle } from "react-native";

interface Props {
  readonly fallbackHref?: Href;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

export const HeaderBackButton = ({
  fallbackHref = HomeHrefConstant,
  style,
  testID = HeaderBackButtonSelectorsEnum.Root,
}: Props) => {
  const { i18n, t } = useLingui();
  const router = useRouter();

  const handlePress = () => {
    if (router.canGoBack()) {
      router.back();

      return;
    }

    router.replace(fallbackHref);
  };

  const BackChevron = i18nIsRightToLeftLocale(i18n.locale) ? ChevronRight : ChevronLeft;

  return (
    <AppIconButton
      accessibilityLabel={t`Back`}
      icon={BackChevron}
      onPress={handlePress}
      size="sm"
      style={style}
      testID={testID}
      variant="plain"
    />
  );
};
