import * as Effect from "effect/Effect";

import { appAtomRuntime } from "../runtime/app-atom.runtime.ts";
import { databaseBootAtom } from "../store/database-boot-atom.store.ts";

import type { AppServicesType } from "../type/app-services.type.ts";
import type { ReactivityKeyEnum } from "@suuudokuuu/progress";

export const databaseQueryAtom = <A, E>(
  keys: readonly ReactivityKeyEnum[],
  effect: Effect.Effect<A, E, AppServicesType>,
) =>
  appAtomRuntime.factory.withReactivity(keys)(
    appAtomRuntime.atom((get) => Effect.andThen(get.result(databaseBootAtom), effect)),
  );
