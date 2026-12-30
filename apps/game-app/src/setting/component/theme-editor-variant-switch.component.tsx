import { useLingui } from "@lingui/react/macro";
import { ColorSchemaEnum } from "@suuudokuuu/progress";
import { AppChoice, AppChoiceItem } from "@suuudokuuu/ui";

import type { OnEventFn } from "@rnw-community/shared";

interface Props {
  readonly onChange: OnEventFn<ColorSchemaEnum>;
  readonly variant: ColorSchemaEnum;
}

export const ThemeEditorVariantSwitch = ({ onChange, variant }: Props) => {
  const { t } = useLingui();

  const handleSelectLight = () => onChange(ColorSchemaEnum.Light);
  const handleSelectDark = () => onChange(ColorSchemaEnum.Dark);

  return (
    <AppChoice accessibilityLabel={t`Theme`}>
      <AppChoiceItem
        isSelected={variant === ColorSchemaEnum.Light}
        onSelect={handleSelectLight}
        text={t`Light`}
      />
      <AppChoiceItem
        isSelected={variant === ColorSchemaEnum.Dark}
        onSelect={handleSelectDark}
        text={t`Dark`}
      />
    </AppChoice>
  );
};
