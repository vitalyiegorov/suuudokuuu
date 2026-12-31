import { AppDivider } from "@suuudokuuu/ui";
import { Fragment, useRef } from "react";
import { Platform, ScrollView, type ScrollViewInstance } from "react-native";

import { SheetHeader } from "../../chrome/component/sheet-header.component.tsx";
import { SettingsOptionSheetSelectorsEnum } from "../enum/settings-option-sheet-selectors.enum.ts";
import { SettingsOptionSheetStyles as styles } from "../style/settings-option-sheet.style.ts";

import { SettingsOptionSheetRow } from "./settings-option-sheet-row.component.tsx";

import type { SettingsOptionSheetItemInterface } from "../interface/settings-option-sheet-item.interface.ts";

interface Props {
  readonly description: string;
  readonly items: readonly SettingsOptionSheetItemInterface[];
  readonly title: string;
}

export const SettingsOptionSheet = ({ description, items, title }: Props) => {
  const listRef = useRef<ScrollViewInstance>(null);

  const handleContentSizeChange = () => {
    listRef.current?.flashScrollIndicators();
  };

  return (
    <>
      <SheetHeader
        description={description}
        descriptionTestID={SettingsOptionSheetSelectorsEnum.Description}
        title={title}
        titleTestID={SettingsOptionSheetSelectorsEnum.Title}
      />

      <ScrollView
        contentContainerStyle={styles.listContent}
        contentInsetAdjustmentBehavior="never"
        onContentSizeChange={handleContentSizeChange}
        persistentScrollbar
        ref={listRef}
        showsVerticalScrollIndicator={Platform.OS !== "web"}
        style={styles.list}
        testID={SettingsOptionSheetSelectorsEnum.Root}
      >
        {items.map((item, index) => (
          <Fragment key={item.label}>
            {index > 0 && <AppDivider inset="both" />}
            <SettingsOptionSheetRow
              accessibilityLabel={item.accessibilityLabel}
              description={item.description}
              isSelected={item.isSelected}
              label={item.label}
              onPress={item.onPress}
              testID={item.testID}
            />
          </Fragment>
        ))}
      </ScrollView>
    </>
  );
};
