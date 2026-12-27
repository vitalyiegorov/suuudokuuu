import * as AtomRegistry from "effect/reactivity/AtomRegistry";

import { appAtomRegistry } from "../../storage/constant/app-atom-registry.constant.ts";
import { currentRunAtom } from "../store/current-run-atom.store.ts";

export const awaitCurrentRunRefresh = AtomRegistry.getResult(appAtomRegistry, currentRunAtom, {
  suspendOnWaiting: true,
});
