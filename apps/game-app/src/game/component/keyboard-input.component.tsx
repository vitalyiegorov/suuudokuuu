import { requireNativeView } from "expo";

import { KeyboardInputStyles as styles } from "../style/keyboard-input.style.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { NativeSyntheticEvent, ViewProps } from "react-native";
import type { KeyShortcutInterface } from "../interface/key-shortcut.interface.ts";
import type { KeyStrokeInterface } from "../interface/key-stroke.interface.ts";

interface Props {
  readonly active: boolean;
  readonly onKeyPress: (stroke: KeyStrokeInterface, isHistoryKey: boolean) => void;
  readonly shortcuts: readonly KeyShortcutInterface[];
}

type NativeKeyPressType = NativeSyntheticEvent<
  Omit<KeyStrokeInterface, "key"> & Record<"metaKey", boolean>
>;

const NativeKeyboardInput = requireNativeView<
  Pick<Props, "active" | "shortcuts"> &
    ViewProps &
    Record<"onKeyPress", OnEventFn<NativeKeyPressType>>
>("hardware-keyboard");

export const KeyboardInput = ({ active, onKeyPress, shortcuts }: Props) => {
  const handleKeyPress = ({ nativeEvent: { code, metaKey, shiftKey } }: NativeKeyPressType) => {
    if (active) {
      onKeyPress({ code, key: code === "Space" ? " " : code, shiftKey }, metaKey);
    }
  };

  return (
    <NativeKeyboardInput
      accessible={false}
      active={active}
      importantForAccessibility="no"
      onKeyPress={handleKeyPress}
      shortcuts={shortcuts}
      style={styles.hiddenInput}
    />
  );
};
