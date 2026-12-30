import { useLingui } from "@lingui/react/macro";
import { validateCustomThemeColors } from "@suuudokuuu/theme";
import { AppText } from "@suuudokuuu/ui";

import { useThemeTokenLabels } from "../hook/use-theme-token-labels.hook.ts";

import { ThemeEditorScreenStyles as styles } from "../style/theme-editor-screen.style.ts";

import type { ThemeInterface } from "@suuudokuuu/theme";

interface Props {
  readonly colors: ThemeInterface["colors"];
}

export const ThemeEditorContrastWarnings = ({ colors }: Props) => {
  const { t } = useLingui();
  const { getTokenLabel } = useThemeTokenLabels();

  return validateCustomThemeColors(colors).map((issue) => {
    const foregroundLabel = getTokenLabel(issue.foregroundKey);
    const backgroundLabel = getTokenLabel(issue.backgroundKey);
    const contrastRatioText = issue.contrastRatio.toFixed(1);
    const { minimumRatio } = issue;

    return (
      <AppText
        key={`${issue.foregroundKey}-${issue.backgroundKey}`}
        style={styles.warning}
        tone="danger"
        variant="caption"
      >
        {t`${foregroundLabel} on ${backgroundLabel}: ${contrastRatioText} — minimum ${minimumRatio}`}
      </AppText>
    );
  });
};
