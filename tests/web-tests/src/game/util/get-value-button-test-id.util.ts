import { AvailableValueItemSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

export const getValueButtonTestId = (value: number): string => `${AvailableValueItemSelectorsEnum.Button}.${value}`;
