import { makeTestSqlLayer } from '@suuudokuuu/test-kit';
import * as Layer from 'effect/Layer';

import { ProgressLayer } from '../../../src/progress/layer/progress.layer.ts';

export const ProgressTestLayer = ProgressLayer.pipe(Layer.provideMerge(makeTestSqlLayer()));
