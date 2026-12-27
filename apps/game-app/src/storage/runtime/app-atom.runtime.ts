import * as Atom from "effect/reactivity/Atom";

import { appMemoMap } from "../constant/app-memo-map.constant.ts";
import { appLayer } from "../layer/app.layer.ts";

export const appAtomRuntime = Atom.context({ memoMap: appMemoMap })(appLayer).pipe(Atom.keepAlive);
