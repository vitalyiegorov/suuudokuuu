import { useLingui } from "@lingui/react/macro";
import { AppChip, AppPressable } from "@suuudokuuu/ui";
import Zap from "lucide-react-native/icons/zap";
import { useUnistyles } from "react-native-unistyles";

import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { ChallengeModeSwitchSelectorsEnum } from "../enum/challenge-mode-switch-selectors.enum.ts";
import { ChallengeModeSwitchStyles as styles } from "../style/challenge-mode-switch.style.ts";

const GlyphSize = 14;

export const ChallengeModeSwitch = () => {
  const { t } = useLingui();
  const { theme } = useUnistyles();
  const saveSettings = useSaveSettings();
  const isChallengeMode = useSettings().lastGameChallengeMode;

  const handlePress = () => {
    saveSettings({ lastGameChallengeMode: !isChallengeMode });
  };

  const glyphColor = isChallengeMode ? theme.colors.inkText : theme.colors.text.primary;
  const glyphFill = isChallengeMode ? glyphColor : "transparent";
  const glyph = <Zap color={glyphColor} fill={glyphFill} size={GlyphSize} strokeWidth={2.6} />;
  const accessibilityState = { checked: isChallengeMode };

  return (
    <AppPressable
      aria-checked={isChallengeMode}
      accessibilityHint={t`Challenge runs cannot be paused and record when you leave the app`}
      accessibilityLabel={t`Challenge mode`}
      accessibilityRole="switch"
      accessibilityState={accessibilityState}
      onPress={handlePress}
      pressEffect="shrink"
      style={styles.pressable}
      testID={ChallengeModeSwitchSelectorsEnum.Root}
    >
      <AppChip isSelected={isChallengeMode} leading={glyph} text={t`Challenge`} />
    </AppPressable>
  );
};
