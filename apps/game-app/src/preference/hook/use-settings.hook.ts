import { useAtomValue } from "@effect/atom-react/Hooks";
import * as AsyncResult from "effect/reactivity/AsyncResult";

import { getDefaultSettings } from "../../storage/util/get-default-settings.util.ts";
import { settingsAtom } from "../store/settings-atom.store.ts";

export const useSettings = () =>
  AsyncResult.getOrElse(useAtomValue(settingsAtom), getDefaultSettings);
