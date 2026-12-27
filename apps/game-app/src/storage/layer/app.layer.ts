import { ProgressLayer } from '@suuudokuuu/progress';
import * as Layer from 'effect/Layer';
import * as Reactivity from 'effect/reactivity/Reactivity';

import { PuzzleGenerationService } from '../../puzzle/service/puzzle-generation.service.ts';

import { sqlPlatformLayer } from './sql-platform.layer.ts';

export const appLayer = ProgressLayer.pipe(
    Layer.provideMerge(sqlPlatformLayer),
    Layer.provideMerge(Reactivity.layer),
    Layer.provideMerge(PuzzleGenerationService.layer)
);
