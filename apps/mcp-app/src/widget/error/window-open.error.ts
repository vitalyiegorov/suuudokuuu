import * as Schema from "effect/Schema";

export class WindowOpenError extends Schema.TaggedError<
  WindowOpenError,
  { readonly brand: unique symbol }
>()("WINDOW_OPEN", {
  cause: Schema.Defect(),
}) {}
