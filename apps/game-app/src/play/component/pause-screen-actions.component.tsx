import { useLingui } from "@lingui/react/macro";
import LucidePlay from "lucide-react-native/icons/play";
import { use } from "react";
import { type PressableProps } from "react-native";

import { ShareIconConstant } from "../../@generic/constant/share-icon.constant.ts";
import { AppLinkButton } from "../../chrome/component/app-link-button.component.tsx";
import { GlassIconButton } from "../../chrome/component/glass-icon-button.component.tsx";
import { ScreenActionBar } from "../../chrome/component/screen-action-bar.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { PauseScreenSelectorsEnum } from "../enum/pause-screen-selectors.enum.ts";

import { ExitIcon } from "./exit-icon.component.tsx";

interface Props {
  readonly onQuit: NonNullable<PressableProps["onPress"]>;
  readonly onResume: NonNullable<PressableProps["onPress"]>;
  readonly onShare: NonNullable<PressableProps["onPress"]>;
}

export const PauseScreenActions = ({ onQuit, onResume, onShare }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  const shareButton = (
    <GlassIconButton
      accessibilityLabel={t`Share puzzle`}
      onPress={onShare}
      testID={PauseScreenSelectorsEnum.ShareButton}
    >
      <ShareIconConstant color={theme.colors.surface.raisedText} />
    </GlassIconButton>
  );
  const quitButton = (
    <GlassIconButton
      accessibilityLabel={t`Quit`}
      onPress={onQuit}
      testID={PauseScreenSelectorsEnum.QuitButton}
    >
      <ExitIcon color={theme.colors.danger} />
    </GlassIconButton>
  );

  return (
    <ScreenActionBar left={shareButton} right={quitButton}>
      <AppLinkButton
        icon={LucidePlay}
        onPress={onResume}
        testID={PauseScreenSelectorsEnum.ResumeButton}
        text={t`Continue`}
      />
    </ScreenActionBar>
  );
};
