import * as Schema from "effect/Schema";

export class DatabaseLockError extends Schema.TaggedError<
  DatabaseLockError,
  { readonly brand: unique symbol }
>()("DATABASE_LOCK", {
  cause: Schema.Defect(),
}) {}
