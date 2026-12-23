import * as SqliteClient from '@effect/sql-sqlite-node/SqliteClient';
import * as Layer from 'effect/Layer';
import * as Reactivity from 'effect/reactivity/Reactivity';

import { SqlNameTransforms } from '../../../../packages/progress/src';

export const makeTestSqlClientLayer = () =>
    SqliteClient.layer({ filename: ':memory:', ...SqlNameTransforms }).pipe(Layer.provideMerge(Reactivity.layer));
