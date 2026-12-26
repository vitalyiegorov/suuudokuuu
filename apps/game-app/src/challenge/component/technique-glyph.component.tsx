import { View } from 'react-native';

import { techniqueGlyphConstant } from '../constant/technique-glyph.constant.ts';
import { TechniqueGlyphStyles as styles } from '../style/technique-glyph.style.ts';

import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';
import type { ViewStyle } from 'react-native';

const GRID_ROWS = [0, 1, 2];
const GRID_COLUMNS = [0, 1, 2];
const GRID_SIZE = 3;
const DEFAULT_GAP = 2;

interface Props {
    readonly technique: SolutionTechniqueEnum;
    readonly litColor: string;
    readonly dimColor: string;
    readonly accentColor: string;
    readonly size: number;
    readonly gap?: number;
}

export const TechniqueGlyph = ({ technique, litColor, dimColor, accentColor, size, gap = DEFAULT_GAP }: Props) => {
    const { primary, accent } = techniqueGlyphConstant[technique];

    const containerStyle: ViewStyle = { gap, height: size, width: size };
    const rowStyles = [styles.row, { gap }];

    return (
        <View style={containerStyle}>
            {GRID_ROWS.map(row => (
                <View key={row} style={rowStyles}>
                    {GRID_COLUMNS.map(column => {
                        const index = row * GRID_SIZE + column;
                        const baseColor = primary.includes(index) ? litColor : dimColor;
                        const cellColor = accent.includes(index) ? accentColor : baseColor;
                        const cellStyle = [styles.cell, { backgroundColor: cellColor }];

                        return <View key={column} style={cellStyle} />;
                    })}
                </View>
            ))}
        </View>
    );
};
