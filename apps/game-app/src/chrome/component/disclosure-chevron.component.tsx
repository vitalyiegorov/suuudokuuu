import { useLingui } from "@lingui/react/macro";
import LucideChevronLeft from "lucide-react-native/icons/chevron-left";
import LucideChevronRight from "lucide-react-native/icons/chevron-right";
import { use } from "react";

import { i18nIsRightToLeftLocale } from "../../@generic/util/i18n-is-right-to-left-locale.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DisclosureChevronSizeConstant } from "../constant/disclosure-chevron-size.constant.ts";

export const DisclosureChevron = () => {
  const { i18n } = useLingui();
  const { theme } = use(ThemeContext);

  const Chevron = i18nIsRightToLeftLocale(i18n.locale) ? LucideChevronLeft : LucideChevronRight;

  return <Chevron color={theme.colors.text.hint} size={DisclosureChevronSizeConstant} />;
};
