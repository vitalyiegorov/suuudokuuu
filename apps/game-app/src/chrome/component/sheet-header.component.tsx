import { useLingui } from "@lingui/react/macro";
import { AppIconButton, AppSheetHeader } from "@suuudokuuu/ui";
import LucideX from "lucide-react-native/icons/x";

import { SheetHeaderSelectorsEnum } from "../enum/sheet-header-selectors.enum.ts";
import { closeSheet } from "../util/close-sheet.util.ts";

import type { OnEventFn } from "@rnw-community/shared";
import type { ComponentProps } from "react";

interface Props extends Omit<ComponentProps<typeof AppSheetHeader>, "trailing"> {
  readonly onClose?: OnEventFn;
}

export const SheetHeader = ({ onClose = closeSheet, ...props }: Props) => {
  const { t } = useLingui();

  const closeButton = (
    <AppIconButton
      accessibilityLabel={t`Close`}
      icon={LucideX}
      onPress={onClose}
      size="sm"
      testID={SheetHeaderSelectorsEnum.CloseButton}
      variant="plain"
    />
  );

  return <AppSheetHeader {...props} trailing={closeButton} />;
};
