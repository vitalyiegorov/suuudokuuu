import { use, useSyncExternalStore } from 'react';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { CellStyles as styles } from '../../../@generic/styles/cell.styles';
import { useSettings } from '../../../settings/query/use-settings.query';
import { ThemeContext } from '../../../theme/context/theme.context';
import { GameContext } from '../../context/game.context';
import { useCellBorderStyles } from '../../hooks/use-cell-border-styles.hook';
import { FieldCellCandidates } from '../field-cell-candidates/field-cell-candidates';
import { FieldCellText } from '../field-cell-text/field-cell-text';

import { fieldCellGetBackgroundColor } from './utils/field-cell-get-background-color.util';

import type { CellInterface } from '@suuudokuuu/generator';
import type { ReactNode } from 'react';

const ErrorOutlineWidth = 3;

interface Props {
    readonly cellSize: number;
    readonly children: ReactNode;
    readonly comboAnimationGeneration: number;
    readonly position: Pick<CellInterface, 'x' | 'y'>;
}

export const FieldCellSurface = ({ cellSize, children, comboAnimationGeneration, position }: Props) => {
    const { engine } = use(GameContext);
    const { theme } = use(ThemeContext);

    const state = useSyncExternalStore(engine.subscribe, () => engine.getSnapshot().cellStates[position.y]?.[position.x]);
    const { showAreas, showFilledNumbers, showIdenticalNumbers } = useSettings();
    const borderStyles = useCellBorderStyles(position);

    if (!isDefined(state)) {
        return null;
    }

    const { isActive, isEmpty, isWrong } = state.content;
    const backgroundColor = fieldCellGetBackgroundColor({
        isActive,
        isActiveValue: state.isActiveValue,
        isCellHighlighted: state.isHighlighted,
        isEmpty,
        isHintCell: state.isHintCell,
        isTargetCell: state.isTargetCell,
        isWrong,
        showAreas,
        showFilledNumbers,
        showIdenticalNumbers,
        theme
    });
    const errorOutlineStyle = theme.hasErrorOutline && isWrong ? { borderColor: theme.colors.ink, borderWidth: ErrorOutlineWidth } : null;
    const surfaceStyles = [styles.container(cellSize), borderStyles, { backgroundColor }, errorOutlineStyle];

    return (
        <View style={surfaceStyles}>
            {children}
            {state.shouldShowCandidates ? <FieldCellCandidates cellSize={cellSize} state={state} /> : null}
            <FieldCellText cellSize={cellSize} comboAnimationGeneration={comboAnimationGeneration} state={state} />
        </View>
    );
};
