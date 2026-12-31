import { useLingui } from "@lingui/react/macro";
import { AppChoice, AppChoiceItem } from "@suuudokuuu/ui";

import { emptyFn } from "@rnw-community/shared";

import { ImportScreenSelectorsEnum } from "../enum/import-screen-selectors.enum.ts";
import { ImportEntryKindStyles as styles } from "../style/import-entry-kind.style.ts";

interface Props {
  readonly isEntry: boolean;
  readonly onToggle: () => void;
  readonly width: number;
}

export const ImportEntryKind = ({ isEntry, onToggle, width }: Props) => {
  const { t } = useLingui();
  const containerStyles = [styles.container, { width }];
  const clueTestId = isEntry
    ? ImportScreenSelectorsEnum.EntryToggleButton
    : ImportScreenSelectorsEnum.EntryActiveButton;
  const entryTestId = isEntry
    ? ImportScreenSelectorsEnum.EntryActiveButton
    : ImportScreenSelectorsEnum.EntryToggleButton;

  const handleSelectClue = isEntry ? onToggle : emptyFn;
  const handleSelectEntry = isEntry ? emptyFn : onToggle;

  return (
    <AppChoice accessibilityLabel={t`Selected digit`} style={containerStyles}>
      <AppChoiceItem
        isSelected={!isEntry}
        onSelect={handleSelectClue}
        testID={clueTestId}
        text={t`Given`}
      />
      <AppChoiceItem
        isSelected={isEntry}
        onSelect={handleSelectEntry}
        testID={entryTestId}
        text={t`Filled in`}
      />
    </AppChoice>
  );
};
