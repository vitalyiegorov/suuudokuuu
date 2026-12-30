import { AppPressable, AppRow } from "@suuudokuuu/ui";

interface Props {
  readonly description: string;
  readonly onPress: () => void;
  readonly testID: string;
  readonly title: string;
}

export const SettingsActionRow = ({ description, onPress, testID, title }: Props) => {
  const accessibilityLabel = `${title}, ${description}`;

  return (
    <AppPressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      focusRing="inside"
      onPress={onPress}
      testID={testID}
    >
      <AppRow description={description} title={title} />
    </AppPressable>
  );
};
