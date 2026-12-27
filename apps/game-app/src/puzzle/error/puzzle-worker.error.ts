import * as Schema from "effect/Schema";

export class PuzzleWorkerError extends Schema.TaggedError<
  PuzzleWorkerError,
  { readonly brand: unique symbol }
>()("PUZZLE_WORKER", {
  cause: Schema.Defect(),
}) {}
