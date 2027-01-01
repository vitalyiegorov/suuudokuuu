import { useWindowDimensions } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { AppPressable } from "../../press/component/app-pressable.component.tsx";
import { AppFitText } from "../../text/component/app-fit-text.component.tsx";
import { AppChoiceItemStyles } from "../style/app-choice-item.style.ts";

const MinimumTextScale = 0.8;
const LargeTextMinimumScale = 0.5;

interface Props {
  readonly detail?: string;
  readonly isSelected: boolean;
  readonly onSelect: () => void;
  readonly testID?: string;
  readonly text: string;
}

export const AppChoiceItem = ({ detail, isSelected, onSelect, testID, text }: Props) => {
  const { fontScale } = useWindowDimensions();

  const styles = AppChoiceItemStyles.useVariants({ isSelected });

  const minimumFontScale = fontScale > 1 ? LargeTextMinimumScale : MinimumTextScale;
  const accessibilityLabel = isDefined(detail) ? `${text}, ${detail}` : text;
  const accessibilityState = { selected: isSelected };
  const webStateProps = { "aria-pressed": isSelected };
  const titleStyles = [styles.title, isDefined(detail) && styles.tileTitle];
  const itemStyles = [styles.item, isDefined(detail) && styles.tile];

  return (
    <AppPressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      onPress={onSelect}
      style={itemStyles}
      testID={testID}
      {...webStateProps}
    >
      <AppFitText minimumFontScale={minimumFontScale} style={titleStyles} variant="label">
        {text}
      </AppFitText>
      {isDefined(detail) && (
        <AppFitText
          minimumFontScale={minimumFontScale}
          numberOfLines={2}
          style={styles.detail}
          variant="caption"
        >
          {detail}
        </AppFitText>
      )}
    </AppPressable>
  );
};
