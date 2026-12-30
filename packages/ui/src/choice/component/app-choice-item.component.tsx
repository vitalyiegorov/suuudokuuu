import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";

import { isDefined } from "@rnw-community/shared";

import { AppPressable } from "../../press/component/app-pressable.component.tsx";
import { AppText } from "../../text/component/app-text.component.tsx";
import { useCappedTextStyle } from "../../text/hook/use-capped-text-style.hook.ts";
import { AppChoiceItemStyles as styles } from "../style/app-choice-item.style.ts";

const MinimumTextScale = 0.8;

interface Props {
  readonly detail?: string;
  readonly isSelected: boolean;
  readonly onSelect: () => void;
  readonly testID?: string;
  readonly text: string;
}

export const AppChoiceItem = ({ detail, isSelected, onSelect, testID, text }: Props) => {
  const titleTextStyle = useCappedTextStyle("label", CompactMaxFontSizeMultiplierConstant);
  const detailTextStyle = useCappedTextStyle("caption", CompactMaxFontSizeMultiplierConstant);

  styles.useVariants({ isSelected });

  const accessibilityLabel = isDefined(detail) ? `${text}, ${detail}` : text;
  const accessibilityState = { selected: isSelected };
  const webStateProps = { "aria-pressed": isSelected };
  const itemStyles = [styles.item, isDefined(detail) && styles.tile];
  const titleStyles = [styles.title, titleTextStyle];
  const detailStyles = [styles.detail, detailTextStyle];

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
      <AppText
        adjustsFontSizeToFit
        allowFontScaling={false}
        minimumFontScale={MinimumTextScale}
        numberOfLines={1}
        style={titleStyles}
        variant="label"
      >
        {text}
      </AppText>
      {isDefined(detail) && (
        <AppText
          adjustsFontSizeToFit
          allowFontScaling={false}
          minimumFontScale={MinimumTextScale}
          numberOfLines={2}
          style={detailStyles}
          variant="caption"
        >
          {detail}
        </AppText>
      )}
    </AppPressable>
  );
};
