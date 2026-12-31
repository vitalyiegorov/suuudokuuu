import * as Effect from "effect/Effect";
import * as Latch from "effect/Latch";
import * as MutableRef from "effect/MutableRef";
import * as Option from "effect/Option";
import * as Semaphore from "effect/Semaphore";
import * as SqlClient from "effect/sql/SqlClient";

import { makeAtomically } from "../../@generic/util/make-atomically.util.ts";

export const makeRunWrites = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const atomically = yield* makeAtomically;
  const turn = yield* Semaphore.make(1);
  const deferredWrite = MutableRef.make(Latch.makeUnsafe());
  const releaseDeferredWrite = Effect.suspend(() => MutableRef.get(deferredWrite).open);

  const serialize = <Success, Failure, Services>(
    effect: Effect.Effect<Success, Failure, Services>,
  ) => Effect.andThen(releaseDeferredWrite, turn.withPermit(effect));

  const write = <Success, Failure, Services>(effect: Effect.Effect<Success, Failure, Services>) =>
    Effect.flatMap(Effect.serviceOption(sql.transactionService), (transaction) =>
      Option.isSome(transaction) ? effect : serialize(atomically(effect)),
    );

  const writeAfter = <Success, Failure, Services, DelayServices>(
    delay: Effect.Effect<unknown, never, DelayServices>,
    effect: Effect.Effect<Success, Failure, Services>,
  ) =>
    Effect.gen(function* () {
      const release = Latch.makeUnsafe();
      yield* releaseDeferredWrite;
      MutableRef.set(deferredWrite, release);

      return yield* turn.withPermit(
        Effect.andThen(Effect.raceFirst(delay, release.await), atomically(effect)),
      );
    });

  return { serialize, write, writeAfter };
});
