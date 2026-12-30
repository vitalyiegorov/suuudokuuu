import { useLingui } from "@lingui/react/macro";
import { SpacingConstant } from "@suuudokuuu/theme";
import { AppButton, AppCard } from "@suuudokuuu/ui";
import { useState } from "react";
import { Modal, View } from "react-native";
import ColorPicker from "reanimated-color-picker/lib/module/ColorPicker";
import { Panel1 } from "reanimated-color-picker/lib/module/components/Panels/Panel1";
import { Preview } from "reanimated-color-picker/lib/module/components/Preview";
import { HueSlider } from "reanimated-color-picker/lib/module/components/Sliders/Hue/HueSlider";
import { OpacitySlider } from "reanimated-color-picker/lib/module/components/Sliders/OpacitySlider";

import { SheetHeader } from "../../chrome/component/sheet-header.component.tsx";
import { ThemeEditorColorSheetStyles as styles } from "../style/theme-editor-color-sheet.style.ts";

import type { OnEventFn } from "@rnw-community/shared";

const PickerStyle = { gap: SpacingConstant.xl, paddingHorizontal: SpacingConstant.lg };

interface Props {
  readonly initialValue: string;
  readonly label: string;
  readonly onCancel: OnEventFn;
  readonly onConfirm: OnEventFn<string>;
}

export const ThemeEditorColorSheet = ({ initialValue, label, onCancel, onConfirm }: Props) => {
  const { t } = useLingui();
  const [selectedColor, setSelectedColor] = useState(initialValue);

  const handleColorComplete = ({ rgba }: { readonly rgba: string }) => {
    setSelectedColor(rgba);
  };
  const handleConfirm = () => {
    onConfirm(selectedColor);
  };

  return (
    <Modal animationType="fade" onRequestClose={onCancel} transparent>
      <View style={styles.backdrop}>
        <AppCard style={styles.card}>
          <SheetHeader onClose={onCancel} title={label} />

          <ColorPicker onCompleteJS={handleColorComplete} style={PickerStyle} value={initialValue}>
            <Preview hideInitialColor />
            <Panel1 />
            <HueSlider />
            <OpacitySlider />
          </ColorPicker>

          <View style={styles.actions}>
            <AppButton onPress={handleConfirm} text={t`Apply`} />
          </View>
        </AppCard>
      </View>
    </Modal>
  );
};
