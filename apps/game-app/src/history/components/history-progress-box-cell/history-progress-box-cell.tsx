import { MetricMinimumFontScaleConstant } from '@suuudokuuu/theme';
import { View } from 'react-native';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';

import { HistoryProgressBoxCellStyles as styles } from './history-progress-box-cell.styles.ts';

const BoxSize = 3;
const LastRowStartIndex = BoxSize * (BoxSize - 1);

interface Props {
    readonly index: number;
    readonly isSelected: boolean;
    readonly label: string;
    readonly value: string;
}

export const HistoryProgressBoxCell = ({ index, isSelected, label, value }: Props) => {
    const cellStyles = [
        styles.cell,
        index % BoxSize < BoxSize - 1 && styles.rightLine,
        index < LastRowStartIndex && styles.bottomLine,
        isSelected && styles.selectedCell
    ];
    const labelStyles = [styles.label, isSelected && styles.selectedLabel];
    const valueStyles = [styles.value, isSelected && styles.selectedValue];

    return (
        <View accessible style={cellStyles}>
            <BlackText adjustsFontSizeToFit minimumFontScale={MetricMinimumFontScaleConstant} numberOfLines={1} style={labelStyles}>
                {label}
            </BlackText>
            <BlackText adjustsFontSizeToFit minimumFontScale={MetricMinimumFontScaleConstant} numberOfLines={1} style={valueStyles}>
                {value}
            </BlackText>
        </View>
    );
};
