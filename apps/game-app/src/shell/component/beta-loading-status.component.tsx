import { useLingui } from "@lingui/react/macro";
import { AppStatus } from "@suuudokuuu/ui";
import { use } from "react";
import { ActivityIndicator, View } from "react-native";

import { ThemeContext } from "../../theme/context/theme.context.ts";

export const BetaLoadingStatus = () => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  return (
    <View accessibilityLiveRegion="polite">
      <AppStatus title={t`Loading the latest development build…`}>
        <ActivityIndicator
          accessibilityLabel={t`Loading development build`}
          accessibilityRole="progressbar"
          color={theme.colors.accent}
          size="large"
        />
      </AppStatus>
    </View>
  );
};
