import { AvailableValueItemSelectorsEnum } from "@suuudokuuu/game-app/selectors";

export const getValueButtonTestId = (value: number): string =>
  `${AvailableValueItemSelectorsEnum.Button}.${value}`;
