import { useLingui } from "@lingui/react";
import { SystemFontContext } from "@suuudokuuu/ui";
import { useEffect } from "react";
import { Platform, View } from "react-native";

import { i18nIsRightToLeftLocale } from "../../@generic/util/i18n-is-right-to-left-locale.util.ts";
import { LayoutDirectionViewStyles as styles } from "../style/layout-direction-view.style.ts";

import type { ReactNode } from "react";

const SystemFontLocales: ReadonlySet<string> = new Set(["ar", "bn", "hi", "ur", "zh"]);

interface Props {
  readonly children: ReactNode;
}

export const LayoutDirectionView = ({ children }: Props) => {
  const {
    i18n: { locale },
  } = useLingui();

  const direction = i18nIsRightToLeftLocale(locale) ? "rtl" : "ltr";

  useEffect(() => {
    if (Platform.OS === "web") {
      document.documentElement.dir = direction;
      document.documentElement.lang = locale;
    }
  }, [direction, locale]);

  return (
    <SystemFontContext value={SystemFontLocales.has(locale)}>
      <View style={styles.root(direction)}>{children}</View>
    </SystemFontContext>
  );
};
