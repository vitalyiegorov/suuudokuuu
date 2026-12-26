import { defaultSudokuConfig } from '@suuudokuuu/generator';
import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { mixColors } from '@suuudokuuu/theme';
import { use } from 'react';
import { PixelRatio, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { isPositiveNumber } from '@rnw-community/shared';

import { applyColorAlpha } from '../../../@generic/utils/apply-color-alpha.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { gameGetBlockRadius } from '../../utils/game-get-block-radius.util.ts';

import { BoardLinesStyles as styles } from './board-lines.styles.ts';

const { fieldGroupWidth, fieldSize } = defaultSudokuConfig;

const cellLineOpacity = 0.22;
const darkFrameStrength = 0.5;
const lightFrameStrength = 0.58;
const strongTileFrameScale = 4 / 3;
const layerMargin = 3;
const phoneCellSize = 44;
const maximumLineScale = 1.5;
const blockIndexes = Array.from({ length: fieldSize / fieldGroupWidth }, (_block, index) => index);
const cellLineIndexes = Array.from({ length: fieldGroupWidth - 1 }, (_line, index) => index);

const snapLineWidth = (width: number): number => Math.max(1 / PixelRatio.get(), PixelRatio.roundToNearestPixel(width));

interface Props {
    readonly cellMargin: number;
    readonly cellSize: number;
}

export const BoardLines = ({ cellMargin, cellSize }: Props) => {
    const { colorScheme, theme } = use(ThemeContext);
    const { background, ink, surface } = theme.colors;

    if (!isPositiveNumber(cellSize)) {
        return null;
    }

    const layerInset = PixelRatio.roundToNearestPixel(layerMargin);
    const lineScale = Math.min(maximumLineScale, Math.max(1, cellSize / phoneCellSize));
    const cellLineWidth = snapLineWidth((2 / 3) * lineScale);
    const hasStrongTiles = theme.hasErrorOutline && isPositiveNumber(cellMargin);
    const frameWidth = snapLineWidth(hasStrongTiles ? lineScale * strongTileFrameScale : lineScale);
    const frameRadius = Math.max(0, gameGetBlockRadius(cellMargin) - frameWidth / 2);
    const blockSize = cellSize * fieldGroupWidth;
    const boardSize = cellSize * fieldSize + cellMargin * (blockIndexes.length - 1);
    const layerSize = boardSize + layerInset * 2;
    const blockOrigins = blockIndexes.map(index => layerInset + index * (blockSize + cellMargin));

    const cellLineCenters = cellLineIndexes.map(
        index => PixelRatio.roundToNearestPixel((index + 1) * cellSize - cellLineWidth / 2) + cellLineWidth / 2
    );
    const cellLinesPath = blockOrigins
        .flatMap(blockOrigin => cellLineCenters.map(center => blockOrigin + center))
        .flatMap(position => blockOrigins.flatMap(start => ['M', position, start, 'v', blockSize, 'M', start, position, 'h', blockSize]))
        .join(' ');

    const blockFrames = blockOrigins.flatMap(blockY =>
        blockOrigins.map(blockX => ({ size: blockSize - frameWidth, x: blockX + frameWidth / 2, y: blockY + frameWidth / 2 }))
    );
    const outerFrameOrigin = layerInset - frameWidth / 2;
    const outerFrame = { size: boardSize + frameWidth, x: outerFrameOrigin, y: outerFrameOrigin };
    const frames = isPositiveNumber(cellMargin) ? blockFrames : [...blockFrames, outerFrame];

    const cellLineColor = theme.hasErrorOutline ? surface.border : applyColorAlpha(ink, cellLineOpacity);
    const frameStrength = colorScheme === ColorSchemaEnum.Dark ? darkFrameStrength : lightFrameStrength;
    const frameColor = theme.hasErrorOutline ? ink : mixColors(background, ink, frameStrength);

    return (
        <View aria-hidden style={styles.layer(layerInset)}>
            <Svg height={layerSize} width={layerSize}>
                <Path d={cellLinesPath} fill="none" stroke={cellLineColor} strokeWidth={cellLineWidth} />
                {frames.map(({ size, x, y }) => (
                    <Rect
                        fill="none"
                        height={size}
                        key={`${x}-${y}`}
                        rx={frameRadius}
                        stroke={frameColor}
                        strokeWidth={frameWidth}
                        width={size}
                        x={x}
                        y={y}
                    />
                ))}
            </Svg>
        </View>
    );
};
