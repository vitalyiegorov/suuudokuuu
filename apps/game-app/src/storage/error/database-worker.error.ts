import * as Schema from "effect/Schema";

export class DatabaseWorkerError extends Schema.TaggedError<
  DatabaseWorkerError,
  { readonly brand: unique symbol }
>()("DATABASE_WORKER", {
  cause: Schema.Defect(),
}) {}
