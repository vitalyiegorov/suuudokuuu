import type { ViewStyle } from 'react-native';

export const CellStyles = {
    container: (cellSize: number): ViewStyle => ({
        alignItems: 'center',
        borderLeftWidth: 1,
        borderStyle: 'solid',
        borderTopWidth: 1,
        height: cellSize,
        justifyContent: 'center',
        position: 'relative',
        width: cellSize
    })
};
