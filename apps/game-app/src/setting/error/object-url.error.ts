import * as Schema from "effect/Schema";

export class ObjectUrlError extends Schema.TaggedError<
  ObjectUrlError,
  { readonly brand: unique symbol }
>()("OBJECT_URL", {
  cause: Schema.Defect(),
}) {}
