import * as AtomRegistry from 'effect/reactivity/AtomRegistry';

import { appAtomRegistry } from '../../@generic/constants/app-atom-registry.constant.ts';
import { currentRunAtom } from '../query/use-current-run.query.ts';

export const awaitCurrentRunRefresh = AtomRegistry.getResult(appAtomRegistry, currentRunAtom, { suspendOnWaiting: true });
