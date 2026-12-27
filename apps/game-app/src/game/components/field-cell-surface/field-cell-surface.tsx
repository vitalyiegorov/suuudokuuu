import { use, useSyncExternalStore } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Reanimated, { type AnimatedStyle } from 'react-native-reanimated';

import { isDefined } from '@rnw-community/shared';

import { CellStyles as styles } from '../../../@generic/styles/cell.styles.ts';
import { useSettings } from '../../../settings/query/use-settings.query.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { GameContext } from '../../context/game.context.tsx';
import { gameGetCellCornerRadius } from '../../utils/game-get-cell-corner-radius.util.ts';
import { FieldCellCandidates } from '../field-cell-candidates/field-cell-candidates.tsx';
import { FieldCellText } from '../field-cell-text/field-cell-text.tsx';

import { fieldCellGetBackgroundColor } from './utils/field-cell-get-background-color.util.ts';

import type { CellInterface } from '@suuudokuuu/generator';
import type { ReactNode } from 'react';

const candidatesClipStyle: ViewStyle = { ...StyleSheet.absoluteFill, overflow: 'hidden' };
const ErrorOutlineWidth = 3;

interface Props {
    readonly cellMargin: number;
    readonly cellSize: number;
    readonly children: ReactNode;
    readonly comboAnimationGeneration: number;
    readonly digitPopStyle: AnimatedStyle<ViewStyle>;
    readonly position: Pick<CellInterface, 'x' | 'y'>;
}

export const FieldCellSurface = ({ cellMargin, cellSize, children, comboAnimationGeneration, digitPopStyle, position }: Props) => {
    const { engine } = use(GameContext);
    const { theme } = use(ThemeContext);

    const state = useSyncExternalStore(engine.subscribe, () => engine.getSnapshot().cellStates[position.y]?.[position.x]);
    const { showAreas, showFilledNumbers, showIdenticalNumbers } = useSettings();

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
    const cornerStyle = gameGetCellCornerRadius(position, cellMargin);
    const surfaceStyles = [styles.container(cellSize), cornerStyle, { backgroundColor }, errorOutlineStyle];
    const candidatesStyles = [candidatesClipStyle, cornerStyle];

    return (
        <View style={surfaceStyles}>
            {children}
            {state.shouldShowCandidates ? (
                <View style={candidatesStyles}>
                    <FieldCellCandidates cellSize={cellSize} state={state} />
                </View>
            ) : null}
            <Reanimated.View style={digitPopStyle}>
                <FieldCellText cellSize={cellSize} comboAnimationGeneration={comboAnimationGeneration} state={state} />
            </Reanimated.View>
        </View>
    );
};
