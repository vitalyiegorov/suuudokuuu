import { defaultSudokuConfig } from '@suuudokuuu/generator';

import { isPositiveNumber } from '@rnw-community/shared';

import { gameGetBlockRadius } from './game-get-block-radius.util.ts';

import type { CellInterface } from '@suuudokuuu/generator';
import type { ViewStyle } from 'react-native';

const { fieldGroupHeight, fieldGroupWidth } = defaultSudokuConfig;
const frameOverlap = 1.5;

export const gameGetCellCornerRadius = ({ x, y }: Pick<CellInterface, 'x' | 'y'>, cellMargin: number): ViewStyle => {
    if (!isPositiveNumber(cellMargin)) {
        return {};
    }

    const radius = gameGetBlockRadius(cellMargin) + frameOverlap;
    const isLeft = x % fieldGroupWidth === 0;
    const isRight = (x + 1) % fieldGroupWidth === 0;
    const isTop = y % fieldGroupHeight === 0;
    const isBottom = (y + 1) % fieldGroupHeight === 0;

    return {
        ...(isTop && isLeft && { borderTopLeftRadius: radius }),
        ...(isTop && isRight && { borderTopRightRadius: radius }),
        ...(isBottom && isLeft && { borderBottomLeftRadius: radius }),
        ...(isBottom && isRight && { borderBottomRightRadius: radius })
    };
};
