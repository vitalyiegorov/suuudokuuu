import { useLingui } from "@lingui/react/macro";
import { AppStatus } from "@suuudokuuu/ui";
import { View } from "react-native";

export const BetaEmptyStatus = () => {
  const { t } = useLingui();

  return (
    <View accessibilityLiveRegion="polite" accessibilityRole="alert">
      <AppStatus
        description={t`No complete development build has been published yet. Please check again later.`}
        title={t`No development build is available`}
      />
    </View>
  );
};
