import type { GridRegionInterface } from '../../board/interface/grid-region.interface.ts';
import type { GridRecognitionKindEnum } from '../enum/grid-recognition-kind.enum.ts';

interface GridNotFoundInterface {
    readonly kind: GridRecognitionKindEnum.GRID_NOT_FOUND;
}

interface LocatedGridInterface {
    readonly kind: GridRecognitionKindEnum.LOCATED;
    readonly closerRegion: GridRegionInterface;
}

interface RecognizedGridInterface {
    readonly kind: GridRecognitionKindEnum.RECOGNIZED;
    readonly puzzleString: string;
    readonly handwritten: readonly boolean[];
    readonly confidences: readonly number[];
    readonly probabilities: readonly (readonly number[] | null)[];
}

export type GridRecognitionType = GridNotFoundInterface | LocatedGridInterface | RecognizedGridInterface;
