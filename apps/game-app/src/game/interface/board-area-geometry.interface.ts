import type { BoardGeometryInterface } from './board-geometry.interface.ts';
import type { LayoutChangeEvent } from 'react-native';

export interface BoardAreaGeometryInterface extends BoardGeometryInterface {
    readonly onBoardAreaLayout: (event: LayoutChangeEvent) => void;
}
