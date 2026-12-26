import type { ViewStyle } from 'react-native';

export const CellStyles = {
    container: (cellSize: number): ViewStyle => ({
        alignItems: 'center',
        height: cellSize,
        justifyContent: 'center',
        position: 'relative',
        width: cellSize
    })
};
