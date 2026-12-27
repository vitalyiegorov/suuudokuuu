import * as ManagedRuntime from 'effect/ManagedRuntime';

import { appMemoMap } from '../constant/app-memo-map.constant.ts';
import { appLayer } from '../layer/app.layer.ts';

export const appRuntime = ManagedRuntime.make(appLayer, { memoMap: appMemoMap });
