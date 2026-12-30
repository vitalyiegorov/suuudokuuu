import { useLingui } from "@lingui/react/macro";
import { AppButton, AppStatus } from "@suuudokuuu/ui";
import LucideRefreshCw from "lucide-react-native/icons/refresh-cw";
import { View } from "react-native";

import { BetaScreenSelectorsEnum } from "../enum/beta-screen-selectors.enum.ts";

interface Props {
  readonly onRetry: () => void;
}

export const BetaErrorStatus = ({ onRetry }: Props) => {
  const { t } = useLingui();

  return (
    <View accessibilityLiveRegion="polite" accessibilityRole="alert">
      <AppStatus
        description={t`We could not load the latest development build. Please try again.`}
        title={t`Development build unavailable`}
      >
        <AppButton
          accessibilityHint={t`Attempts to load the latest development build again`}
          accessibilityLabel={t`Retry loading development build`}
          icon={LucideRefreshCw}
          onPress={onRetry}
          testID={BetaScreenSelectorsEnum.RetryButton}
          text={t`Try again`}
        />
      </AppStatus>
    </View>
  );
};
