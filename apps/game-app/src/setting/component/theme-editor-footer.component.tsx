import { useLingui } from "@lingui/react/macro";
import { AppActionBar, AppButton, AppIconButton } from "@suuudokuuu/ui";
import RotateCcw from "lucide-react-native/icons/rotate-ccw";

import { StickyFooterBand } from "../../chrome/component/sticky-footer-band.component.tsx";
import { ThemeEditorScreenSelectorsEnum } from "../enum/theme-editor-screen-selectors.enum.ts";
import { ThemeEditorScreenStyles as styles } from "../style/theme-editor-screen.style.ts";

import type { OnEventFn } from "@rnw-community/shared";

interface Props {
  readonly onReset: OnEventFn;
  readonly onSave: OnEventFn;
}

export const ThemeEditorFooter = ({ onReset, onSave }: Props) => {
  const { t } = useLingui();

  const resetButton = (
    <AppIconButton accessibilityLabel={t`Reset`} icon={RotateCcw} onPress={onReset} />
  );

  return (
    <StickyFooterBand contentStyle={styles.footer}>
      <AppActionBar left={resetButton}>
        <AppButton
          onPress={onSave}
          testID={ThemeEditorScreenSelectorsEnum.SaveButton}
          text={t`Save`}
        />
      </AppActionBar>
    </StickyFooterBand>
  );
};
