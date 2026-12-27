import * as Schema from "effect/Schema";

export class ClipboardError extends Schema.TaggedError<
  ClipboardError,
  { readonly brand: unique symbol }
>()("CLIPBOARD", {
  cause: Schema.Defect(),
}) {}
