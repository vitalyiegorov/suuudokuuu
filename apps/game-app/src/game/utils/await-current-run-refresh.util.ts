import * as AtomRegistry from 'effect/reactivity/AtomRegistry';

import { appAtomRegistry } from '../../@generic/constants/app-atom-registry.constant';
import { currentRunAtom } from '../query/use-current-run.query';

export const awaitCurrentRunRefresh = AtomRegistry.getResult(appAtomRegistry, currentRunAtom, { suspendOnWaiting: true });
