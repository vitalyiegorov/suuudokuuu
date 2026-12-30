import { useLingui } from "@lingui/react/macro";
import { AppActionBar, AppButton, AppIconButton } from "@suuudokuuu/ui";
import LucideHouse from "lucide-react-native/icons/house";
import LucidePlay from "lucide-react-native/icons/play";
import { type PressableProps } from "react-native";

import { ShareIconConstant } from "../../@generic/constant/share-icon.constant.ts";
import { PauseScreenSelectorsEnum } from "../enum/pause-screen-selectors.enum.ts";

interface Props {
  readonly onHome: NonNullable<PressableProps["onPress"]>;
  readonly onResume: NonNullable<PressableProps["onPress"]>;
  readonly onShare: NonNullable<PressableProps["onPress"]>;
}

export const PauseScreenActions = ({ onHome, onResume, onShare }: Props) => {
  const { t } = useLingui();

  const shareButton = (
    <AppIconButton
      accessibilityLabel={t`Share puzzle`}
      icon={ShareIconConstant}
      onPress={onShare}
      testID={PauseScreenSelectorsEnum.ShareButton}
    />
  );
  const homeButton = (
    <AppIconButton
      accessibilityLabel={t`Home`}
      icon={LucideHouse}
      onPress={onHome}
      testID={PauseScreenSelectorsEnum.HomeButton}
    />
  );

  return (
    <AppActionBar left={shareButton} right={homeButton}>
      <AppButton
        icon={LucidePlay}
        onPress={onResume}
        testID={PauseScreenSelectorsEnum.ResumeButton}
        text={t`Continue`}
      />
    </AppActionBar>
  );
};
