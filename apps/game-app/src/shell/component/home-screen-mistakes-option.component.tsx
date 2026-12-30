import { AppChoiceItem } from "@suuudokuuu/ui";

import { useSaveSettings } from "../../preference/hook/use-save-settings.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { HomeScreenSelectorsEnum } from "../enum/home-screen-selectors.enum.ts";

interface Props {
  readonly description: string;
  readonly maxMistakes: number;
  readonly title: string;
}

export const HomeScreenMistakesOption = ({ description, maxMistakes, title }: Props) => {
  const { lastGameMaxMistakes } = useSettings();
  const saveSettings = useSaveSettings();

  const handleSelect = () => saveSettings({ lastGameMaxMistakes: maxMistakes });

  return (
    <AppChoiceItem
      detail={description}
      isSelected={lastGameMaxMistakes === maxMistakes}
      onSelect={handleSelect}
      testID={`${HomeScreenSelectorsEnum.MistakeOption}.${maxMistakes}`}
      text={title}
    />
  );
};
